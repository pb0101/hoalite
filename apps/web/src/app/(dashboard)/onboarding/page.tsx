'use client'

import { useActionState } from 'react'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createCommunity } from './actions'
import { Building2 } from 'lucide-react'

type State = { error?: string; success?: boolean } | null

export default function OnboardingPage() {
  const router = useRouter()
  const [state, formAction, pending] = useActionState<State, FormData>(createCommunity, null)

  useEffect(() => {
    if (state?.success) router.push('/dashboard')
  }, [state, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 mb-4">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Set up your community</h1>
          <p className="mt-2 text-gray-500 text-sm">Tell us about your HOA to get started</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
          <form action={formAction} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Community name <span className="text-red-500">*</span>
              </label>
              <input
                name="name"
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Maple Creek HOA"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <input
                name="address"
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="123 Main St, Frisco, TX 75034"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Number of units <span className="text-red-500">*</span>
              </label>
              <input
                name="unit_count"
                type="number"
                min="1"
                max="200"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="42"
              />
              <p className="mt-1 text-xs text-gray-400">Units will be numbered 1 through N. You can add custom labels later.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your role
              </label>
              <select
                name="role"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              >
                <option value="president">President</option>
                <option value="treasurer">Treasurer</option>
                <option value="secretary">Secretary</option>
                <option value="board_member">Board Member</option>
              </select>
            </div>

            {state?.error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {state.error}
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {pending ? 'Creating community…' : 'Create community'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
