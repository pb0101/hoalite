'use client'

import { useActionState } from 'react'
import { updateProfile } from './actions'

type State = { error?: string; success?: boolean } | null

export function ProfileForm({
  fullName,
  phone,
  email,
  notificationPrefs,
}: {
  fullName: string | null
  phone: string | null
  email: string
  notificationPrefs?: { email: boolean; sms: boolean; digest: string } | null
}) {
  const [state, formAction, pending] = useActionState<State, FormData>(updateProfile, null)
  const prefs = notificationPrefs ?? { email: true, sms: false, digest: 'instant' }

  return (
    <form action={formAction} className="space-y-8">
      {/* Account info (read-only) */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h2 className="text-sm font-semibold text-gray-900">Account</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <p className="text-sm text-gray-600 py-2">{email}</p>
        </div>
      </div>

      {/* Editable profile */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="text-sm font-semibold text-gray-900">Profile</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
          <input
            name="full_name"
            type="text"
            defaultValue={fullName ?? ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Jane Smith"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
          <input
            name="phone"
            type="tel"
            defaultValue={phone ?? ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="(555) 000-0000"
          />
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
        <h2 className="text-sm font-semibold text-gray-900">Notifications</h2>

        <div className="space-y-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              name="email_notifications"
              defaultChecked={prefs.email}
              className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm font-medium text-gray-700">Email notifications</span>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              name="sms_notifications"
              defaultChecked={prefs.sms}
              className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm font-medium text-gray-700">SMS notifications</span>
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email frequency</label>
          <select
            name="notification_digest"
            defaultValue={prefs.digest}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="instant">Instant notifications</option>
            <option value="daily">Daily digest</option>
            <option value="weekly">Weekly digest</option>
          </select>
          <p className="mt-1 text-xs text-gray-500">Choose how frequently you receive email notifications</p>
        </div>
      </div>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.success && <p className="text-sm text-green-600">Profile updated.</p>}

      <button
        type="submit"
        disabled={pending}
        className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
      >
        {pending ? 'Saving…' : 'Save profile'}
      </button>
    </form>
  )
}
