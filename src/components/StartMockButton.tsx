"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function StartMockButton({ testId, resume }: { testId: string; resume: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [limit, setLimit] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/mock/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ testId }),
    });
    if (res.status === 402) setLimit(true);
    else if (!res.ok) setError("Could not start this test. Please try again.");
    else router.push(`/mock/${(await res.json()).sessionId}`);
    setBusy(false);
  }

  if (limit) {
    return (
      <div className="text-sm">
        <p className="font-semibold">You have used your free mock test.</p>
        <Link href="/pricing" className="mt-1 inline-block rounded-lg bg-brand px-4 py-2 font-semibold text-white">Unlock more mocks</Link>
      </div>
    );
  }
  return (
    <div>
      <button onClick={start} disabled={busy} className="rounded-lg bg-brand px-4 py-2 font-semibold text-white disabled:opacity-60">
        {busy ? "Starting…" : resume ? "Resume test" : "Start test"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
