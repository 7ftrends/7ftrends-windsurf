"use client";

import { useState } from "react";

export default function TestDirectPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testDirect = async () => {
    setLoading(true);
    try {
      // Get the session token from localStorage
      const session = localStorage.getItem('sb-qfgrufemkceaurbonwrv-auth-token');
      console.log("Session from localStorage:", session);
      
      if (!session) {
        setResult({ error: "No session in localStorage. Please sign in first." });
        setLoading(false);
        return;
      }

      const sessionData = JSON.parse(session);
      const accessToken = sessionData?.access_token;

      if (!accessToken) {
        setResult({ error: "No access token found" });
        setLoading(false);
        return;
      }

      console.log("Access token:", accessToken.substring(0, 20) + "...");

      // Call the function directly with fetch
      const url = "https://qfgrufemkceaurbonwrv.supabase.co/functions/v1/admin-whoami";
      console.log("Calling:", url);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      console.log("Response status:", response.status);
      console.log("Response headers:", Object.fromEntries(response.headers.entries()));

      const text = await response.text();
      console.log("Response text:", text);

      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      setResult({
        status: response.status,
        ok: response.ok,
        data: data,
        headers: Object.fromEntries(response.headers.entries()),
      });

    } catch (e: any) {
      console.error("Error:", e);
      setResult({ 
        error: e.message,
        stack: e.stack,
        name: e.name,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold">Direct Function Test</h1>
      
      <div className="space-y-2">
        <p className="text-sm text-neutral-600">
          This page tests the admin-whoami function by calling it directly with fetch.
        </p>
        <p className="text-sm text-neutral-600">
          Make sure you're signed in first at <a href="/login" className="text-blue-600 underline">/login</a>
        </p>
      </div>

      <button
        onClick={testDirect}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
      >
        {loading ? "Testing..." : "Test Direct Fetch"}
      </button>

      {result && (
        <div className="border rounded p-4 bg-neutral-50">
          <h2 className="font-semibold mb-2">Result:</h2>
          <pre className="text-xs overflow-auto bg-white p-3 rounded border max-h-96">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

      <div className="border-t pt-4 mt-4 text-sm text-neutral-600">
        <p><strong>Expected success response:</strong></p>
        <pre className="bg-neutral-100 p-2 rounded mt-1">
{`{
  "status": 200,
  "ok": true,
  "data": {
    "user_id": "...",
    "roles": [
      {
        "role": "super_admin",
        "region_code": "ALL"
      }
    ]
  }
}`}
        </pre>
      </div>
    </div>
  );
}
