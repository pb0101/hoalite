import { redirect } from 'next/navigation'
import { Wrench } from 'lucide-react'
import { SubmitRequestButton } from './submit-request-button'
import { StatusSelect } from './status-select'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'

const STATUS_STYLES: Record<string, string> = {
  submitted: 'bg-blue-50 text-blue-700 border-blue-200',
  acknowledged: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  in_progress: 'bg-orange-50 text-orange-700 border-orange-200',
  resolved: 'bg-green-50 text-green-700 border-green-200',
  closed: 'bg-gray-50 text-gray-500 border-gray-200',
}

const STATUS_LABELS: Record<string, string> = {
  submitted: 'Submitted',
  acknowledged: 'Acknowledged',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
}

export default async function MaintenancePage() {
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role, unitId } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const requestsQuery = supabase
    .from('maintenance_requests')
    .select('id, category, description, status, created_at, unit_id, units(unit_number), profiles(full_name)')
    .eq('community_id', communityId)
    .order('created_at', { ascending: false })
    .limit(100)

  const { data: requests } = isBoard
    ? await requestsQuery
    : await requestsQuery.eq('submitted_by', user.id)

  const rows = requests ?? []

  const openCount = rows.filter((r) => !['resolved', 'closed'].includes(r.status)).length

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Maintenance</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {isBoard ? `${openCount} open request${openCount !== 1 ? 's' : ''}` : 'Your maintenance requests'}
          </p>
        </div>
        <SubmitRequestButton communityId={communityId} unitId={unitId} />
      </div>

      {rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 flex flex-col items-center justify-center py-16 text-center">
          <Wrench className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-sm font-medium text-gray-500">No maintenance requests yet</p>
          <p className="text-xs text-gray-400 mt-1">Submit a request using the button above</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {isBoard && (
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Unit</th>
                )}
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Category</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Description</th>
                {isBoard && (
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Submitted by</th>
                )}
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((req) => {
                const unit = req.units as { unit_number: string } | null
                const profile = req.profiles as { full_name: string | null } | null
                return (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                    {isBoard && (
                      <td className="px-5 py-4 font-medium text-gray-900">
                        {unit ? `#${unit.unit_number}` : '—'}
                      </td>
                    )}
                    <td className="px-5 py-4 text-gray-700">{req.category}</td>
                    <td className="px-5 py-4 text-gray-600 max-w-xs truncate">{req.description}</td>
                    {isBoard && (
                      <td className="px-5 py-4 text-gray-600">{profile?.full_name ?? '—'}</td>
                    )}
                    <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                      {new Date(req.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-4">
                      {isBoard ? (
                        <StatusSelect
                          requestId={req.id}
                          communityId={communityId}
                          currentStatus={req.status}
                        />
                      ) : (
                        <span className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[req.status] ?? STATUS_STYLES.submitted}`}>
                          {STATUS_LABELS[req.status] ?? req.status}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
