import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest, { params }: { params: { botKey: string } }) {
  const botKeyRaw = params.botKey
  const botKey = botKeyRaw.replace(/\.js$/, '')

  const supabase = createClient()
  const { data: bot } = await supabase.from('bots').select('id,name,greeting,color,position,fallback').eq('bot_key', botKey).single()

  const apiBase = req.nextUrl.origin

  const bot_data = bot ? JSON.stringify({
    id: bot.id,
    name: bot.name,
    greeting: bot.greeting,
    color: bot.color,
    position: bot.position,
    fallback: bot.fallback,
  }) : JSON.stringify({ id: null, name: 'Assistant', greeting: 'Hi! How can I help?', color: '#6366f1', position: 'bottom-right', fallback: 'I am not sure about that.' })

  const script = `
(function() {
  var bot = ${bot_data};
  var apiBase = "${apiBase}";
  var sessionId = 'sess_' + Math.random().toString(36).substr(2, 9);
  var isOpen = false;

  var style = document.createElement('style');
  style.textContent = \`
    #henry-btn { position: fixed; \${bot.position === 'bottom-left' ? 'left:24px' : 'right:24px'}; bottom: 24px; width: 56px; height: 56px; border-radius: 50%; background: \${bot.color}; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 20px rgba(0,0,0,0.3); z-index: 99999; transition: transform 0.2s; }
    #henry-btn:hover { transform: scale(1.1); }
    #henry-btn svg { fill: white; }
    #henry-chat { position: fixed; \${bot.position === 'bottom-left' ? 'left:24px' : 'right:24px'}; bottom: 92px; width: 360px; height: 500px; background: #fff; border-radius: 16px; box-shadow: 0 8px 40px rgba(0,0,0,0.2); z-index: 99998; display: none; flex-direction: column; overflow: hidden; font-family: -apple-system, sans-serif; }
    #henry-header { background: \${bot.color}; color: white; padding: 16px; font-weight: 600; font-size: 15px; }
    #henry-messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
    .henry-msg { max-width: 80%; padding: 10px 14px; border-radius: 12px; font-size: 14px; line-height: 1.4; }
    .henry-msg.bot { background: #f3f4f6; color: #111; align-self: flex-start; border-bottom-left-radius: 4px; }
    .henry-msg.user { background: \${bot.color}; color: white; align-self: flex-end; border-bottom-right-radius: 4px; }
    #henry-input-row { display: flex; padding: 12px; border-top: 1px solid #e5e7eb; gap: 8px; }
    #henry-input { flex: 1; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px; outline: none; }
    #henry-input:focus { border-color: \${bot.color}; }
    #henry-send { background: \${bot.color}; color: white; border: none; padding: 10px 16px; border-radius: 8px; cursor: pointer; font-size: 14px; font-weight: 600; }
    #henry-send:hover { opacity: 0.9; }
  \`;
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.id = 'henry-btn';
  btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>';
  document.body.appendChild(btn);

  var chat = document.createElement('div');
  chat.id = 'henry-chat';
  chat.innerHTML = '<div id="henry-header">' + bot.name + '</div><div id="henry-messages"></div><div id="henry-input-row"><input id="henry-input" placeholder="Type a message..." /><button id="henry-send">Send</button></div>';
  document.body.appendChild(chat);

  var msgs = document.getElementById('henry-messages');

  function addMessage(text, role) {
    var el = document.createElement('div');
    el.className = 'henry-msg ' + role;
    el.textContent = text;
    msgs.appendChild(el);
    msgs.scrollTop = msgs.scrollHeight;
  }

  addMessage(bot.greeting, 'bot');

  btn.onclick = function() {
    isOpen = !isOpen;
    chat.style.display = isOpen ? 'flex' : 'none';
    if (isOpen) document.getElementById('henry-input').focus();
  };

  async function sendMessage() {
    var input = document.getElementById('henry-input');
    var text = input.value.trim();
    if (!text) return;
    input.value = '';
    addMessage(text, 'user');
    var thinkingEl = document.createElement('div');
    thinkingEl.className = 'henry-msg bot';
    thinkingEl.textContent = '...';
    msgs.appendChild(thinkingEl);
    msgs.scrollTop = msgs.scrollHeight;
    try {
      var res = await fetch(apiBase + '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botId: bot.id, message: text, sessionId: sessionId })
      });
      var data = await res.json();
      thinkingEl.textContent = data.reply || bot.fallback;
    } catch(e) {
      thinkingEl.textContent = bot.fallback;
    }
    msgs.scrollTop = msgs.scrollHeight;
  }

  document.getElementById('henry-send').onclick = sendMessage;
  document.getElementById('henry-input').onkeydown = function(e) { if (e.key === 'Enter') sendMessage(); };
})();
`

  return new NextResponse(script, {
    headers: {
      'Content-Type': 'application/javascript',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=60',
    },
  })
}
