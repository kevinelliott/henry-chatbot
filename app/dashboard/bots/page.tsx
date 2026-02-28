export const dynamic = 'force-dynamic'
import Link from 'next/link'
import { Plus, Bot, MessageSquare, Circle } from 'lucide-react'

export default function BotsPage() {
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">Your Bots</h1>
        <Link href="/dashboard/bots/new" className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm text-white font-medium transition">
          <Plus size={16} /> New Bot
        </Link>
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
        <Bot size={48} className="text-slate-700 mx-auto mb-4" />
        <p className="text-slate-400 mb-6">No bots yet. Create your first AI chatbot.</p>
        <Link href="/dashboard/bots/new" className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white font-medium transition">
          <Plus size={16} /> Create Bot
        </Link>
      </div>
    </div>
  )
}
