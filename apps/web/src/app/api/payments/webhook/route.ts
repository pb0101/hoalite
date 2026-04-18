import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createAdminClient } from '@/lib/supabase/admin'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing signature' },
      { status: 400 }
    )
  }

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error) {
    console.error('Webhook signature verification failed:', error)
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    )
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session

      if (!session.metadata?.invoiceId || !session.metadata?.userId) {
        return NextResponse.json({ success: true })
      }

      const admin = createAdminClient()

      // Record payment
      const { error: paymentError } = await admin.from('payments').insert({
        invoice_id: session.metadata.invoiceId,
        amount: (session.amount_total || 0) / 100,
        method: 'card',
        stripe_payment_id: session.payment_intent as string | null,
        recorded_by: session.metadata.userId,
      })

      if (paymentError) {
        console.error('Failed to record payment:', paymentError)
        return NextResponse.json({ success: true })
      }

      // Update invoice status to paid
      const { error: updateError } = await admin
        .from('invoices')
        .update({ status: 'paid' })
        .eq('id', session.metadata.invoiceId)

      if (updateError) {
        console.error('Failed to update invoice:', updateError)
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
