'use client'

import { useState, useEffect } from 'react'
import { useActionState } from 'react'
import { Trash2, Clock } from 'lucide-react'
import { castVote, deletePoll } from './actions'

type State = { error?: string; success?: boolean } | null

export function PollCard({
  poll,
  isBoard,
  communityId,
  userVote,
  closed,
}: {
  poll: {
    id: string
    question: string
    options: string[]
    one_vote_per_unit: boolean
    anonymous: boolean
    closes_at: string | null
    created_by: string | null
    profiles: { full_name: string | null } | null
  }
  isBoard: boolean
  communityId: string
  userVote?: number
  closed?: boolean
}) {
  const [state, formAction, pending] = useActionState<State, FormData>(castVote, null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const closesAt = poll.closes_at ? new Date(poll.closes_at) : null
  const isOpen = !closesAt || closesAt > new Date()
  const hasVoted = userVote !== undefined

  async function handleDelete() {
    if (!confirm('Delete this poll?')) return
    setDeleting(true)
    setDeleteError(null)

    const result = await deletePoll(poll.id)
    if (result?.error) {
      setDeleteError(result.error)
      setDeleting(false)
    }
  }

  const timeRemaining = closesAt
    ? (() => {
        const now = new Date()
        const diff = closesAt.getTime() - now.getTime()
        if (diff < 0) return 'Closed'
        const hours = Math.floor(diff / (1000 * 60 * 60))
        const days = Math.floor(hours / 24)
        if (days > 0) return `${days}d remaining`
        if (hours > 0) return `${hours}h remaining`
        return 'Closing soon'
      })()
    : 'Always open'

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">{poll.question}</h3>
          {poll.profiles?.full_name && (
            <p className="text-xs text-gray-500 mt-1">By {poll.profiles.full_name}</p>
          )}
        </div>
        {isBoard && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-gray-400 hover:text-red-600 disabled:opacity-50 transition-colors"
            title="Delete poll"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {!isOpen && (
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-4 pb-4 border-b border-gray-100">
          <Clock className="w-4 h-4" />
          <span>This poll is closed</span>
        </div>
      )}

      {isOpen && (
        <div className="flex items-center gap-2 text-sm text-amber-600 mb-4 pb-4 border-b border-gray-100">
          <Clock className="w-4 h-4" />
          <span>{timeRemaining}</span>
        </div>
      )}

      <form action={formAction} className="space-y-3">
        <input type="hidden" name="poll_id" value={poll.id} />

        {poll.options.map((option, index) => (
          <label key={index} className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
            <input
              type="radio"
              name="selected_option"
              value={index}
              checked={userVote === index}
              disabled={!isOpen || hasVoted}
              className="w-4 h-4 text-indigo-600"
            />
            <span className={`text-sm ${userVote === index ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
              {option}
            </span>
          </label>
        ))}

        {state?.error && <p className="text-sm text-red-600 mt-3">{state.error}</p>}
        {state?.success && <p className="text-sm text-green-600 mt-3">Vote recorded!</p>}

        {isOpen && !hasVoted && (
          <button
            type="submit"
            disabled={pending}
            className="w-full mt-4 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {pending ? 'Submitting…' : 'Submit Vote'}
          </button>
        )}

        {hasVoted && (
          <div className="w-full mt-4 px-4 py-2 bg-gray-100 text-gray-600 text-sm font-medium text-center rounded-lg">
            ✓ Your vote recorded
          </div>
        )}
      </form>

      {deleteError && <p className="text-xs text-red-600 mt-3">{deleteError}</p>}
    </div>
  )
}
