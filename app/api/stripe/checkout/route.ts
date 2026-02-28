import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!stripe) return NextResponse.json({ error: 'Stripe not configured' }, { status: 503 })

  let plan = 'pro'
  const contentType = req.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    const body = await req.json()
    plan = body.plan || 'pro'
  } else {
    const body = await req.formData()
    plan = (body.get('plan') as string) || 'pro'
  }

  const priceMap: Record<string, string> = {
    pro: process.env.STRIPE_PRO_PRICE_ID || 'price_placeholder',
    growth: process.env.STRIPE_GROWTH_PRICE_ID || 'price_placeholder',
  }
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceMap[plan] || priceMap.pro, quantity: 1 }],
    success_url: `${req.nextUrl.origin}/dashboard/settings?success=1`,
    cancel_url: `${req.nextUrl.origin}/dashboard/settings`,
  })
  return NextResponse.json({ url: session.url })
}
