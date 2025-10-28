"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// Minimal shape used by the UI irrespective of the backing table/view
type ModerationItem = {
  id: string;
  type: string;
  reason?: string | null;
  status?: string | null;
  created_at?: string | null;
  entry_id?: string | null;
};

export default function ModerationQueuePage() {
  const [items, setItems] = useState<ModerationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      // Try a dedicated moderation_queue view first
      let list: ModerationItem[] = [];
      {
        const { data, error } = await supabase
          .from("moderation_queue")
          .select("id,type,reason,status,created_at,entry_id")
          .order("created_at", { ascending: false })
          .limit(50);
        if (!error && data) {
          list = data as ModerationItem[];
        } else {
          // Fallback to a generic reports table if that exists
          const fb = await supabase
            .from("reports")
            .select("id,subject_type,reason,status,created_at,subject_id")
            .order("created_at", { ascending: false })
            .limit(50);
          if (!fb.error && fb.data) {
            list = (fb.data as any[]).map((r) => ({
              id: r.id,
              type: r.subject_type || "report",
              reason: r.reason || null,
              status: r.status || null,
              created_at: r.created_at || null,
              entry_id: r.subject_id || null,
            }));
          } else {
            // Neither table is available; render an empty state with guidance
            setItems([]);
            setError(
              "Backend tables not found. Create a 'moderation_queue' view or a 'reports' table in Supabase."
            );
            setLoading(false);
            return;
          }
        }
      }
      setItems(list);
    } catch (e: any) {
      setError(e.message || "Failed to load moderation queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (id: string, action: "approve" | "reject") => {
    setActingId(id);
    setError(null);
    try {
      const { error } = await supabase.functions.invoke("moderation-act", {
        body: { id, action },
      });
      if (error) throw error;
      await load();
    } catch (e: any) {
      setError(e.message || "Action failed");
    } finally {
      setActingId(null);
    }
  };

  const pendingCount = useMemo(
    () => items.filter((i) => (i.status || "pending") === "pending").length,
    [items]
  );

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Moderation Queue</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-neutral-600">Pending: {pendingCount}</span>
          <button onClick={load} className="px-3 py-1.5 border rounded">Refresh</button>
        </div>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && (
        <div className="overflow-x-auto border rounded">
          <table className="min-w-full text-sm">
            <thead className="bg-neutral-50">
              <tr>
                <th className="text-left p-2">Type</th>
                <th className="text-left p-2">Reason</th>
                <th className="text-left p-2">Created</th>
                <th className="text-left p-2">Status</th>
                <th className="text-left p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-t">
                  <td className="p-2">{it.type || "-"}</td>
                  <td className="p-2 max-w-[28rem] truncate" title={it.reason || undefined}>{it.reason || "-"}</td>
                  <td className="p-2">{it.created_at ? new Date(it.created_at).toLocaleString() : "-"}</td>
                  <td className="p-2">{it.status || "pending"}</td>
                  <td className="p-2 space-x-2">
                    <button
                      onClick={() => act(it.id, "approve")}
                      disabled={actingId === it.id}
                      className="px-2 py-1 border rounded"
                    >
                      {actingId === it.id ? "Working..." : "Approve"}
                    </button>
                    <button
                      onClick={() => act(it.id, "reject")}
                      disabled={actingId === it.id}
                      className="px-2 py-1 border rounded"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td className="p-4" colSpan={5}>No items in the queue.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
