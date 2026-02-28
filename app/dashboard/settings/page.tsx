"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { User, CreditCard, Key } from "lucide-react";

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
    setProfile(data || { id: user.id, email: user.email, full_name: "", plan: "free" });
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await supabase.from("profiles").upsert({ id: profile.id, full_name: profile.full_name, email: profile.email });
    setSaving(false);
  }

  async function handlePortal() {
    setPortalLoading(true);
    const res = await fetch("/api/stripe/portal", { method: "POST" });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    setPortalLoading(false);
  }

  async function handleUpgrade(plan: string) {
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
  }

  const planLabels: Record<string, { label: string; color: string }> = {
    free: { label: "Free", color: "bg-gray-100 text-gray-700" },
    pro: { label: "Pro", color: "bg-indigo-100 text-indigo-700" },
    growth: { label: "Growth", color: "bg-violet-100 text-violet-700" },
  };

  const currentPlan = profile?.plan || "free";
  const planInfo = planLabels[currentPlan] || planLabels.free;

  return (
    <div className="p-8 max-w-2xl space-y-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Manage your account and billing</p>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
            <User className="w-4 h-4 text-indigo-600" />
          </div>
          <h2 className="font-semibold text-gray-900">Profile</h2>
        </div>
        {profile && (
          <form onSubmit={saveProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
              <input
                value={profile.full_name || ""}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                value={profile.email || ""}
                disabled
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 text-sm cursor-not-allowed"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors text-sm"
            >
              {saving ? "Saving..." : "Save profile"}
            </button>
          </form>
        )}
      </div>

      {/* API Key */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
            <Key className="w-4 h-4 text-indigo-600" />
          </div>
          <h2 className="font-semibold text-gray-900">API Key</h2>
        </div>
        <p className="text-sm text-gray-500 mb-3">Use this key to authenticate API requests.</p>
        <div className="bg-gray-50 rounded-lg p-3 font-mono text-sm text-gray-700 break-all">
          {profile?.api_key || "Loading..."}
        </div>
      </div>

      {/* Billing */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
            <CreditCard className="w-4 h-4 text-indigo-600" />
          </div>
          <h2 className="font-semibold text-gray-900">Billing</h2>
        </div>
        <div className="flex items-center gap-3 mb-5">
          <span className={`text-sm px-3 py-1 rounded-full font-medium ${planInfo.color}`}>
            {planInfo.label} plan
          </span>
        </div>
        {currentPlan === "free" && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button
              onClick={() => handleUpgrade("pro")}
              className="flex flex-col items-start p-4 border border-indigo-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-colors text-left"
            >
              <span className="font-semibold text-gray-900 text-sm">Pro — $9/mo</span>
              <span className="text-xs text-gray-500 mt-1">3 bots, 2k messages</span>
            </button>
            <button
              onClick={() => handleUpgrade("growth")}
              className="flex flex-col items-start p-4 border border-violet-200 rounded-xl hover:border-violet-400 hover:bg-violet-50 transition-colors text-left"
            >
              <span className="font-semibold text-gray-900 text-sm">Growth — $29/mo</span>
              <span className="text-xs text-gray-500 mt-1">Unlimited bots &amp; messages</span>
            </button>
          </div>
        )}
        {currentPlan !== "free" && (
          <button
            onClick={handlePortal}
            disabled={portalLoading}
            className="border border-gray-300 text-gray-700 px-5 py-2.5 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors text-sm"
          >
            {portalLoading ? "Loading..." : "Manage subscription"}
          </button>
        )}
      </div>
    </div>
  );
}
