import { createAdminClient } from '@/lib/supabase/admin'

export async function applyLateFees(communityId: string) {
  const admin = createAdminClient()

  // Get community settings
  const { data: community } = await admin
    .from('communities')
    .select('settings')
    .eq('id', communityId)
    .limit(1)
    .then(({ data }) => ({ data: data?.[0] ?? null }))

  const settings = community?.settings as { late_fee_amount?: number; late_fee_after_days?: number } | null
  if (!settings?.late_fee_amount || !settings?.late_fee_after_days) {
    return // No late fee settings configured
  }

  const today = new Date()
  const lateFeeDate = new Date(today)
  lateFeeDate.setDate(lateFeeDate.getDate() - settings.late_fee_after_days)

  // Find pending/overdue invoices that are past the late fee date and don't have late fees yet
  const { data: invoices } = await admin
    .from('invoices')
    .select('id, due_date, late_fee, status')
    .eq('community_id', communityId)
    .in('status', ['pending', 'overdue'])
    .lt('due_date', lateFeeDate.toISOString().split('T')[0])

  if (!invoices || invoices.length === 0) {
    return
  }

  // Apply late fees to invoices that don't have them yet
  for (const invoice of invoices) {
    if (!invoice.late_fee || Number(invoice.late_fee) === 0) {
      await admin
        .from('invoices')
        .update({
          late_fee: settings.late_fee_amount,
          status: 'overdue',
        })
        .eq('id', invoice.id)
    }
  }
}
