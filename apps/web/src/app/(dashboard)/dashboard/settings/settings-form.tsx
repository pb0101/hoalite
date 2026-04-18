'use client'

import { useActionState } from 'react'
import { updateCommunitySettings } from './actions'

type Community = {
  id: string
  name: string
  address: string | null
  unit_count: number
  settings: { monthly_dues?: number; late_fee_amount?: number; late_fee_after_days?: number } | null
}

type State = { error?: string; success?: boolean } | null

export function SettingsForm({ community, isBoard }: { community: Community; isBoard: boolean }) {
  const [state, formAction, pending] = useActionState<State, FormData>(updateCommunitySettings, null)

  return (
    <form action={formAction} className="space-y-8">
      <input type="hidden" name="community_id" value={community.id} />

      {/* Community Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="text-sm font-semibold text-gray-900">Community Info</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Community name <span className="text-red-500">*</span>
          </label>
          <input
            name="name"
            type="text"
            required
            defaultValue={community.name}
            disabled={!isBoard}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
          <input
            name="address"
            type="text"
            defaultValue={community.address ?? ''}
            disabled={!isBoard}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-500"
            placeholder="123 Main St, Frisco, TX 75034"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Total units</label>
          <p className="text-sm text-gray-600 py-2">{community.unit_count} units</p>
        </div>
      </div>

      {/* Dues Config */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Dues &amp; Fees</h2>
          <p className="text-xs text-gray-500 mt-0.5">Used as defaults when creating invoices.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Monthly dues amount</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <input
              name="monthly_dues"
              type="number"
              min="0"
              step="0.01"
              defaultValue={community.settings?.monthly_dues ?? ''}
              disabled={!isBoard}
              className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-500"
              placeholder="250.00"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Late fee amount</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
              <input
                name="late_fee_amount"
                type="number"
                min="0"
                step="0.01"
                defaultValue={community.settings?.late_fee_amount ?? ''}
                disabled={!isBoard}
                className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-500"
                placeholder="25.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">After how many days</label>
            <input
              name="late_fee_after_days"
              type="number"
              min="1"
              defaultValue={community.settings?.late_fee_after_days ?? ''}
              disabled={!isBoard}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-50 disabled:text-gray-500"
              placeholder="15"
            />
          </div>
        </div>
      </div>

      {!isBoard && (
        <p className="text-sm text-gray-500">Only board members can edit settings.</p>
      )}

      {state?.error && (
        <p className="text-sm text-red-600">{state.error}</p>
      )}
      {state?.success && (
        <p className="text-sm text-green-600">Settings saved.</p>
      )}

      {isBoard && (
        <button
          type="submit"
          disabled={pending}
          className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {pending ? 'Saving…' : 'Save settings'}
        </button>
      )}
    </form>
  )
}
