"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function BroadcastsPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [regions, setRegions] = useState("");
  const [roles, setRoles] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    setSuccess(false);

    try {
      const regionsArray = regions ? regions.split(",").map((r) => r.trim()) : null;
      const rolesArray = roles ? roles.split(",").map((r) => r.trim()) : null;

      const { data, error } = await supabase.functions.invoke("broadcast-send", {
        body: {
          title,
          body,
          link: link || null,
          regions: regionsArray,
          roles: rolesArray,
        },
      });

      if (error) throw error;

      setSuccess(true);
      setTitle("");
      setBody("");
      setLink("");
      setRegions("");
      setRoles("");
    } catch (e: any) {
      setError(e.message || "Failed to send broadcast");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
        <h2 className="text-xl font-semibold mb-6">Send Broadcast Notification</h2>

        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-neutral-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Notification title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Message *
            </label>
            <textarea
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              className="w-full border border-neutral-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Notification message"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Link (optional)
            </label>
            <input
              type="text"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full border border-neutral-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="/competitions/123"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Target Regions (comma-separated)
              </label>
              <input
                type="text"
                value={regions}
                onChange={(e) => setRegions(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="IN, US, ALL"
              />
              <p className="text-xs text-neutral-500 mt-1">Leave empty for all regions</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Target Roles (comma-separated)
              </label>
              <input
                type="text"
                value={roles}
                onChange={(e) => setRoles(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="admin, moderator"
              />
              <p className="text-xs text-neutral-500 mt-1">Leave empty for all users</p>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-700">✅ Broadcast sent successfully!</p>
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="w-full bg-blue-600 text-white rounded-lg px-6 py-3 font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {sending ? "Sending..." : "Send Broadcast"}
          </button>
        </form>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">📢 Broadcast Tips</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Keep messages concise and actionable</li>
          <li>• Use links to direct users to specific pages</li>
          <li>• Target specific regions/roles when appropriate</li>
          <li>• Test with a small audience first</li>
        </ul>
      </div>
    </div>
  );
}
