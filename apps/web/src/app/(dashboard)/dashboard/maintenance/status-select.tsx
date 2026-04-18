'use client'

import { useTransition } from 'react'
import { updateRequestStatus } from './actions'

const STATUS_OPTIONS = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'acknowledged', label: 'Acknowledged' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
]

export function StatusSelect({
  requestId,
  communityId,
  currentStatus,
}: {
  requestId: string
  communityId: string
  currentStatus: string
}) {
  const [pending, startTransition] = useTransition()

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const formData = new FormData()
    formData.set('request_id', requestId)
    formData.set('community_id', communityId)
    formData.set('status', e.target.value)
    startTransition(() => { updateRequestStatus(formData) })
  }

  return (
    <select
      value={currentStatus}
      onChange={handleChange}
      disabled={pending}
      className="text-xs px-2 py-1 border border-gray-200 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
    >
      {STATUS_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}
