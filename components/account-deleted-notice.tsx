"use client";

import { useEffect, useState } from "react";

export function AccountDeletedNotice() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("accountDeleted") !== "1") return;
    setVisible(true);
    window.history.replaceState({}, "", window.location.pathname + window.location.hash);
  }, []);
  if (!visible) return null;
  return (
    <div className="fixed inset-x-4 top-24 z-40 mx-auto flex max-w-xl items-start justify-between gap-4 rounded-2xl border border-primary/30 bg-black/95 px-5 py-4 text-sm shadow-2xl backdrop-blur-xl" role="status">
      <p><span className="font-semibold text-primary">Account deleted.</span> Your WatchSeq account and associated data have been removed.</p>
      <button type="button" onClick={() => setVisible(false)} className="text-muted-foreground hover:text-white" aria-label="Dismiss">×</button>
    </div>
  );
}
