import { redirect } from 'next/navigation'
import { formatCurrency, formatDate } from '@/lib/utils'
import { AlertCircle, CheckCircle } from 'lucide-react'
import { InvoiceStatusBadge } from './invoice-status-badge'
import { RecordPaymentButton } from './record-payment-button'
import { CreateInvoiceButton } from './create-invoice-button'
import { PayInvoiceButton } from './pay-invoice-button'
import { markOverdueInvoices } from './actions'
import { applyLateFees } from './auto-late-fees'
import { SendDuesButton } from './send-dues-button'
import { getActiveMembership } from '@/lib/membership'
import { createClient } from '@/lib/supabase/server'

export default async function DuesPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>
}) {
  const params = await searchParams
  const membership = await getActiveMembership()
  if (!membership) redirect('/dashboard')

  const { communityId, role } = membership
  const isBoard = ['president', 'treasurer', 'secretary', 'board_member'].includes(role)
  const supabase = await createClient()

  await markOverdueInvoices(communityId)
  await applyLateFees(communityId)

  const monthlyDues = (membership.community.settings as { monthly_dues?: number } | null)?.monthly_dues ?? null

  const { data: invoices } = await supabase
    .from('invoices')
    .select(`
      id, amount, late_fee, description, due_date, status, created_at,
      units(unit_number)
    `)
    .eq('community_id', communityId)
    .order('due_date', { ascending: false })
    .limit(100)

  const rows = invoices ?? []

  const summary = {
    total: rows.reduce((s, i) => s + Number(i.amount), 0),
    collected: rows.filter((i) => i.status === 'paid').reduce((s, i) => s + Number(i.amount), 0),
    outstanding: rows
      .filter((i) => i.status !== 'paid' && i.status !== 'cancelled')
      .reduce((s, i) => s + Number(i.amount) + Number(i.late_fee), 0),
    overdue: rows.filter((i) => i.status === 'overdue').length,
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dues &amp; Payments</h1>
          <p className="text-gray-500 mt-1 text-sm">Track invoices and record payments</p>
        </div>
        {isBoard && (
          <div className="flex items-center gap-2">
            <SendDuesButton communityId={communityId} defaultAmount={monthlyDues} />
            <CreateInvoiceButton communityId={communityId} />
          </div>
        )}
      </div>

      {/* Payment status message */}
      {params.payment === 'success' && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
          <div>
            <p className="text-sm font-medium text-green-700">Payment successful</p>
            <p className="text-xs text-green-600">Your invoice has been paid. Thank you!</p>
          </div>
        </div>
      )}
      {params.payment === 'cancelled' && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0" />
          <div>
            <p className="text-sm font-medium text-yellow-700">Payment cancelled</p>
            <p className="text-xs text-yellow-600">You cancelled the payment. Try again whenever you're ready.</p>
          </div>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Invoiced', value: formatCurrency(summary.total), cls: '' },
          { label: 'Collected', value: formatCurrency(summary.collected), cls: 'text-green-600' },
          { label: 'Outstanding', value: formatCurrency(summary.outstanding), cls: 'text-yellow-600' },
          { label: 'Overdue', value: summary.overdue, cls: 'text-red-600' },
        ].map(({ label, value, cls }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">{label}</p>
            <p className={`text-2xl font-bold ${cls || 'text-gray-900'}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Invoice table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Invoices</h2>
        </div>
        {rows.length === 0 ? (
          <p className="px-6 py-12 text-sm text-gray-500 text-center">No invoices yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Unit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Description</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Due Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((invoice) => {
                  const unit = invoice.units as { unit_number: string } | null
                  const total = Number(invoice.amount) + Number(invoice.late_fee)
                  return (
                    <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">
                        #{unit?.unit_number ?? '—'}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{invoice.description}</td>
                      <td className="px-6 py-4 text-gray-900">
                        {formatCurrency(total)}
                        {Number(invoice.late_fee) > 0 && (
                          <span className="ml-1 text-xs text-red-500">
                            (+{formatCurrency(Number(invoice.late_fee))} late fee)
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{formatDate(invoice.due_date)}</td>
                      <td className="px-6 py-4">
                        <InvoiceStatusBadge status={invoice.status as string} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
                          isBoard ? (
                            <RecordPaymentButton invoiceId={invoice.id} amount={total} />
                          ) : (
                            <PayInvoiceButton invoiceId={invoice.id} communityId={communityId} amount={total} />
                          )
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
    </div>
  )
}
