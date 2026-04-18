'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { sendMaintenanceStatusEmail } from '@/lib/email'
import type { RequestStatus } from '@hoalite/supabase/types'

export async function submitMaintenanceRequest(prevState: unknown, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const unitId = (formData.get('unit_id') as string) || null
  const category = formData.get('category') as string
  const description = (formData.get('description') as string)?.trim()

  if (!communityId || !category || !description) {
    return { error: 'Category and description are required.' }
  }

  const { error } = await supabase.from('maintenance_requests').insert({
    community_id: communityId,
    unit_id: unitId,
    submitted_by: user.id,
    category,
    description,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/maintenance')
  return { success: true }
}

export async function updateRequestStatus(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const requestId = formData.get('request_id') as string
  const status = formData.get('status') as RequestStatus
  const communityId = formData.get('community_id') as string

  const boardRoles = ['president', 'treasurer', 'secretary', 'board_member']
  const { data: memberships } = await supabase
    .from('memberships')
    .select('role')
    .eq('user_id', user.id)
    .eq('community_id', communityId)
    .eq('status', 'active')
    .limit(1)

  const callerRole = memberships?.[0]?.role
  if (!callerRole || !boardRoles.includes(callerRole)) {
    return { error: 'Only board members can update request status.' }
  }

  // Get request details for email
  const { data: request } = await supabase
    .from('maintenance_requests')
    .select('id, category, submitted_by, community_id')
    .eq('id', requestId)
    .limit(1)
    .then(({ data }) => ({ data: data?.[0] ?? null }))

  const { error } = await supabase
    .from('maintenance_requests')
    .update({ status })
    .eq('id', requestId)

  if (error) return { error: error.message }

  // Send email notification (don't fail if email fails)
  if (request?.submitted_by) {
    try {
      const { data: requester } = await supabase
        .from('profiles')
        .select('email')
        .eq('id', request.submitted_by)
        .limit(1)
        .then(({ data }) => ({ data: data?.[0] ?? null }))

      const { data: community } = await supabase
        .from('communities')
        .select('name')
        .eq('id', request.community_id)
        .limit(1)
        .then(({ data }) => ({ data: data?.[0] ?? null }))

      if (requester?.email && community?.name) {
        await sendMaintenanceStatusEmail({
          to: requester.email,
          communityName: community.name,
          category: request.category,
          status,
          requestLink: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/maintenance`,
        })
      }
    } catch (emailError) {
      console.error('Failed to send maintenance status email:', emailError)
    }
  }

  revalidatePath('/dashboard/maintenance')
  return { success: true }
}
