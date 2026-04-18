import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendInviteEmail } from '@/lib/email'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { communityId, invites } = await request.json()

    if (!communityId || !Array.isArray(invites) || invites.length === 0) {
      return NextResponse.json(
        { success: 0, failed: 0, message: 'Invalid request' },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const admin = createAdminClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { success: 0, failed: invites.length, message: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Verify caller is a board member
    const { data: callerMembership } = await supabase
      .from('memberships')
      .select('role')
      .eq('user_id', user.id)
      .eq('community_id', communityId)
      .eq('status', 'active')
      .single()

    const boardRoles = ['president', 'treasurer', 'secretary', 'board_member']
    if (!callerMembership || !boardRoles.includes(callerMembership.role)) {
      return NextResponse.json(
        { success: 0, failed: invites.length, message: 'Only board members can invite residents' },
        { status: 403 }
      )
    }

    // Get community name
    const { data: communityData } = await supabase
      .from('communities')
      .select('name')
      .eq('id', communityId)
      .limit(1)
      .then(({ data }) => ({ data: data?.[0] ?? null }))

    const communityName = communityData?.name || 'Your Community'

    // Get caller profile for email
    const { data: callerProfile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .limit(1)
      .then(({ data }) => ({ data: data?.[0] ?? null }))

    const inviterName = callerProfile?.full_name || 'A board member'

    // Process each invite
    let success = 0
    let failed = 0

    for (const invite of invites) {
      try {
        const email = invite.email?.trim().toLowerCase()
        const fullName = invite.name?.trim() || null
        const unitId = invite.unit?.trim() || null

        if (!email) {
          failed++
          continue
        }

        // Send invite via auth
        const { data: inviteData, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
          data: { full_name: fullName },
          redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
        })

        if (inviteError) {
          failed++
          continue
        }

        const invitedUserId = inviteData.user.id

        // Ensure profile exists
        await admin.from('profiles').upsert(
          { id: invitedUserId, full_name: fullName },
          { onConflict: 'id', ignoreDuplicates: true }
        )

        // Create membership as pending
        const { error: memberError } = await admin.from('memberships').upsert(
          {
            user_id: invitedUserId,
            community_id: communityId,
            unit_id: unitId,
            role: 'resident',
            status: 'pending',
          },
          { onConflict: 'user_id,community_id' }
        )

        if (memberError) {
          failed++
          continue
        }

        // Send email (don't fail if this fails)
        try {
          await sendInviteEmail({
            to: email,
            communityName,
            invitedBy: inviterName,
            joinLink: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
          })
        } catch (emailError) {
          console.error(`Failed to send invite email to ${email}:`, emailError)
        }

        success++
      } catch (err) {
        console.error('Error processing invite:', err)
        failed++
      }
    }

    const message = `${success} invite${success !== 1 ? 's' : ''} sent successfully${failed > 0 ? `, ${failed} failed` : ''}`

    return NextResponse.json({
      success,
      failed,
      message,
    })
  } catch (error) {
    console.error('Bulk invite error:', error)
    return NextResponse.json(
      { success: 0, failed: 0, message: 'Server error' },
      { status: 500 }
    )
  }
}
