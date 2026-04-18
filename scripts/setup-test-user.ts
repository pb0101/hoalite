import { createClient } from '@supabase/supabase-js'
import type { Database } from '@hoalite/supabase/types'
import * as fs from 'fs'
import * as path from 'path'

// Load .env.local
const envPath = path.join(process.cwd(), 'apps/web/.env.local')
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8')
  envContent.split('\n').forEach((line) => {
    const [key, ...valueParts] = line.split('=')
    if (key && !key.startsWith('#')) {
      process.env[key.trim()] = valueParts.join('=').trim()
    }
  })
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('❌ Missing Supabase credentials in environment')
  process.exit(1)
}

const TEST_USER = {
  email: 'test-e2e@hoalite.local',
  password: 'TestE2E_Password123!',
}

async function setupTestUser() {
  const admin = createClient<Database>(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  try {
    console.log('🔍 Checking for existing test user...')

    // Try to find existing test user
    const { data: existingUsers, error: listError } = await admin.auth.admin.listUsers()

    if (listError) {
      console.error('❌ Failed to list users:', listError.message)
      return
    }

    const existing = existingUsers.users.find((u) => u.email === TEST_USER.email)

    if (existing) {
      console.log('✅ Test user already exists:', TEST_USER.email)
      console.log('   Password:', TEST_USER.password)
      return
    }

    console.log('📝 Creating test user...')

    // Create user in auth
    const { data: authUser, error: createError } = await admin.auth.admin.createUser({
      email: TEST_USER.email,
      password: TEST_USER.password,
      email_confirm: true,
    })

    if (createError) {
      console.error('❌ Failed to create user:', createError.message)
      console.error('   Full error:', createError)

      // Check if user already exists with a different approach
      console.log('   Checking if user might already exist...')
      const { data: { user: existingUser }, error: getError } = await admin.auth.admin.getUserById(existing?.id || '')

      if (!getError && existingUser) {
        console.log('✅ User already exists:', existingUser.email)
        console.log('   Using existing user for tests')
        return
      }

      // If we still can't create, try signing up normally (public API)
      console.log('   Attempting signup via public API...')
      const publicClient = createClient(SUPABASE_URL, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdzd250dG1yb3BvdWVrYnZweHphIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYzODU2MDUsImV4cCI6MjA5MTk2MTYwNX0.6loqXBCHU2atJwrh6Z9lXPs9W2AqAJ54VUton5r9r3c')

      const { data: signupData, error: signupError } = await publicClient.auth.signUp({
        email: TEST_USER.email,
        password: TEST_USER.password,
        options: {
          emailRedirectTo: `http://localhost:3000/auth/callback`,
        },
      })

      if (signupError) {
        console.error('   Signup also failed:', signupError.message)
        return
      }

      if (!signupData.user) {
        console.error('   No user returned from signup')
        return
      }

      console.log('✅ User created via signup:', signupData.user.id)

      // Update to use the created user
      authUser.user = signupData.user
    }

    console.log('✅ User created:', authUser.user.id)

    const userId = authUser.user.id

    // Create or get test community
    console.log('🏢 Setting up test community...')

    let communityId: string

    const { data: communities } = await admin.from('communities').select('id').limit(1)

    if (communities && communities.length > 0) {
      communityId = communities[0].id
      console.log('✅ Using existing community:', communityId)
    } else {
      const { data: newCommunity, error: communityError } = await admin
        .from('communities')
        .insert({
          name: 'Test Community',
          location: 'Test Location',
          website: 'https://test.hoalite.local',
        })
        .select('id')
        .single()

      if (communityError) {
        console.error('❌ Failed to create community:', communityError.message)
        return
      }

      communityId = newCommunity.id
      console.log('✅ Community created:', communityId)
    }

    // Create user profile
    console.log('👤 Creating user profile...')

    const { error: profileError } = await admin.from('profiles').insert({
      id: userId,
      email: TEST_USER.email,
      full_name: 'Test User',
      avatar_url: null,
      email_notifications: true,
      sms_notifications: false,
      notification_digest: 'instant',
    })

    if (profileError) {
      console.error('❌ Failed to create profile:', profileError.message)
      return
    }

    console.log('✅ Profile created')

    // Create membership with board role
    console.log('👥 Creating community membership...')

    const { error: membershipError } = await admin.from('memberships').insert({
      user_id: userId,
      community_id: communityId,
      role: 'board_member',
    })

    if (membershipError) {
      console.error('❌ Failed to create membership:', membershipError.message)
      return
    }

    console.log('✅ Membership created with board_member role')

    console.log('\n✨ Test user setup complete!')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('Email:    ', TEST_USER.email)
    console.log('Password: ', TEST_USER.password)
    console.log('Role:     ', 'board_member')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  } catch (error) {
    console.error('❌ Unexpected error:', error)
  }
}

setupTestUser()
