'use client'

import { useState } from 'react'
import { Upload } from 'lucide-react'

export function BulkInviteButton({ communityId }: { communityId: string }) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [invites, setInvites] = useState<{ email: string; name: string; unit: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ success: number; failed: number; message: string } | null>(null)

  const handleAddInvite = () => {
    if (!email.trim()) return

    const unit = (document.getElementById('unit-input') as HTMLInputElement)?.value || ''
    const name = (document.getElementById('name-input') as HTMLInputElement)?.value || ''

    setInvites([...invites, { email: email.toLowerCase().trim(), name, unit }])
    setEmail('')
    ;(document.getElementById('name-input') as HTMLInputElement).value = ''
    ;(document.getElementById('unit-input') as HTMLInputElement).value = ''
  }

  const handleRemoveInvite = (index: number) => {
    setInvites(invites.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (invites.length === 0) return

    setLoading(true)
    setResult(null)

    try {
      const response = await fetch('/api/residents/bulk-invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ communityId, invites }),
      })

      const data = await response.json()
      setResult(data)

      if (data.success > 0) {
        setInvites([])
      }
    } catch (err) {
      setResult({ success: 0, failed: invites.length, message: 'Failed to send invites' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => {
          setOpen(true)
          setResult(null)
        }}
        className="flex items-center gap-2 px-4 py-2 text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
      >
        <Upload className="w-4 h-4" />
        Bulk Invite
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <div className="border-b border-gray-200 px-6 py-4 sticky top-0 bg-white flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Bulk Invite Residents</h2>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-400 hover:text-gray-500"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              {result && (
                <div
                  className={`p-3 rounded-lg text-sm ${
                    result.success > 0
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {result.message}
                  {result.success > 0 && ` (${result.success} sent)`}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddInvite()}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="resident@example.com"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Name
                    </label>
                    <input
                      id="name-input"
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Jane Smith"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unit
                    </label>
                    <input
                      id="unit-input"
                      type="text"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="#101"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddInvite}
                  disabled={!email.trim()}
                  className="w-full px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
                >
                  + Add Invite
                </button>
              </div>

              {invites.length > 0 && (
                <div className="border-t border-gray-200 pt-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">
                    {invites.length} resident{invites.length !== 1 ? 's' : ''} to invite
                  </h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {invites.map((invite, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 bg-gray-50 rounded border border-gray-200"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{invite.email}</p>
                          <p className="text-xs text-gray-500">
                            {invite.name || 'No name'} • {invite.unit || 'No unit'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveInvite(idx)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    setInvites([])
                    setResult(null)
                  }}
                  className="flex-1 px-4 py-2 text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading || invites.length === 0}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {loading ? 'Sending…' : `Send ${invites.length} Invite${invites.length !== 1 ? 's' : ''}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
