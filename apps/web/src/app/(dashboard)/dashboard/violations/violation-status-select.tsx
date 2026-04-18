'use client'

import { useTransition } from 'react'
import { updateViolationStatus } from './actions'

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'notice_sent', label: 'Notice Sent' },
  { value: 'fined', label: 'Fined' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'appealed', label: 'Appealed' },
]

export function ViolationStatusSelect({
  violationId,
  communityId,
  currentStatus,
}: {
  violationId: string
  communityId: string
  currentStatus: string
}) {
  const [pending, startTransition] = useTransition()

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const formData = new FormData()
    formData.set('violation_id', violationId)
    formData.set('community_id', communityId)
    formData.set('status', e.target.value)
    startTransition(() => { updateViolationStatus(formData) })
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
