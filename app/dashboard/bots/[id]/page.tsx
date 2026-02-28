"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Bot, Copy, Plus, Trash2, Check, Settings, BookOpen, MessageSquare, Code } from "lucide-react";

type Tab = "settings" | "training" | "conversations" | "embed";

export default function BotDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("settings");
  const [bot, setBot] = useState<any>(null);
  const [training, setTraining] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [newQ, setNewQ] = useState("");
  const [newA, setNewA] = useState("");
  const supabase = createClient();

  useEffect(() => {
    loadBot();
  }, [id]);

  async function loadBot() {
    const [{ data: botData }, { data: trainingData }, { data: convData }] = await Promise.all([
      supabase.from("bots").select("*").eq("id", id).single(),
      supabase.from("training_items").select("*").eq("bot_id", id).order("created_at"),
      supabase.from("conversations").select("*").eq("bot_id", id).order("last_message_at", { ascending: false }).limit(20),
    ]);
    if (!botData) { router.push("/dashboard/bots"); return; }
    setBot(botData);
    setTraining(trainingData || []);
    setConversations(convData || []);
    setLoading(false);
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await supabase.from("bots").update({
      name: bot.name,
      greeting: bot.greeting,
      fallback: bot.fallback,
      color: bot.color,
      position: bot.position,
      allowed_domains: bot.allowed_domains,
      is_active: bot.is_active,
    }).eq("id", id);
    setSaving(false);
  }

  async function addTraining(e: React.FormEvent) {
    e.preventDefault();
    if (!newQ || !newA) return;
    const { data } = await supabase
      .from("training_items")
      .insert({ bot_id: id, question: newQ, answer: newA })
      .select()
      .single();
    if (data) setTraining([...training, data]);
    setNewQ("");
    setNewA("");
  }

  async function deleteTraining(itemId: string) {
    await supabase.from("training_items").delete().eq("id", itemId);
    setTraining(training.filter((t) => t.id !== itemId));
  }

  function copyEmbed() {
    const snippet = `<script src="${window.location.origin}/api/embed/${bot.bot_key}.js" async></script>`;
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-64">
        <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const embedSnippet = `<script src="/api/embed/${bot?.bot_key}.js" async></script>`;

  const tabItems = [
    { key: "settings", label: "Settings", icon: Settings },
    { key: "training", label: "Training", icon: BookOpen },
    { key: "conversations", label: "Conversations", icon: MessageSquare },
    { key: "embed", label: "Embed", icon: Code },
  ];

  return (
    <div className="p-8">
      <Link href="/dashboard/bots" className="flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to bots
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: bot.color + "20" }}>
          <Bot className="w-5 h-5" style={{ color: bot.color }} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{bot.name}</h1>
          <p className="text-gray-400 text-sm">Key: {bot.bot_key?.slice(0, 20)}...</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {tabItems.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as Tab)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
              tab === t.key ? "border-indigo-600 text-indigo-700" : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Settings Tab */}
      {tab === "settings" && (
        <form onSubmit={saveSettings} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 max-w-xl space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Bot name</label>
            <input
              value={bot.name}
              onChange={(e) => setBot({ ...bot, name: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Greeting message</label>
            <textarea
              value={bot.greeting}
              onChange={(e) => setBot({ ...bot, greeting: e.target.value })}
              rows={2}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Fallback message</label>
            <textarea
              value={bot.fallback}
              onChange={(e) => setBot({ ...bot, fallback: e.target.value })}
              rows={2}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Widget color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={bot.color}
                onChange={(e) => setBot({ ...bot, color: e.target.value })}
                className="w-10 h-10 rounded cursor-pointer border border-gray-200"
              />
              <input
                value={bot.color}
                onChange={(e) => setBot({ ...bot, color: e.target.value })}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Position</label>
            <select
              value={bot.position}
              onChange={(e) => setBot({ ...bot, position: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            >
              <option value="bottom-right">Bottom right</option>
              <option value="bottom-left">Bottom left</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Allowed domains (comma-separated)</label>
            <input
              value={bot.allowed_domains || ""}
              onChange={(e) => setBot({ ...bot, allowed_domains: e.target.value })}
              placeholder="example.com, app.example.com"
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_active"
              checked={bot.is_active}
              onChange={(e) => setBot({ ...bot, is_active: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded border-gray-300"
            />
            <label htmlFor="is_active" className="text-sm font-medium text-gray-700">Bot is active</label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors text-sm"
          >
            {saving ? "Saving..." : "Save settings"}
          </button>
        </form>
      )}

      {/* Training Tab */}
      {tab === "training" && (
        <div className="space-y-4 max-w-2xl">
          <form onSubmit={addTraining} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
            <h2 className="font-semibold text-gray-900">Add knowledge item</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Question</label>
              <input
                value={newQ}
                onChange={(e) => setNewQ(e.target.value)}
                placeholder="What is your return policy?"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Answer</label>
              <textarea
                value={newA}
                onChange={(e) => setNewA(e.target.value)}
                placeholder="We offer a 30-day money-back guarantee..."
                rows={3}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={!newQ || !newA}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add item
            </button>
          </form>

          {training.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
              <div className="px-6 py-3">
                <p className="text-sm font-medium text-gray-500">{training.length} knowledge items</p>
              </div>
              {training.map((item) => (
                <div key={item.id} className="px-6 py-4 flex gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 mb-1">Q: {item.question}</p>
                    <p className="text-sm text-gray-500">A: {item.answer}</p>
                  </div>
                  <button
                    onClick={() => deleteTraining(item.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {training.length === 0 && (
            <div className="bg-gray-50 rounded-2xl p-8 text-center border border-gray-100">
              <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No training items yet. Add Q&amp;A pairs above.</p>
            </div>
          )}
        </div>
      )}

      {/* Conversations Tab */}
      {tab === "conversations" && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm max-w-2xl">
          {conversations.length === 0 ? (
            <div className="p-12 text-center">
              <MessageSquare className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No conversations yet. Embed this bot and start chatting.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {conversations.map((conv) => (
                <div key={conv.id} className="px-6 py-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{conv.visitor_email || "Anonymous visitor"}</p>
                    <p className="text-xs text-gray-400">Session: {conv.session_id?.slice(0, 12)}...</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">{conv.message_count} messages</p>
                    <p className="text-xs text-gray-400">{new Date(conv.last_message_at).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Embed Tab */}
      {tab === "embed" && (
        <div className="max-w-2xl space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="font-semibold text-gray-900 mb-2">Embed on your website</h2>
            <p className="text-sm text-gray-500 mb-4">
              Add this script tag to your website&apos;s HTML, just before the closing &lt;/body&gt; tag.
            </p>
            <div className="relative">
              <pre className="bg-gray-900 text-green-400 rounded-xl p-4 text-sm overflow-x-auto font-mono whitespace-pre-wrap break-all">
                {embedSnippet}
              </pre>
              <button
                onClick={copyEmbed}
                className="absolute top-3 right-3 flex items-center gap-1.5 bg-gray-700 hover:bg-gray-600 text-white text-xs px-3 py-1.5 rounded-lg transition-colors"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
          <div className="bg-indigo-50 rounded-2xl p-6">
            <h3 className="font-medium text-indigo-900 mb-3">How it works</h3>
            <ol className="space-y-2 text-sm text-indigo-800">
              <li>1. Add the script tag to your website</li>
              <li>2. The chat widget automatically appears in the {bot.position} corner</li>
              <li>3. Visitors click the chat bubble to start a conversation</li>
              <li>4. Your bot responds using the training data you&apos;ve provided</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
