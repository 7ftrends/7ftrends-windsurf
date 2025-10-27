"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Competition = {
  id: string;
  title: string;
  status: "draft"|"scheduled"|"active"|"voting"|"ended"|"cancelled";
  starts_at: string | null;
  ends_at: string | null;
  country_codes: string[];
  created_at: string;
};

export default function CompetitionsPage() {
  const [rows, setRows] = useState<Competition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("competitions")
      .select("id,title,status,starts_at,ends_at,country_codes,created_at")
      .order("created_at", { ascending: false });
    if (error) setError(error.message); else setRows(data as Competition[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const changeStatus = async (id: string, status: Competition["status"]) => {
    await supabase.functions.invoke("competitions-status", { body: { id, status } });
    await load();
  };

  const closeCompetition = async (id: string) => {
    await supabase.functions.invoke("competitions-close", { body: { id } });
    await load();
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Competitions</h1>
        <Link href="/competitions/new" className="px-3 py-2 rounded bg-black text-white">New Competition</Link>
      </div>
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && (
        <div className="overflow-x-auto border rounded">
          <table className="min-w-full text-sm">
            <thead className="bg-neutral-50">
              <tr>
                <th className="text-left p-2">Title</th>
                <th className="text-left p-2">Status</th>
                <th className="text-left p-2">Start</th>
                <th className="text-left p-2">End</th>
                <th className="text-left p-2">Countries</th>
                <th className="text-left p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t">
                  <td className="p-2">
                    <Link href={`/competitions/${r.id}`} className="text-blue-600 hover:underline">{r.title}</Link>
                  </td>
                  <td className="p-2">
                    <select
                      className="border rounded px-2 py-1"
                      value={r.status}
                      onChange={(e)=>changeStatus(r.id, e.target.value as any)}
                    >
                      {(["draft","scheduled","active","voting","ended","cancelled"] as const).map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2">{r.starts_at ? new Date(r.starts_at).toLocaleString() : "-"}</td>
                  <td className="p-2">{r.ends_at ? new Date(r.ends_at).toLocaleString() : "-"}</td>
                  <td className="p-2">{r.country_codes?.join(", ")}</td>
                  <td className="p-2 space-x-2">
                    <button onClick={()=>closeCompetition(r.id)} className="px-2 py-1 border rounded">Close</button>
                    <Link href={`/competitions/${r.id}`} className="px-2 py-1 border rounded">Open</Link>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td className="p-4" colSpan={6}>No competitions yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
