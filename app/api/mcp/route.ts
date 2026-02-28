import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json({
    name: 'henry-chatbot-mcp',
    version: '1.0.0',
    tools: ['list_bots', 'get_bot', 'list_conversations', 'get_stats'],
  })
}

export async function POST(req: NextRequest) {
  const { tool, params } = await req.json()
  const supabase = createClient()

  if (tool === 'list_bots') {
    const { data } = await supabase.from('bots').select('*')
    return NextResponse.json({ result: data })
  }
  if (tool === 'get_bot') {
    const { data } = await supabase.from('bots').select('*').eq('id', params.id).single()
    return NextResponse.json({ result: data })
  }
  if (tool === 'list_conversations') {
    const { data } = await supabase.from('conversations').select('*').eq('bot_id', params.botId).limit(50)
    return NextResponse.json({ result: data })
  }
  if (tool === 'get_stats') {
    const { count: botCount } = await supabase.from('bots').select('*', { count: 'exact', head: true })
    const { count: convCount } = await supabase.from('conversations').select('*', { count: 'exact', head: true })
    return NextResponse.json({ result: { bots: botCount, conversations: convCount } })
  }
  return NextResponse.json({ error: 'Unknown tool' }, { status: 400 })
}
