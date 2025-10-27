"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

function parseCountries(input: string): string[] {
  const tokens = input
    .split(/[,\s]+/g)
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);
  return tokens.length ? tokens : ["ALL"];
}

export default function NewCompetitionPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [rules, setRules] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [countries, setCountries] = useState("IN");
  const [prizeMode, setPrizeMode] = useState(false);
  const [entryLimit, setEntryLimit] = useState(1);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerKey, setBannerKey] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadBanner = async () => {
    if (!bannerFile) return;
    setUploading(true);
    try {
      const res = await fetch("/api/r2/presign", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          folder: "competitions",
          filename: bannerFile.name,
          contentType: bannerFile.type,
          size: bannerFile.size,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "presign_failed");
      const putRes = await fetch(data.uploadUrl, {
        method: "PUT",
        headers: { "content-type": bannerFile.type },
        body: bannerFile,
      });
      if (!putRes.ok) throw new Error("upload_failed");
      setBannerKey(data.key);
    } catch (e: any) {
      setError(e.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      if (bannerFile && !bannerKey) {
        await uploadBanner();
      }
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
      const { error } = await supabase.from("competitions").insert(payload);
      if (error) throw error;
      router.push("/competitions");
    } catch (e: any) {
      setError(e.message || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold mb-4">New Competition</h1>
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
          <label className="block text-sm mb-1">Banner</label>
          <input type="file" accept="image/*" onChange={(e)=>setBannerFile(e.target.files?.[0]||null)} />
          <button type="button" onClick={uploadBanner} disabled={!bannerFile || uploading} className="ml-2 px-2 py-1 border rounded">
            {uploading ? "Uploading..." : "Upload"}
          </button>
          {bannerKey && <p className="text-xs text-green-700 mt-1">Uploaded ✓</p>}
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex gap-2">
          <button type="submit" disabled={saving} className="px-3 py-2 rounded bg-black text-white">{saving ? "Saving..." : "Create"}</button>
          <button type="button" onClick={()=>router.push("/competitions")} className="px-3 py-2 rounded border">Cancel</button>
        </div>
      </form>
    </div>
  );
}
