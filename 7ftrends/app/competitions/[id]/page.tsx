"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

function parseCountries(input: string): string[] {
  const tokens = input
    .split(/[,\s]+/g)
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);
  return tokens.length ? tokens : ["ALL"];
}

export default function EditCompetitionPage() {
  const router = useRouter();
  const params = useParams();
  const compId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [rules, setRules] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [countries, setCountries] = useState("");
  const [prizeMode, setPrizeMode] = useState(false);
  const [entryLimit, setEntryLimit] = useState(1);
  const [status, setStatus] = useState<"draft"|"scheduled"|"active"|"voting"|"ended"|"cancelled">("draft");
  const [bannerKey, setBannerKey] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("competitions")
      .select("id,title,description,rules,status,starts_at,ends_at,country_codes,prize_mode,entry_limit,banner_key")
      .eq("id", compId)
      .maybeSingle();
    if (error) setError(error.message);
    if (data) {
      setTitle(data.title || "");
      setDescription(data.description || "");
      setRules(data.rules || "");
      setStatus(data.status);
      setStartsAt(data.starts_at ? new Date(data.starts_at).toISOString().slice(0,16) : "");
      setEndsAt(data.ends_at ? new Date(data.ends_at).toISOString().slice(0,16) : "");
      setCountries((data.country_codes || []).join(", "));
      setPrizeMode(!!data.prize_mode);
      setEntryLimit(data.entry_limit || 1);
      setBannerKey(data.banner_key || null);
    }
    setLoading(false);
  };

  useEffect(() => { if (compId) load(); }, [compId]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const payload: any = {
      title,
      description,
      rules,
      starts_at: startsAt ? new Date(startsAt).toISOString() : null,
      ends_at: endsAt ? new Date(endsAt).toISOString() : null,
      country_codes: parseCountries(countries),
      prize_mode: prizeMode,
      entry_limit: entryLimit || 1,
      banner_key: bannerKey,
    };
    const { error } = await supabase.from("competitions").update(payload).eq("id", compId);
    if (error) { setError(error.message); return; }
    router.push("/competitions");
  };

  const changeStatus = async (s: typeof status) => {
    await supabase.functions.invoke("competitions-status", { body: { id: compId, status: s } });
    setStatus(s);
  };

  const closeCompetition = async () => {
    await supabase.functions.invoke("competitions-close", { body: { id: compId } });
    setStatus("ended");
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">Edit Competition</h1>
        <div className="space-x-2">
          <select className="border rounded px-2 py-1" value={status} onChange={(e)=>changeStatus(e.target.value as any)}>
            {(["draft","scheduled","active","voting","ended","cancelled"] as const).map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button onClick={closeCompetition} className="px-2 py-1 border rounded">Close</button>
        </div>
      </div>

      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
      <form onSubmit={save} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Title</label>
          <input className="w-full border rounded px-3 py-2" value={title} onChange={(e)=>setTitle(e.target.value)} required/>
        </div>
        <div>
          <label className="block text-sm mb-1">Description</label>
          <textarea className="w-full border rounded px-3 py-2" value={description} onChange={(e)=>setDescription(e.target.value)} rows={3}/>
        </div>
        <div>
          <label className="block text-sm mb-1">Rules</label>
          <textarea className="w-full border rounded px-3 py-2" value={rules} onChange={(e)=>setRules(e.target.value)} rows={4}/>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Starts At</label>
            <input type="datetime-local" className="w-full border rounded px-3 py-2" value={startsAt} onChange={(e)=>setStartsAt(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm mb-1">Ends At</label>
            <input type="datetime-local" className="w-full border rounded px-3 py-2" value={endsAt} onChange={(e)=>setEndsAt(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm mb-1">Country Codes (comma/space separated, or ALL)</label>
            <input className="w-full border rounded px-3 py-2" value={countries} onChange={(e)=>setCountries(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm mb-1">Entry Limit</label>
            <input type="number" min={1} className="w-full border rounded px-3 py-2" value={entryLimit} onChange={(e)=>setEntryLimit(parseInt(e.target.value||"1",10))} />
          </div>
          <div className="flex items-center space-x-2">
            <input id="prize" type="checkbox" checked={prizeMode} onChange={(e)=>setPrizeMode(e.target.checked)} />
            <label htmlFor="prize" className="text-sm">Prize mode</label>
          </div>
        </div>
        <div>
          <label className="block text-sm mb-1">Banner Key</label>
          <input className="w-full border rounded px-3 py-2" value={bannerKey || ""} onChange={(e)=>setBannerKey(e.target.value)} placeholder="r2/key.jpg" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="px-3 py-2 rounded bg-black text-white">Save</button>
          <button type="button" onClick={()=>router.push("/competitions")} className="px-3 py-2 rounded border">Back</button>
        </div>
      </form>
    </div>
  );
}
