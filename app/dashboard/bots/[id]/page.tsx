'use client'
import { useState } from 'react'
import { Settings, BookOpen, MessageSquare, Code } from 'lucide-react'

export default function BotDetailPage({ params }: { params: { id: string } }) {
  const [tab, setTab] = useState<'settings'|'training'|'conversations'|'embed'>('settings')
  const { id } = params

  const tabs = [
    { key: 'settings', label: 'Settings', icon: <Settings size={16} /> },
    { key: 'training', label: 'Training', icon: <BookOpen size={16} /> },
    { key: 'conversations', label: 'Conversations', icon: <MessageSquare size={16} /> },
    { key: 'embed', label: 'Embed', icon: <Code size={16} /> },
  ]

  const embedScript = `<script src="${typeof window !== 'undefined' ? window.location.origin : ''}/api/embed/BOT_KEY.js"></script>`

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-6">Bot Configuration</h1>
      <div className="flex gap-1 mb-8 border-b border-slate-800">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)} className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition -mb-px ${tab === t.key ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-white'}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {tab === 'settings' && (
        <div className="max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6">
          <h2 className="text-lg font-semibold text-white">Bot Settings</h2>
          {['name', 'greeting', 'fallback', 'color', 'allowed_domains'].map(field => (
            <div key={field}>
              <label className="block text-sm text-slate-400 mb-2 capitalize">{field.replace('_', ' ')}</label>
              <input className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" placeholder={`Enter ${field}`} />
            </div>
          ))}
          <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white font-medium transition">Save changes</button>
        </div>
      )}

      {tab === 'training' && (
        <div className="max-w-3xl">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Training Data</h2>
            <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm text-white font-medium transition">+ Add Q&A</button>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
            <BookOpen size={40} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No training items yet. Add Q&A pairs to train your bot.</p>
          </div>
        </div>
      )}

      {tab === 'conversations' && (
        <div className="max-w-3xl">
          <h2 className="text-lg font-semibold text-white mb-6">Recent Conversations</h2>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center">
            <MessageSquare size={40} className="text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">No conversations yet. Share your bot to start chatting.</p>
          </div>
        </div>
      )}

      {tab === 'embed' && (
        <div className="max-w-2xl">
          <h2 className="text-lg font-semibold text-white mb-4">Embed Your Bot</h2>
          <p className="text-slate-400 text-sm mb-6">Add this script tag to your website's &lt;head&gt; or before the closing &lt;/body&gt; tag.</p>
          <div className="bg-slate-950 border border-slate-700 rounded-xl p-6 font-mono text-sm text-green-400 relative">
            <pre className="whitespace-pre-wrap break-all">{`<script src="/api/embed/YOUR_BOT_KEY.js"></script>`}</pre>
            <button onClick={() => navigator.clipboard.writeText(`<script src="/api/embed/YOUR_BOT_KEY.js"></script>`)} className="absolute top-4 right-4 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-xs text-slate-300 transition">
              Copy
            </button>
          </div>
          <p className="mt-4 text-sm text-slate-500">Replace YOUR_BOT_KEY with your actual bot key from settings.</p>
        </div>
      )}
    </div>
  )
}
