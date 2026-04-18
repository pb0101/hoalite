import { redirect } from 'next/navigation'
import { BarChart3, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'
import { ExportButton } from './export-button'

export default async function ReportsPage() {
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)

  if (!isBoard) {
    return (
      <div className="p-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
          <p className="text-gray-600">Only board members can view financial reports.</p>
        </div>
      </div>
    )
  }

  const supabase = await createClient()

  // Fetch all invoices for this community
  const { data: invoices } = await supabase
    .from('invoices')
    .select('id, status, amount, late_fee, due_date, created_at, unit_id, units(unit_number)')
    .eq('community_id', communityId)

  const invoiceList = invoices ?? []

  // Calculate metrics
  const totalInvoices = invoiceList.length
  const totalAmount = invoiceList.reduce((sum, i) => sum + Number(i.amount), 0)
  const paidAmount = invoiceList
    .filter((i) => i.status === 'paid')
    .reduce((sum, i) => sum + Number(i.amount), 0)
  const outstandingAmount = invoiceList
    .filter((i) => i.status !== 'paid' && i.status !== 'cancelled')
    .reduce((sum, i) => sum + Number(i.amount) + Number(i.late_fee), 0)
  const overdueAmount = invoiceList
    .filter((i) => i.status === 'overdue')
    .reduce((sum, i) => sum + Number(i.amount) + Number(i.late_fee), 0)
  const lateFeeTotal = invoiceList
    .filter((i) => Number(i.late_fee) > 0)
    .reduce((sum, i) => sum + Number(i.late_fee), 0)

  const paidCount = invoiceList.filter((i) => i.status === 'paid').length
  const overdueCount = invoiceList.filter((i) => i.status === 'overdue').length
  const pendingCount = invoiceList.filter((i) => i.status === 'pending').length
  const collectionRate = totalAmount > 0 ? Math.round((paidAmount / totalAmount) * 100) : 0

  // Overdue invoices breakdown by unit
  const overdueByUnit = invoiceList
    .filter((i) => i.status === 'overdue')
    .reduce(
      (acc, i) => {
        const unitNum = (i.units as any)?.unit_number || 'Unknown'
        acc[unitNum] = (acc[unitNum] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )

  // Monthly breakdown (last 12 months)
  const monthlyData: Record<string, { created: number; paid: number }> = {}
  const now = new Date()
  for (let i = 11; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    monthlyData[monthKey] = { created: 0, paid: 0 }
  }

  invoiceList.forEach((invoice) => {
    const invoiceDate = new Date(invoice.created_at)
    const monthKey = invoiceDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    if (monthKey in monthlyData) {
      monthlyData[monthKey].created += 1
      if (invoice.status === 'paid') {
        monthlyData[monthKey].paid += 1
      }
    }
  })

  // Prepare export data
  const exportData = invoiceList.map((invoice) => ({
    'Invoice ID': invoice.id,
    'Unit': (invoice.units as any)?.unit_number || 'N/A',
    'Amount': invoice.amount,
    'Late Fee': invoice.late_fee || 0,
    'Total Due': Number(invoice.amount) + Number(invoice.late_fee || 0),
    'Due Date': invoice.due_date,
    'Status': invoice.status,
    'Created': new Date(invoice.created_at).toLocaleDateString(),
  }))

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financial Reports</h1>
          <p className="text-gray-500 mt-1 text-sm">Community financial overview and analytics</p>
        </div>
        <ExportButton data={exportData} fileName="financial-report" />
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-gray-500 uppercase">Total Due</p>
            <BarChart3 className="w-4 h-4 text-gray-400" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalAmount)}</p>
          <p className="text-xs text-gray-500 mt-2">{totalInvoices} invoices</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-gray-500 uppercase">Collected</p>
            <CheckCircle className="w-4 h-4 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(paidAmount)}</p>
          <p className="text-xs text-gray-500 mt-2">{collectionRate}% collected</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-gray-500 uppercase">Outstanding</p>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(outstandingAmount)}</p>
          <p className="text-xs text-gray-500 mt-2">{pendingCount + overdueCount} unpaid</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-gray-500 uppercase">Overdue</p>
            <AlertCircle className="w-4 h-4 text-red-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(overdueAmount)}</p>
          <p className="text-xs text-gray-500 mt-2">{overdueCount} overdue invoices</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Invoice Status Breakdown */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Invoice Status</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-900">Paid</p>
                <p className="text-xs text-gray-500">{paidCount} invoices</p>
              </div>
              <p className="text-lg font-bold text-green-600">{formatCurrency(paidAmount)}</p>
            </div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <p className="text-sm font-medium text-gray-900">Pending</p>
                <p className="text-xs text-gray-500">{pendingCount} invoices</p>
              </div>
              <p className="text-lg font-bold text-amber-600">
                {formatCurrency(invoiceList
                  .filter((i) => i.status === 'pending')
                  .reduce((sum, i) => sum + Number(i.amount), 0))}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Overdue</p>
                <p className="text-xs text-gray-500">{overdueCount} invoices</p>
              </div>
              <p className="text-lg font-bold text-red-600">{formatCurrency(overdueAmount)}</p>
            </div>
          </div>
          {lateFeeTotal > 0 && (
            <div className="mt-4 p-3 bg-red-50 rounded-lg">
              <p className="text-xs font-medium text-red-700">Late fees accrued: {formatCurrency(lateFeeTotal)}</p>
            </div>
          )}
        </div>

        {/* Top Overdue Units */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Most Overdue Units</h2>
          {Object.keys(overdueByUnit).length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No overdue invoices</p>
          ) : (
            <div className="space-y-2">
              {Object.entries(overdueByUnit)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 10)
                .map(([unit, count]) => (
                  <div key={unit} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-200 flex items-center justify-center">
                        <span className="text-xs font-bold text-red-700">#{unit}</span>
                      </div>
                      <span className="text-sm text-gray-700">{count} overdue</span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">12-Month Summary</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200">
              <tr>
                <th className="text-left py-2 px-3 font-medium text-gray-700">Month</th>
                <th className="text-right py-2 px-3 font-medium text-gray-700">Invoices Created</th>
                <th className="text-right py-2 px-3 font-medium text-gray-700">Paid</th>
                <th className="text-right py-2 px-3 font-medium text-gray-700">Collection Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {Object.entries(monthlyData).map(([month, data]) => {
                const rate = data.created > 0 ? Math.round((data.paid / data.created) * 100) : 0
                return (
                  <tr key={month}>
                    <td className="py-2 px-3 text-gray-900 font-medium">{month}</td>
                    <td className="py-2 px-3 text-right text-gray-700">{data.created}</td>
                    <td className="py-2 px-3 text-right text-gray-700">{data.paid}</td>
                    <td className="py-2 px-3 text-right">
                      <span className={`font-medium ${rate >= 75 ? 'text-green-600' : rate >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                        {rate}%
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
