'use client'

import { useState } from 'react'
import { MapPin, Clock, Trash2 } from 'lucide-react'
import { deleteEvent } from './actions'

export function EventCard({
  event,
  isBoard,
  communityId,
}: {
  event: {
    id: string
    title: string
    description: string | null
    location: string | null
    starts_at: string
    ends_at: string | null
    created_by: string | null
    profiles: { full_name: string | null } | null
  }
  isBoard: boolean
  communityId: string
}) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const startDate = new Date(event.starts_at)
  const endDate = event.ends_at ? new Date(event.ends_at) : null

  const formatDateTime = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  async function handleDelete() {
    if (!confirm('Delete this event?')) return

    setDeleting(true)
    setError(null)

    const result = await deleteEvent(event.id)
    if (result?.error) {
      setError(result.error)
      setDeleting(false)
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
          {event.profiles?.full_name && (
            <p className="text-xs text-gray-500 mt-1">By {event.profiles.full_name}</p>
          )}
        </div>
        {isBoard && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-gray-400 hover:text-red-600 disabled:opacity-50 transition-colors"
            title="Delete event"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {event.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{event.description}</p>
      )}

      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>
            {formatDateTime(startDate)}
            {endDate && ` – ${formatDateTime(endDate)}`}
          </span>
        </div>

        {event.location && (
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>{event.location}</span>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-600 mt-3">{error}</p>}
    </div>
  )
}
