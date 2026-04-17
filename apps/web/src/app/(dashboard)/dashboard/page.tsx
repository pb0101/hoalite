import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { formatCurrency } from '@/lib/utils'
import { Users, CreditCard, AlertCircle, CheckCircle } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Load the user's community membership
  const { data: membership } = await supabase
    .from('memberships')
    .select('community_id, role, communities(id, name, unit_count)')
    .eq('user_id', user.id)
    .eq('status', 'active')
    .single()

  if (!membership) {
    return (
      <div className="p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to HOA Lite</h1>
        <p className="text-gray-600">You haven&apos;t been added to a community yet. Ask your board administrator to invite you.</p>
      </div>
    )
  }

  const communityId = membership.community_id
  const community = membership.communities as { id: string; name: string; unit_count: number }

  // Parallel data fetches
  const [invoicesRes, residentsRes, announcementsRes] = await Promise.all([
    supabase
      .from('invoices')
      .select('status, amount, late_fee')
      .eq('community_id', communityId),
    supabase
      .from('memberships')
      .select('id')
      .eq('community_id', communityId)
      .eq('status', 'active'),
    supabase
      .from('announcements')
      .select('id, title, priority, published_at')
      .eq('community_id', communityId)
      .order('published_at', { ascending: false })
      .limit(5),
  ])

  const invoices = invoicesRes.data ?? []
  const totalResidents = residentsRes.data?.length ?? 0
  const announcements = announcementsRes.data ?? []

  const totalCollected = invoices
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + Number(i.amount), 0)
  const totalOutstanding = invoices
    .filter((i) => i.status !== 'paid' && i.status !== 'cancelled')
    .reduce((sum, i) => sum + Number(i.amount) + Number(i.late_fee), 0)
  const overdueCount = invoices.filter((i) => i.status === 'overdue').length
  const paidCount = invoices.filter((i) => i.status === 'paid').length

  const stats = [
    {
      label: 'Total Residents',
      value: totalResidents,
      icon: Users,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Dues Collected',
      value: formatCurrency(totalCollected),
      icon: CheckCircle,
      color: 'text-green-600 bg-green-50',
    },
    {
      label: 'Outstanding Balance',
      value: formatCurrency(totalOutstanding),
      icon: CreditCard,
      color: 'text-yellow-600 bg-yellow-50',
    },
    {
      label: 'Overdue Invoices',
      value: overdueCount,
      icon: AlertCircle,
      color: 'text-red-600 bg-red-50',
    },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">{community.name}</h1>
        <p className="text-gray-500 mt-1">
          {community.unit_count} units · {paidCount}/{invoices.length} invoices paid this period
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-gray-500">{label}</span>
              <span className={`p-2 rounded-lg ${color}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
          </div>
        ))}
      </div>

      {/* Recent announcements */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Recent Announcements</h2>
          <a href="/dashboard/announcements" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
            View all
          </a>
        </div>
        {announcements.length === 0 ? (
          <p className="px-6 py-8 text-sm text-gray-500 text-center">No announcements yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {announcements.map((a) => (
              <li key={a.id} className="px-6 py-4 flex items-start gap-3">
                {a.priority === 'urgent' && (
                  <span className="mt-0.5 shrink-0 w-2 h-2 rounded-full bg-red-500" />
                )}
                {a.priority === 'normal' && (
                  <span className="mt-0.5 shrink-0 w-2 h-2 rounded-full bg-gray-300" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{a.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(a.published_at).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric'
                    })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
