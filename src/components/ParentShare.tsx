"use client";

import { useState } from "react";

/** "Ask a parent to pay": shares a friendly message with the pricing link. Nothing is sent by us. */
export default function ParentShare() {
  const [copied, setCopied] = useState(false);

  const message = () =>
    `Hi! I am preparing for the SAT with SatGuide and I would like to upgrade for unlimited practice and mock tests. Here are the plans: ${window.location.origin}/pricing`;

  async function share() {
    const text = message();
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch { /* user cancelled or clipboard blocked */ }
  }

  return (
    <button onClick={share} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50">
      {copied ? "Message copied. Paste it to your parent" : "Ask a parent to pay"}
    </button>
  );
}
