import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@/lib/supabase/server'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: NextRequest) {
  try {
    const { invoiceId, communityId } = await request.json()

    if (!invoiceId || !communityId) {
      return NextResponse.json(
        { error: 'Missing invoiceId or communityId' },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Get invoice details
    const { data: invoice } = await supabase
      .from('invoices')
      .select('id, amount, late_fee, description, community_id, units(unit_number)')
      .eq('id', invoiceId)
      .eq('community_id', communityId)
      .limit(1)
      .then(({ data }) => ({ data: data?.[0] ?? null }))

    if (!invoice) {
      return NextResponse.json(
        { error: 'Invoice not found' },
        { status: 404 }
      )
    }

    // Get community details
    const { data: community } = await supabase
      .from('communities')
      .select('name')
      .eq('id', communityId)
      .limit(1)
      .then(({ data }) => ({ data: data?.[0] ?? null }))

    const totalAmount = Number(invoice.amount) + Number(invoice.late_fee || 0)
    const unit = (invoice.units as { unit_number: string } | null)

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${community?.name || 'HOA'} - ${invoice.description}`,
              description: unit ? `Unit #${unit.unit_number}` : undefined,
            },
            unit_amount: Math.round(totalAmount * 100),
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/dues?payment=success`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/dues?payment=cancelled`,
      metadata: {
        invoiceId,
        communityId,
        userId: user.id,
      },
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    )
  }
}
