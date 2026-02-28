import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServerClient } from '@supabase/ssr'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!stripe) return NextResponse.json({ error: 'Stripe not configured' }, { status: 503 })

  const sig = req.headers.get('stripe-signature')
  const body = await req.text()

  let event
  try {
    event = stripe.webhooks.constructEvent(body, sig!, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 400 })
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    { cookies: { getAll: () => [], setAll: () => {} } }
  )

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any
    const customerId = session.customer
    const email = session.customer_email || session.customer_details?.email
    const planName = session.metadata?.plan || 'pro'

    if (email) {
      await supabase.from('profiles')
        .update({ plan: planName, stripe_customer_id: customerId, stripe_subscription_id: session.subscription })
        .eq('email', email)
    }
  }

  if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object as any
    await supabase.from('profiles')
      .update({ plan: 'free' })
      .eq('stripe_customer_id', sub.customer)
  }

  return NextResponse.json({ received: true })
}
