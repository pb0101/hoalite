'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendInviteEmail } from '@/lib/email'

export async function inviteResident(prevState: unknown, formData: FormData) {
  const supabase = await createClient()
  const admin = createAdminClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const email = (formData.get('email') as string)?.trim().toLowerCase()
  const fullName = (formData.get('full_name') as string)?.trim()
  const unitId = formData.get('unit_id') as string
  const role = (formData.get('role') as string) || 'resident'

  if (!email || !communityId) return { error: 'Email is required.' }

  // Verify caller is a board member of this community
  const { data: callerMembership } = await supabase
    .from('memberships')
    .select('role')
    .eq('user_id', user.id)
    .eq('community_id', communityId)
    .eq('status', 'active')
    .single()

  const boardRoles = ['president', 'treasurer', 'secretary', 'board_member']
  if (!callerMembership || !boardRoles.includes(callerMembership.role)) {
    return { error: 'Only board members can invite residents.' }
  }

  // Get community name
  const { data: communityData } = await supabase
    .from('communities')
    .select('name')
    .eq('id', communityId)
    .limit(1)
    .then(({ data }) => ({ data: data?.[0] ?? null }))

  const communityName = communityData?.name || 'Your Community'

  // Send invite — returns the new (or existing) user object
  const { data: inviteData, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName || null },
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
  })

  if (inviteError) return { error: inviteError.message }

  const invitedUserId = inviteData.user.id

  // Ensure profile row exists (the trigger may not have run yet)
  await admin.from('profiles').upsert(
    { id: invitedUserId, full_name: fullName || null },
    { onConflict: 'id', ignoreDuplicates: true }
  )

  // Create (or update) the membership as pending
  const { error: memberError } = await admin.from('memberships').upsert(
    {
      user_id: invitedUserId,
      community_id: communityId,
      unit_id: unitId || null,
      role: role as 'resident' | 'board_member' | 'treasurer' | 'secretary' | 'president',
      status: 'pending',
    },
    { onConflict: 'user_id,community_id' }
  )

  if (memberError) return { error: memberError.message }

  // Send branded HOA Lite invite email (don't fail if this fails)
  try {
    const { data: callerProfile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .limit(1)
      .then(({ data }) => ({ data: data?.[0] ?? null }))

    const inviterName = callerProfile?.full_name || 'A board member'

    await sendInviteEmail({
      to: email,
      communityName,
      invitedBy: inviterName,
      joinLink: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    })
  } catch (emailError) {
    console.error('Failed to send branded invite email:', emailError)
    // Don't fail the invitation if email fails
  }

  revalidatePath('/dashboard/residents')
  return { success: `Invite sent to ${email}` }
}
