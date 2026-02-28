import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'
import { openai } from '@/lib/openai'

export const dynamic = 'force-dynamic'

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}

export async function POST(req: NextRequest) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
  }
  try {
    const { botId, message, sessionId } = await req.json()
    if (!botId || !message) {
      return NextResponse.json({ error: 'botId and message required' }, { status: 400, headers })
    }

    const supabase = createClient()
    const { data: bot, error: botErr } = await supabase.from('bots').select('*').eq('id', botId).single()
    if (botErr || !bot) {
      return NextResponse.json({ error: 'Bot not found' }, { status: 404, headers })
    }

    const { data: items } = await supabase.from('training_items').select('question,answer').eq('bot_id', bot.id)
    const knowledge = items?.map((i: any) => `Q: ${i.question}\nA: ${i.answer}`).join('\n\n') || ''
    const systemPrompt = `You are ${bot.name}, a helpful assistant.\n\nKnowledge base:\n${knowledge}\n\nIf you cannot answer from the knowledge base, say: "${bot.fallback}". Keep replies concise.`

    if (!openai) {
      return NextResponse.json({ reply: bot.fallback }, { headers })
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: message }],
      max_tokens: 150,
    })

    const reply = completion.choices[0].message.content || bot.fallback

    // Log conversation
    try {
      let convId = sessionId
      const { data: conv } = await supabase.from('conversations').select('id').eq('session_id', sessionId).eq('bot_id', botId).single()
      if (!conv) {
        const { data: newConv } = await supabase.from('conversations').insert({ bot_id: botId, session_id: sessionId }).select().single()
        convId = newConv?.id
      } else {
        convId = conv.id
      }
      if (convId) {
        await supabase.from('messages').insert([
          { conversation_id: convId, role: 'user', content: message },
          { conversation_id: convId, role: 'assistant', content: reply },
        ])
        await supabase.from('conversations').update({ last_message_at: new Date().toISOString(), message_count: (conv?.message_count || 0) + 2 }).eq('id', convId)
      }
    } catch {}

    return NextResponse.json({ reply }, { headers })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500, headers })
  }
}
