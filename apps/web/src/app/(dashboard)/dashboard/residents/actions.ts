'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function inviteResident(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const email = formData.get('email') as string
  const fullName = formData.get('full_name') as string
  const unitId = formData.get('unit_id') as string
  const role = (formData.get('role') as string) || 'resident'

  if (!email?.trim() || !communityId) return { error: 'Email is required.' }

  // Send a magic link invite — Supabase will create the user if they don't exist
  const { error } = await supabase.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName || null },
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
  })

  if (error) return { error: error.message }

  // Pre-create the membership so it's ready when they accept
  const { data: newUser } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', (await supabase.auth.admin.listUsers()).data.users.find((u) => u.email === email)?.id ?? '')
    .single()

  if (newUser) {
    await supabase.from('memberships').upsert({
      user_id: newUser.id,
      community_id: communityId,
      unit_id: unitId || null,
      role: role as 'resident' | 'board_member' | 'treasurer' | 'secretary' | 'president',
      status: 'pending',
    }, { onConflict: 'user_id,community_id' })
  }

  revalidatePath('/dashboard/residents')
  return { success: `Invite sent to ${email}` }
}
