'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Bot } from 'lucide-react'

export default function NewBotPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '',
    greeting: 'Hi! How can I help you today?',
    fallback: "I'm not sure about that. Please contact our team.",
    color: '#6366f1',
    position: 'bottom-right',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function update(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError('Not authenticated'); setLoading(false); return }
    const { data, error: err } = await supabase.from('bots').insert({
      user_id: user.id,
      name: form.name,
      greeting: form.greeting,
      fallback: form.fallback,
      color: form.color,
      position: form.position,
    }).select().single()
    if (err) { setError(err.message); setLoading(false) }
    else router.push(`/dashboard/bots/${data.id}`)
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-8">
        <Bot className="text-indigo-400" size={24} />
        <h1 className="text-2xl font-bold text-white">Create New Bot</h1>
      </div>
      {error && <div className="mb-4 p-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm">{error}</div>}
      <form onSubmit={handleCreate} className="space-y-6 bg-slate-900 border border-slate-800 rounded-2xl p-8">
        <div>
          <label className="block text-sm text-slate-400 mb-2">Bot name *</label>
          <input value={form.name} onChange={e => update('name', e.target.value)} required placeholder="e.g. Support Assistant" className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-2">Greeting message</label>
          <input value={form.greeting} onChange={e => update('greeting', e.target.value)} className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-2">Fallback message</label>
          <input value={form.fallback} onChange={e => update('fallback', e.target.value)} className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2">Primary color</label>
            <div className="flex items-center gap-3">
              <input type="color" value={form.color} onChange={e => update('color', e.target.value)} className="w-12 h-12 rounded-lg border border-slate-700 bg-slate-800 cursor-pointer" />
              <input value={form.color} onChange={e => update('color', e.target.value)} className="flex-1 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-2">Widget position</label>
            <select value={form.position} onChange={e => update('position', e.target.value)} className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500">
              <option value="bottom-right">Bottom right</option>
              <option value="bottom-left">Bottom left</option>
            </select>
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg text-white font-semibold transition">
          {loading ? 'Creating...' : 'Create Bot'}
        </button>
      </form>
    </div>
  )
}
