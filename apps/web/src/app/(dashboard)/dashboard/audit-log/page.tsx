import { redirect } from 'next/navigation'
import { Clock } from 'lucide-react'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'

const ACTION_LABELS: Record<string, string> = {
  'announcement.created': 'Created announcement',
  'announcement.deleted': 'Deleted announcement',
  'invoice.created': 'Created invoice',
  'invoice.updated': 'Updated invoice',
  'invoice.paid': 'Invoice marked paid',
  'payment.recorded': 'Recorded payment',
  'event.created': 'Created event',
  'event.updated': 'Updated event',
  'event.deleted': 'Deleted event',
  'poll.created': 'Created poll',
  'poll.voted': 'Voted on poll',
  'poll.deleted': 'Deleted poll',
  'resident.invited': 'Invited resident',
  'resident.removed': 'Removed resident',
  'maintenance.submitted': 'Submitted maintenance request',
  'maintenance.updated': 'Updated maintenance request',
  'violation.created': 'Created violation',
  'violation.updated': 'Updated violation',
  'document.uploaded': 'Uploaded document',
  'document.deleted': 'Deleted document',
}

const ACTION_COLORS: Record<string, string> = {
  'announcement.created': 'bg-blue-50 text-blue-700',
  'announcement.deleted': 'bg-red-50 text-red-700',
  'invoice.created': 'bg-green-50 text-green-700',
  'invoice.updated': 'bg-amber-50 text-amber-700',
  'invoice.paid': 'bg-green-50 text-green-700',
  'payment.recorded': 'bg-green-50 text-green-700',
  'event.created': 'bg-purple-50 text-purple-700',
  'event.updated': 'bg-purple-50 text-purple-700',
  'event.deleted': 'bg-red-50 text-red-700',
  'poll.created': 'bg-indigo-50 text-indigo-700',
  'poll.voted': 'bg-indigo-50 text-indigo-700',
  'poll.deleted': 'bg-red-50 text-red-700',
  'resident.invited': 'bg-blue-50 text-blue-700',
  'resident.removed': 'bg-red-50 text-red-700',
  'maintenance.submitted': 'bg-orange-50 text-orange-700',
  'maintenance.updated': 'bg-orange-50 text-orange-700',
  'violation.created': 'bg-red-50 text-red-700',
  'violation.updated': 'bg-red-50 text-red-700',
  'document.uploaded': 'bg-cyan-50 text-cyan-700',
  'document.deleted': 'bg-red-50 text-red-700',
}

export default async function AuditLogPage() {
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  if (!isBoard) {
    return (
      <div className="p-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
          <p className="text-gray-600">Only board members can view the audit log.</p>
        </div>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: logs } = await supabase
    .from('audit_logs')
    .select('id, action, created_at, profiles(full_name)')
    .eq('community_id', communityId)
    .order('created_at', { ascending: false })
    .limit(200)

  const items = logs ?? []

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Activity Log</h1>
        <p className="text-gray-500 mt-1 text-sm">Board actions and community events</p>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 flex flex-col items-center justify-center py-16 text-center">
          <Clock className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-sm font-medium text-gray-500">No activity yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-100">
            {items.map((log) => {
              const user = log.profiles as { full_name: string | null } | null
              const label = ACTION_LABELS[log.action] || log.action
              const colorClass = ACTION_COLORS[log.action] || 'bg-gray-50 text-gray-700'

              return (
                <div key={log.id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors">
                  <div className={`px-3 py-1.5 rounded-full text-xs font-medium ${colorClass}`}>
                    {label}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-600">{user?.full_name || 'Unknown user'}</p>
                  </div>
                  <p className="text-xs text-gray-500 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
