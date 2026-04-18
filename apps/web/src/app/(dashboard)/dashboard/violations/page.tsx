import { redirect } from 'next/navigation'
import { ShieldAlert } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { CreateViolationButton } from './create-violation-button'
import { ViolationStatusSelect } from './violation-status-select'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'

const STATUS_STYLES: Record<string, string> = {
  open: 'bg-red-50 text-red-700 border-red-200',
  notice_sent: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  fined: 'bg-orange-50 text-orange-700 border-orange-200',
  resolved: 'bg-green-50 text-green-700 border-green-200',
  appealed: 'bg-purple-50 text-purple-700 border-purple-200',
}

const STATUS_LABELS: Record<string, string> = {
  open: 'Open',
  notice_sent: 'Notice Sent',
  fined: 'Fined',
  resolved: 'Resolved',
  appealed: 'Appealed',
}

export default async function ViolationsPage() {
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role, unitId } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  const supabase = await createClient()
  const violationsQuery = supabase
    .from('violations')
    .select('id, type, description, fine_amount, status, created_at, units(unit_number)')
    .eq('community_id', communityId)
    .order('created_at', { ascending: false })
    .limit(100)

  const { data: violations } = isBoard
    ? await violationsQuery
    : unitId
      ? await violationsQuery.eq('unit_id', unitId)
      : await violationsQuery.eq('unit_id', '')

  const rows = violations ?? []

  const openCount = rows.filter((v) => v.status === 'open' || v.status === 'notice_sent').length
  const totalFines = rows
    .filter((v) => v.status === 'fined')
    .reduce((s, v) => s + Number(v.fine_amount), 0)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Violations</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {isBoard
              ? `${openCount} active · ${formatCurrency(totalFines)} in outstanding fines`
              : 'Violation notices for your unit'}
          </p>
        </div>
        {isBoard && <CreateViolationButton communityId={communityId} />}
      </div>

      {/* Summary strip for board */}
      {isBoard && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Open', value: rows.filter((v) => v.status === 'open').length, cls: 'text-red-600' },
            { label: 'Notice Sent', value: rows.filter((v) => v.status === 'notice_sent').length, cls: 'text-yellow-600' },
            { label: 'Fined', value: rows.filter((v) => v.status === 'fined').length, cls: 'text-orange-600' },
            { label: 'Resolved', value: rows.filter((v) => v.status === 'resolved').length, cls: 'text-green-600' },
          ].map(({ label, value, cls }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">{label}</p>
              <p className={`text-2xl font-bold ${cls}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 flex flex-col items-center justify-center py-16 text-center">
          <ShieldAlert className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-sm font-medium text-gray-500">No violations on record</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {isBoard && (
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Unit</th>
                )}
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Type</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Description</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Fine</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Date</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((v) => {
                const unit = v.units as { unit_number: string } | null
                return (
                  <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                    {isBoard && (
                      <td className="px-5 py-4 font-medium text-gray-900">
                        {unit ? `#${unit.unit_number}` : '—'}
                      </td>
                    )}
                    <td className="px-5 py-4 text-gray-700">{v.type}</td>
                    <td className="px-5 py-4 text-gray-600 max-w-xs truncate">{v.description}</td>
                    <td className="px-5 py-4 text-gray-900">
                      {Number(v.fine_amount) > 0 ? formatCurrency(Number(v.fine_amount)) : '—'}
                    </td>
                    <td className="px-5 py-4 text-gray-500 whitespace-nowrap">
                      {new Date(v.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-4">
                      {isBoard ? (
                        <ViolationStatusSelect
                          violationId={v.id}
                          communityId={communityId}
                          currentStatus={v.status}
                        />
                      ) : (
                        <span className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[v.status] ?? STATUS_STYLES.open}`}>
                          {STATUS_LABELS[v.status] ?? v.status}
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
