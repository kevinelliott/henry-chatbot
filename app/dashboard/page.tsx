export const dynamic = 'force-dynamic'
import { Bot, MessageSquare, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-white mb-8">Overview</h1>
      <div className="grid grid-cols-3 gap-6 mb-8">
        {[
          { label: 'Total Bots', value: '—', icon: <Bot size={20} />, color: 'indigo' },
          { label: 'Total Chats', value: '—', icon: <MessageSquare size={20} />, color: 'purple' },
          { label: 'Avg Messages/Conv', value: '—', icon: <TrendingUp size={20} />, color: 'violet' },
        ].map((stat) => (
          <div key={stat.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-400 text-sm">{stat.label}</span>
              <div className="text-indigo-400">{stat.icon}</div>
            </div>
            <div className="text-3xl font-bold text-white">{stat.value}</div>
          </div>
        ))}
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Quick Start</h2>
        <p className="text-slate-400 text-sm mb-4">Connect your Supabase database to see live stats. Create your first bot to get started.</p>
        <a href="/dashboard/bots/new" className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm text-white font-medium transition">
          <Bot size={16} /> Create your first bot
        </a>
      </div>
    </div>
  )
}
