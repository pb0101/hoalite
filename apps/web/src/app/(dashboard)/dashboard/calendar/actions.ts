'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

type ActionState = { error?: string; success?: boolean } | null

export async function createEvent(prevState: unknown, formData: FormData): Promise<ActionState> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const title = (formData.get('title') as string)?.trim()
  const description = (formData.get('description') as string)?.trim()
  const location = (formData.get('location') as string)?.trim()
  const startsAt = formData.get('starts_at') as string
  const endsAt = formData.get('ends_at') as string

  if (!communityId || !title || !startsAt) {
    return { error: 'Title and start date are required.' }
  }

  // Verify board role
  const { data: membership } = await supabase
    .from('memberships')
    .select('role')
    .eq('user_id', user.id)
    .eq('community_id', communityId)
    .eq('status', 'active')
    .single()

  const boardRoles = ['president', 'treasurer', 'secretary', 'board_member']
  if (!membership || !boardRoles.includes(membership.role)) {
    return { error: 'Only board members can create events.' }
  }

  const { error } = await supabase.from('events').insert({
    community_id: communityId,
    created_by: user.id,
    title,
    description: description || null,
    location: location || null,
    starts_at: startsAt,
    ends_at: endsAt || null,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/calendar')
  return { success: true }
}

export async function deleteEvent(eventId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // Verify board role
  const { data: event } = await supabase
    .from('events')
    .select('community_id')
    .eq('id', eventId)
    .single()

  if (!event) return { error: 'Event not found.' }

  const { data: membership } = await supabase
    .from('memberships')
    .select('role')
    .eq('user_id', user.id)
    .eq('community_id', event.community_id)
    .eq('status', 'active')
    .single()

  const boardRoles = ['president', 'treasurer', 'secretary', 'board_member']
  if (!membership || !boardRoles.includes(membership.role)) {
    return { error: 'Only board members can delete events.' }
  }

  const { error } = await supabase.from('events').delete().eq('id', eventId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/calendar')
  return { success: true }
}
