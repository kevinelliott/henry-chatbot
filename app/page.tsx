import Link from 'next/link'
import { Bot, Zap, Globe, MessageSquare, Check } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 text-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <Bot className="text-indigo-400" size={28} />
          <span className="text-xl font-bold">Henry Chatbot</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login" className="px-4 py-2 text-sm text-indigo-300 hover:text-white transition">Sign in</Link>
          <Link href="/signup" className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-500 rounded-lg transition">Get started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-8 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-900/50 border border-indigo-700 rounded-full text-sm text-indigo-300 mb-8">
          <Zap size={14} /> AI-powered support that works 24/7
        </div>
        <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-transparent leading-tight">
          Your AI support agent,<br/>trained on your docs.
        </h1>
        <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
          Deploy a custom AI chatbot on your website in minutes. Train it on your FAQs, docs, and knowledge base. 
          Better than Tidio. Half the price of Intercom Fin.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/signup" className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-lg transition shadow-lg shadow-indigo-900/50">
            Start free — no card needed
          </Link>
          <Link href="#pricing" className="px-8 py-4 border border-indigo-700 hover:border-indigo-500 rounded-xl font-semibold text-lg transition">
            See pricing
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-8 py-16 grid grid-cols-3 gap-8">
        {[
          { icon: <Bot size={24} />, title: 'Train on your content', desc: 'Add Q&A pairs, docs, and FAQs. Your bot learns your business.' },
          { icon: <Globe size={24} />, title: 'One line embed', desc: 'Copy a <script> tag. Works on any website, no framework required.' },
          { icon: <MessageSquare size={24} />, title: 'GPT-4o powered', desc: 'Uses OpenAI GPT-4o-mini for fast, accurate, cost-effective responses.' },
        ].map((f, i) => (
          <div key={i} className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl">
            <div className="text-indigo-400 mb-3">{f.icon}</div>
            <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
            <p className="text-slate-400 text-sm">{f.desc}</p>
          </div>
        ))}
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-5xl mx-auto px-8 py-16">
        <h2 className="text-4xl font-bold text-center mb-4">Simple pricing</h2>
        <p className="text-center text-slate-400 mb-12">No per-resolution fees. No surprises.</p>
        <div className="grid grid-cols-3 gap-6">
          {[
            { name: 'Free', price: '$0', period: 'forever', bots: '1 bot', features: ['1 chatbot', '500 conversations/mo', 'Basic training', 'Embed widget'], cta: 'Get started', href: '/signup', highlight: false },
            { name: 'Pro', price: '$9', period: '/mo', bots: '3 bots', features: ['3 chatbots', '5,000 conversations/mo', 'GPT-4o-mini', 'Custom colors', 'Priority support'], cta: 'Start Pro', href: '/signup', highlight: true },
            { name: 'Growth', price: '$29', period: '/mo', bots: 'Unlimited', features: ['Unlimited chatbots', 'Unlimited conversations', 'GPT-4o', 'Custom domains', 'API access', 'MCP integration'], cta: 'Start Growth', href: '/signup', highlight: false },
          ].map((plan) => (
            <div key={plan.name} className={`p-8 rounded-2xl border ${plan.highlight ? 'bg-indigo-900/50 border-indigo-600 ring-2 ring-indigo-500' : 'bg-slate-900/50 border-slate-800'}`}>
              <div className="text-sm text-indigo-400 font-semibold mb-2">{plan.name}</div>
              <div className="flex items-end gap-1 mb-1">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-slate-400 pb-1">{plan.period}</span>
              </div>
              <div className="text-slate-400 text-sm mb-6">{plan.bots}</div>
              <ul className="space-y-3 mb-8">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <Check size={16} className="text-indigo-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href={plan.href} className={`block text-center py-3 rounded-xl font-semibold transition ${plan.highlight ? 'bg-indigo-600 hover:bg-indigo-500' : 'border border-slate-700 hover:border-indigo-600'}`}>
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <footer className="text-center py-12 text-slate-500 text-sm">
        © 2026 Henry Chatbot. Built with GPT-4o-mini.
      </footer>
    </div>
  )
}
