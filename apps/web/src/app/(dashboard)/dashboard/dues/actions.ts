'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendDueReminderEmail } from '@/lib/email'

export async function markOverdueInvoices(communityId: string) {
  const admin = createAdminClient()
  const today = new Date().toISOString().split('T')[0]
  await admin
    .from('invoices')
    .update({ status: 'overdue' })
    .eq('community_id', communityId)
    .eq('status', 'pending')
    .lt('due_date', today)
}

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

export async function sendMonthlyDues(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const communityId = formData.get('community_id') as string
  const dueDate = formData.get('due_date') as string
  const amount = parseFloat(formData.get('amount') as string)
  const description = (formData.get('description') as string)?.trim() || 'HOA Dues'

  if (!communityId || !dueDate || isNaN(amount) || amount <= 0) {
    return { error: 'Amount and due date are required.' }
  }

  // Verify board role
  const { data: memberships } = await supabase
    .from('memberships')
    .select('role')
    .eq('user_id', user.id)
    .eq('community_id', communityId)
    .eq('status', 'active')
    .limit(1)

  const callerRole = memberships?.[0]?.role
  const boardRoles = ['president', 'treasurer', 'secretary', 'board_member']
  if (!callerRole || !boardRoles.includes(callerRole)) {
    return { error: 'Only board members can send dues.' }
  }

  const { data: units, error: unitsError } = await supabase
    .from('units')
    .select('id')
    .eq('community_id', communityId)

  if (unitsError) return { error: unitsError.message }
  if (!units || units.length === 0) return { error: 'No units found for this community.' }

  const admin = createAdminClient()
  const { error: insertError } = await admin.from('invoices').insert(
    units.map((u) => ({
      community_id: communityId,
      unit_id: u.id,
      amount,
      description,
      due_date: dueDate,
    }))
  )

  if (insertError) return { error: insertError.message }

  // Send payment reminder emails (don't fail if emails fail)
  try {
    await sendPaymentReminders(communityId, amount, dueDate)
  } catch (emailError) {
    console.error('Failed to send payment reminder emails:', emailError)
  }

  revalidatePath('/dashboard/dues')
  return { success: true, count: units.length }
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

  // Send payment reminder email for this unit (don't fail if email fails)
  try {
    const { data: community } = await supabase
      .from('communities')
      .select('name')
      .eq('id', communityId)
      .limit(1)
      .then(({ data }) => ({ data: data?.[0] ?? null }))

    const { data: unitData } = await supabase
      .from('units')
      .select('memberships(profiles(email))')
      .eq('id', unitId)
      .limit(1)
      .then(({ data }) => ({ data: data?.[0] ?? null }))

    const emails = (unitData?.memberships as any[])?.map((m) => m.profiles?.email).filter(Boolean) || []

    for (const email of emails) {
      await sendDueReminderEmail({
        to: email,
        communityName: community?.name || 'Your Community',
        amount,
        dueDate,
        paymentLink: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/dues`,
      })
    }
  } catch (emailError) {
    console.error('Failed to send payment reminder email:', emailError)
  }

  revalidatePath('/dashboard/dues')
  return { success: true }
}

async function sendPaymentReminders(communityId: string, amount: number, dueDate: string) {
  const supabase = await createClient()

  // Get community name
  const { data: community } = await supabase
    .from('communities')
    .select('name')
    .eq('id', communityId)
    .limit(1)
    .then(({ data }) => ({ data: data?.[0] ?? null }))

  const communityName = community?.name || 'Your Community'

  // Get all active residents and their email addresses
  const { data: memberships } = await supabase
    .from('memberships')
    .select('profiles(email)')
    .eq('community_id', communityId)
    .eq('status', 'active')

  if (!memberships || memberships.length === 0) {
    return
  }

  // Send emails to all residents
  const emailPromises = memberships
    .map((m) => (m.profiles as any)?.email)
    .filter(Boolean)
    .map((email) => sendDueReminderEmail({
      to: email,
      communityName,
      amount,
      dueDate,
      paymentLink: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/dues`,
    }))

  await Promise.allSettled(emailPromises)
}
