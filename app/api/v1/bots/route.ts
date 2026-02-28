import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const auth = req.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const apiKey = auth.slice(7)
  const supabase = createClient()
  const { data: profile } = await supabase.from('profiles').select('id').eq('api_key', apiKey).single()
  if (!profile) return NextResponse.json({ error: 'Invalid API key' }, { status: 401 })
  const { data: bots } = await supabase.from('bots').select('*').eq('user_id', profile.id)
  return NextResponse.json({ bots })
}
