'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function recordManualPayment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const invoiceId = formData.get('invoice_id') as string
  const amount = parseFloat(formData.get('amount') as string)
  const method = formData.get('method') as string
  const notes = formData.get('notes') as string

  if (!invoiceId || isNaN(amount) || !method) {
    return { error: 'Missing required fields' }
  }

  const { error: paymentError } = await supabase.from('payments').insert({
    invoice_id: invoiceId,
    amount,
    method: method as 'check' | 'cash' | 'other',
    notes: notes || null,
    recorded_by: user.id,
  })

  if (paymentError) return { error: paymentError.message }

  const { error: updateError } = await supabase
    .from('invoices')
    .update({ status: 'paid' })
    .eq('id', invoiceId)

  if (updateError) return { error: updateError.message }

  revalidatePath('/dashboard/dues')
  revalidatePath('/dashboard')
  return { success: true }
}

export async function createInvoice(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const unitId = formData.get('unit_id') as string
  const amount = parseFloat(formData.get('amount') as string)
  const description = formData.get('description') as string
  const dueDate = formData.get('due_date') as string

  if (!communityId || !unitId || isNaN(amount) || !dueDate) {
    return { error: 'Missing required fields' }
  }

  const { error } = await supabase.from('invoices').insert({
    community_id: communityId,
    unit_id: unitId,
    amount,
    description: description || 'HOA Dues',
    due_date: dueDate,
  })

  if (error) return { error: error.message }

  revalidatePath('/dashboard/dues')
  return { success: true }
}
