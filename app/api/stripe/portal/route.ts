import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  if (!stripe) return NextResponse.json({ error: 'Stripe not configured' }, { status: 503 })
  // In production, get customer ID from user profile
  return NextResponse.redirect(`${req.nextUrl.origin}/dashboard/settings`, 303)
}
