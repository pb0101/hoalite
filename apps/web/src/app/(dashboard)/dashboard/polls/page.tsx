import { redirect } from 'next/navigation'
import { BarChart3 } from 'lucide-react'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'
import { CreatePollButton } from './create-poll-button'
import { PollCard } from './poll-card'

export default async function PollsPage() {
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Fetch all polls for community
  const { data: pollsData } = await supabase
    .from('polls')
    .select(
      'id, question, options, one_vote_per_unit, anonymous, closes_at, created_at, created_by, profiles(full_name)'
    )
    .eq('community_id', communityId)
    .order('created_at', { ascending: false })

  // Cast options to string array
  const polls = (pollsData ?? []).map((p) => ({
    ...p,
    options: Array.isArray(p.options) ? p.options : [],
  }))

  // Get user's unit_id for vote checking
  const { data: userMembership } = await supabase
    .from('memberships')
    .select('unit_id')
    .eq('user_id', user.id)
    .eq('community_id', communityId)
    .eq('status', 'active')
    .single()

  // Check which polls user has voted on
  let userVotes: Record<string, number> = {}
  if (userMembership && polls.length > 0) {
    const { data: votes } = await supabase
      .from('poll_votes')
      .select('poll_id, selected_option')
      .in(
        'poll_id',
        polls.map((p) => p.id)
      )
      .eq('user_id', user.id)

    if (votes) {
      userVotes = votes.reduce(
        (acc, v) => ({
          ...acc,
          [v.poll_id]: v.selected_option,
        }),
        {}
      )
    }
  }

  const now = new Date()
  const openPolls = polls.filter((p) => !p.closes_at || new Date(p.closes_at) > now)
  const closedPolls = polls.filter((p) => p.closes_at && new Date(p.closes_at) <= now)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Polls</h1>
          <p className="text-gray-500 mt-1 text-sm">Community votes and decisions</p>
        </div>
        {isBoard && <CreatePollButton communityId={communityId} />}
      </div>

      {polls.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 flex flex-col items-center justify-center py-16 text-center">
          <BarChart3 className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-sm font-medium text-gray-500">No polls yet</p>
          <p className="text-xs text-gray-400 mt-1">
            {isBoard ? 'Create a poll to get community input' : 'Board members will create polls here'}
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {openPolls.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Open Polls</h2>
              <div className="space-y-3">
                {openPolls.map((poll) => (
                  <PollCard
                    key={poll.id}
                    poll={poll as any}
                    isBoard={isBoard}
                    communityId={communityId}
                    userVote={userVotes[poll.id]}
                  />
                ))}
              </div>
            </div>
          )}

          {closedPolls.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Closed Polls</h2>
              <div className="space-y-3 opacity-75">
                {closedPolls.map((poll) => (
                  <PollCard
                    key={poll.id}
                    poll={poll as any}
                    isBoard={isBoard}
                    communityId={communityId}
                    userVote={userVotes[poll.id]}
                    closed
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
