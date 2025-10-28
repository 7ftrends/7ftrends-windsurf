"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// Minimal analytics shape expected from 'analytics-overview' edge function
// Fallback queries will populate the same keys when possible
interface Analytics {
  users_total?: number;
  users_active_24h?: number;
  competitions_active?: number;
  competitions_total?: number;
  entries_total?: number;
  moderation_pending?: number;
  votes_24h?: number;
}

export default function DashboardPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const countExact = async (table: string, filter?: (q: any) => any): Promise<number | undefined> => {
    try {
      let q = supabase.from(table).select("id", { count: "exact", head: true });
      if (filter) q = filter(q);
      const { count, error } = await q as any;
      if (error) return undefined;
      return typeof count === "number" ? count : undefined;
    } catch {
      return undefined;
    }
  };

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      // Try Edge Function first
      const { data, error } = await supabase.functions.invoke("analytics-overview");
      if (!error && data) {
        setData(data as Analytics);
        setLoading(false);
        return;
      }

      // Fallback counts directly from tables (best-effort)
      const [competitions_total, competitions_active, moderation_pending] = await Promise.all([
        countExact("competitions"),
        countExact("competitions", (q) => q.eq("status", "active")),
        // Prefer moderation_queue view, fallback to reports with status=pending
        (async () => {
          const mq = await countExact("moderation_queue", (q) => q.eq("status", "pending"));
          if (typeof mq === "number") return mq;
          const reports = await countExact("reports", (q) => q.eq("status", "pending"));
          return reports;
        })(),
      ]);

      setData({ competitions_total, competitions_active, moderation_pending });
    } catch (e: any) {
      setError(e.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const Tile = ({ label, value }: { label: string; value: number | string | undefined }) => (
    <div className="rounded border p-4 bg-white">
      <div className="text-sm text-neutral-500">{label}</div>
      <div className="text-2xl font-semibold mt-1">{value ?? "-"}</div>
    </div>
  );

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <button onClick={load} className="px-3 py-1.5 border rounded">Refresh</button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Tile label="Competitions (Active)" value={data?.competitions_active} />
          <Tile label="Competitions (Total)" value={data?.competitions_total} />
          <Tile label="Moderation Pending" value={data?.moderation_pending} />
          <Tile label="Users (Total)" value={data?.users_total} />
          <Tile label="Users Active (24h)" value={data?.users_active_24h} />
          <Tile label="Votes (24h)" value={data?.votes_24h} />
        </div>
      )}
    </div>
  );
}
