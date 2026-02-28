export const dynamic = "force-dynamic";

import { createServerSupabaseClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import { MessageSquare } from "lucide-react";

export default async function ConversationsPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: conversations } = await supabase
    .from("conversations")
    .select("*, bots!inner(name, color, user_id)")
    .eq("bots.user_id", user.id)
    .order("last_message_at", { ascending: false })
    .limit(50);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Conversations</h1>
        <p className="text-gray-500 mt-1">All conversations across your bots</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        {(!conversations || conversations.length === 0) ? (
          <div className="p-16 text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-gray-900 font-medium mb-2">No conversations yet</p>
            <p className="text-gray-500 text-sm">Embed a bot on your site to start collecting conversations</p>
          </div>
        ) : (
          <>
            <div className="px-6 py-4 border-b border-gray-100">
              <div className="grid grid-cols-5 gap-4 text-xs font-medium text-gray-500 uppercase tracking-wide">
                <span className="col-span-2">Visitor</span>
                <span>Bot</span>
                <span>Messages</span>
                <span>Date</span>
              </div>
            </div>
            <div className="divide-y divide-gray-50">
              {conversations.map((conv) => (
                <div key={conv.id} className="px-6 py-4 grid grid-cols-5 gap-4 items-center hover:bg-gray-50 transition-colors">
                  <div className="col-span-2">
                    <p className="text-sm font-medium text-gray-900">
                      {conv.visitor_email || "Anonymous visitor"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {conv.session_id?.slice(0, 16)}...
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: (conv.bots as any)?.color || "#6366f1" }}
                    />
                    <span className="text-sm text-gray-700">{(conv.bots as any)?.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
                    {conv.message_count}
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(conv.last_message_at || conv.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
