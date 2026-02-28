export const dynamic = 'force-dynamic'
import { User, CreditCard } from 'lucide-react'

export default function SettingsPage() {
  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-white mb-8">Settings</h1>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <User size={20} className="text-indigo-400" />
          <h2 className="text-lg font-semibold text-white">Profile</h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-slate-400 mb-2">Full name</label>
            <input className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" placeholder="Your name" />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-2">Email</label>
            <input type="email" className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-indigo-500" placeholder="your@email.com" />
          </div>
          <button className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white font-medium transition">Save</button>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <CreditCard size={20} className="text-indigo-400" />
          <h2 className="text-lg font-semibold text-white">Billing</h2>
        </div>
        <div className="flex items-center justify-between p-4 bg-slate-800 rounded-xl mb-4">
          <div>
            <div className="text-white font-medium">Free plan</div>
            <div className="text-slate-400 text-sm">1 bot, 500 conversations/mo</div>
          </div>
          <span className="px-3 py-1 bg-slate-700 rounded-full text-xs text-slate-300">Current plan</span>
        </div>
        <div className="flex gap-3">
          <form action="/api/stripe/checkout" method="POST">
            <input type="hidden" name="plan" value="pro" />
            <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm text-white font-medium transition">Upgrade to Pro — $9/mo</button>
          </form>
          <form action="/api/stripe/portal" method="POST">
            <button type="submit" className="px-4 py-2 border border-slate-700 hover:border-indigo-600 rounded-lg text-sm text-slate-300 transition">Manage billing</button>
          </form>
        </div>
      </div>
    </div>
  )
}
