'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

type ActionState = { error?: string; success?: boolean } | null

export async function createPoll(prevState: unknown, formData: FormData): Promise<ActionState> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const question = (formData.get('question') as string)?.trim()
  const optionsStr = formData.get('options') as string
  const oneVotePerUnit = formData.get('one_vote_per_unit') === 'true'
  const anonymous = formData.get('anonymous') === 'true'
  const closesAtStr = formData.get('closes_at') as string

  if (!communityId || !question) {
    return { error: 'Question is required.' }
  }

  let options: string[] = []
  try {
    options = optionsStr
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean)
  } catch {
    return { error: 'Invalid options format.' }
  }

  if (options.length < 2) {
    return { error: 'At least 2 options are required.' }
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
    return { error: 'Only board members can create polls.' }
  }

  const { error } = await supabase.from('polls').insert({
    community_id: communityId,
    created_by: user.id,
    question,
    options: options,
    one_vote_per_unit: oneVotePerUnit,
    anonymous,
    closes_at: closesAtStr || null,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/polls')
  return { success: true }
}

export async function castVote(prevState: unknown, formData: FormData): Promise<ActionState> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const pollId = formData.get('poll_id') as string
  const selectedOption = parseInt(formData.get('selected_option') as string)

  if (isNaN(selectedOption)) {
    return { error: 'Please select an option.' }
  }

  // Get poll details
  const { data: poll } = await supabase
    .from('polls')
    .select('id, community_id, closes_at, options, one_vote_per_unit, anonymous')
    .eq('id', pollId)
    .single()

  if (!poll) return { error: 'Poll not found.' }

  // Check if poll is still open
  if (poll.closes_at && new Date(poll.closes_at) < new Date()) {
    return { error: 'This poll is closed.' }
  }

  // Get user's unit_id
  const { data: membership } = await supabase
    .from('memberships')
    .select('unit_id')
    .eq('user_id', user.id)
    .eq('community_id', poll.community_id)
    .eq('status', 'active')
    .single()

  if (!membership) return { error: 'You are not a member of this community.' }

  // Check if already voted
  let existingVoteQuery = supabase
    .from('poll_votes')
    .select('id')
    .eq('poll_id', pollId)

  if (poll.one_vote_per_unit && membership.unit_id) {
    existingVoteQuery = existingVoteQuery.eq('unit_id', membership.unit_id)
  } else {
    existingVoteQuery = existingVoteQuery.eq('user_id', user.id)
  }

  const { data: existingVote } = await existingVoteQuery.limit(1)

  if (existingVote && existingVote.length > 0) {
    return { error: 'You have already voted on this poll.' }
  }

  // Cast vote
  const { error } = await supabase.from('poll_votes').insert({
    poll_id: pollId,
    unit_id: poll.one_vote_per_unit ? membership.unit_id : null,
    user_id: poll.anonymous ? null : user.id,
    selected_option: selectedOption,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/polls')
  return { success: true }
}

export async function deletePoll(pollId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  // Verify board role
  const { data: poll } = await supabase
    .from('polls')
    .select('community_id')
    .eq('id', pollId)
    .single()

  if (!poll) return { error: 'Poll not found.' }

  const { data: membership } = await supabase
    .from('memberships')
    .select('role')
    .eq('user_id', user.id)
    .eq('community_id', poll.community_id)
    .eq('status', 'active')
    .single()

  const boardRoles = ['president', 'treasurer', 'secretary', 'board_member']
  if (!membership || !boardRoles.includes(membership.role)) {
    return { error: 'Only board members can delete polls.' }
  }

  const { error } = await supabase.from('polls').delete().eq('id', pollId)

  if (error) return { error: error.message }

  revalidatePath('/dashboard/polls')
  return { success: true }
}
