'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'
import { sendMonthlyDues } from './actions'

export function SendDuesButton({
  communityId,
  defaultAmount,
}: {
  communityId: string
  defaultAmount: number | null
}) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successCount, setSuccessCount] = useState<number | null>(null)

  const defaultDueDate = (() => {
    const d = new Date()
    d.setMonth(d.getMonth() + 1)
    d.setDate(1)
    return d.toISOString().split('T')[0]
  })()

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await sendMonthlyDues(formData)
    setLoading(false)
    if (result?.error) {
      setError(result.error)
    } else {
      setSuccessCount(result.count ?? null)
      setTimeout(() => {
        setOpen(false)
        setSuccessCount(null)
      }, 1500)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
      >
        <Send className="w-4 h-4" />
        Send Monthly Dues
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-gray-900 mb-1">Send Monthly Dues</h3>
            <p className="text-sm text-gray-500 mb-5">
              Creates one invoice per unit for the entire community.
            </p>

            {successCount !== null ? (
              <p className="text-sm text-green-600 font-medium text-center py-4">
                ✓ {successCount} invoice{successCount !== 1 ? 's' : ''} created
              </p>
            ) : (
              <form action={handleSubmit} className="space-y-4">
                <input type="hidden" name="community_id" value={communityId} />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
                  <input
                    name="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    defaultValue={defaultAmount ?? ''}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="250.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    name="description"
                    type="text"
                    defaultValue="HOA Dues"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due date</label>
                  <input
                    name="due_date"
                    type="date"
                    required
                    defaultValue={defaultDueDate}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {error && <p className="text-sm text-red-600">{error}</p>}

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="flex-1 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                  >
                    {loading ? 'Sending…' : 'Send to all units'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
