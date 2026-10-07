"use client";

import { useEffect } from "react";
import { useEditorStore } from "@/store/editorStore";

const DISPLAY_MS = 3500;

export const Toast = () => {
  const notice = useEditorStore((s) => s.notice);
  const clearNotice = useEditorStore((s) => s.clearNotice);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(clearNotice, DISPLAY_MS);
    return () => clearTimeout(timer);
  }, [notice, clearNotice]);

  if (!notice) return null;

  return (
    <output
      key={notice.id}
      className={`fixed bottom-12 left-1/2 -translate-x-1/2 z-50 rounded-lg border px-4 py-2 text-sm shadow-xl backdrop-blur ${
        notice.kind === "success"
          ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-200"
          : "border-red-500/40 bg-red-950/90 text-red-200"
      }`}
    >
      {notice.text}
    </output>
  );
};
