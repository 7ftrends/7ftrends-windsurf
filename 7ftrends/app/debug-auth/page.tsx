"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function DebugAuthPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const checkSession = async () => {
    setLoading(true);
    try {
      const { data: sess, error: sessErr } = await supabase.auth.getSession();
      setResult({
        step: "Session Check",
        session: sess.session ? {
          user_id: sess.session.user.id,
          email: sess.session.user.email,
          expires_at: sess.session.expires_at,
        } : null,
        error: sessErr,
      });
    } catch (e: any) {
      setResult({ error: e.message });
    } finally {
      setLoading(false);
    }
  };

  const checkWhoami = async () => {
    setLoading(true);
    try {
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        setResult({ error: "No session found" });
        setLoading(false);
        return;
      }

      console.log("[Debug] Calling admin-whoami with session:", sess.session.user.email);
      console.log("[Debug] Access token:", sess.session.access_token?.substring(0, 20) + "...");
      
      const { data, error } = await supabase.functions.invoke("admin-whoami");
      
      console.log("[Debug] Response:", { data, error });
      
      setResult({
        step: "admin-whoami Call",
        response: data,
        error: error ? {
          name: error.name,
          message: error.message,
          context: error.context,
          stack: error.stack,
        } : null,
        session_user: sess.session.user.email,
        function_url: `https://qfgrufemkceaurbonwrv.supabase.co/functions/v1/admin-whoami`,
      });
    } catch (e: any) {
      console.error("[Debug] Exception:", e);
      setResult({ 
        error: e.message,
        stack: e.stack,
        name: e.name,
      });
    } finally {
      setLoading(false);
    }
  };

  const checkRoleGrants = async () => {
    setLoading(true);
    try {
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        setResult({ error: "No session found" });
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("role_grants")
        .select("*")
        .eq("user_id", sess.session.user.id);

      setResult({
        step: "Direct role_grants Query",
        user_id: sess.session.user.id,
        email: sess.session.user.email,
        grants: data,
        error: error,
      });
    } catch (e: any) {
      setResult({ error: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold">Auth Debug Panel</h1>
      
      <div className="flex gap-2">
        <button
          onClick={checkSession}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        >
          Check Session
        </button>
        <button
          onClick={checkWhoami}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded disabled:opacity-50"
        >
          Test admin-whoami
        </button>
        <button
          onClick={checkRoleGrants}
          disabled={loading}
          className="px-4 py-2 bg-purple-600 text-white rounded disabled:opacity-50"
        >
          Check role_grants
        </button>
      </div>

      {loading && <p>Loading...</p>}

      {result && (
        <div className="border rounded p-4 bg-neutral-50">
          <h2 className="font-semibold mb-2">Result:</h2>
          <pre className="text-xs overflow-auto bg-white p-3 rounded border">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

      <div className="border-t pt-4 mt-4">
        <h2 className="font-semibold mb-2">Instructions:</h2>
        <ol className="list-decimal list-inside space-y-1 text-sm">
          <li>First, sign in at <a href="/login" className="text-blue-600 underline">/login</a></li>
          <li>Come back here and click "Check Session" - should show your user</li>
          <li>Click "Test admin-whoami" - should return your roles</li>
          <li>Click "Check role_grants" - should show your role grants in the database</li>
          <li>If any step fails, check the console and the result above</li>
        </ol>
      </div>
    </div>
  );
}
