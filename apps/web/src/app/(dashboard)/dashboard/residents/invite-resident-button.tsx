'use client'

import { useActionState, useEffect, useState } from 'react'
import { UserPlus } from 'lucide-react'
import { inviteResident } from './actions'
import { createClient } from '@/lib/supabase/client'

type Unit = { id: string; unit_number: string }
type State = { error?: string; success?: string } | null

export function InviteResidentButton({ communityId }: { communityId: string }) {
  const [open, setOpen] = useState(false)
  const [units, setUnits] = useState<Unit[]>([])
  const [state, formAction, pending] = useActionState<State, FormData>(inviteResident, null)

  useEffect(() => {
    if (!open) return
    const supabase = createClient()
    supabase
      .from('units')
      .select('id, unit_number')
      .eq('community_id', communityId)
      .order('unit_number')
      .then(({ data }) => setUnits(data ?? []))
  }, [open, communityId])

  useEffect(() => {
    if (state?.success) {
      const t = setTimeout(() => setOpen(false), 2000)
      return () => clearTimeout(t)
    }
  }, [state])

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
      >
        <UserPlus className="w-4 h-4" />
        Invite Resident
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
            <h3 className="text-base font-semibold text-gray-900 mb-5">Invite Resident</h3>

            <form action={formAction} className="space-y-4">
              <input type="hidden" name="community_id" value={communityId} />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
                <input
                  name="email"
                  type="email"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="resident@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full name (optional)</label>
                <input
                  name="full_name"
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Jane Smith"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                <select
                  name="unit_id"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="">No unit assigned</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>Unit #{u.unit_number}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select
                  name="role"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="resident">Resident</option>
                  <option value="board_member">Board Member</option>
                  <option value="secretary">Secretary</option>
                  <option value="treasurer">Treasurer</option>
                  <option value="president">President</option>
                </select>
              </div>

              {state?.error && (
                <p className="text-sm text-red-600">{state.error}</p>
              )}
              {state?.success && (
                <p className="text-sm text-green-600">{state.success}</p>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex-1 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="flex-1 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {pending ? 'Sending…' : 'Send invite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
