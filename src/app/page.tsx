"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { PropertiesPanel } from "@/components/PropertiesPanel";
import { StatusBar } from "@/components/StatusBar";
import { Timeline } from "@/components/Timeline/Timeline";
import { Toast } from "@/components/Toast";
import { Toolbar } from "@/components/Toolbar";
import { BEATS_PER_MEASURE, MAX_COUNT } from "@/constants/lanes";
import { useAudioSync } from "@/hooks/useAudioSync";
import { loadDroppedFile } from "@/lib/fileLoaders";
import { useEditorStore } from "@/store/editorStore";

const NON_TEXT_INPUT_TYPES = new Set([
  "range",
  "checkbox",
  "radio",
  "button",
  "submit",
  "reset",
  "file",
  "color",
]);

const isTypingTarget = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  if (el instanceof HTMLInputElement) return !NON_TEXT_INPUT_TYPES.has(el.type);
  return (
    el?.tagName === "TEXTAREA" ||
    el?.tagName === "SELECT" ||
    el?.isContentEditable
  );
};

export default function Home() {
  const [isDragOver, setIsDragOver] = useState(false);

  useAudioSync();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      const s = useEditorStore.getState();

      if (e.code === "Space") {
        e.preventDefault();
        if (e.repeat) return;
        // フォーカス中のボタン等が keyup でクリックされ、二重に切り替わるのを防ぐ
        if (e.target instanceof HTMLElement && e.target !== document.body) {
          e.target.blur();
        }
        s.togglePlay();
        return;
      }

      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const step = (60 / s.song.bpm) * (e.shiftKey ? BEATS_PER_MEASURE : 1);
        const base = Math.round(s.currentTime / step) * step;
        s.seek(base + (e.key === "ArrowRight" ? step : -step));
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        if (s.selectedNoteIndex !== null) {
          e.preventDefault();
          s.deleteNote(s.selectedNoteIndex);
        }
        return;
      }

      if (e.key === "Escape") {
        s.setSelectedNoteIndex(null);
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "+" || e.key === "=") {
        s.stepZoom(1);
        return;
      }
      if (e.key === "-") {
        s.stepZoom(-1);
        return;
      }

      const num = Number.parseInt(e.key, 10);
      if (num >= 1 && num <= MAX_COUNT) {
        e.preventDefault();
        // ノーツ選択中はそのノーツを、未選択なら次に置くノーツを変更
        const selected =
          s.selectedNoteIndex !== null
            ? s.song.notes[s.selectedNoteIndex]
            : null;
        if (selected && s.selectedNoteIndex !== null) {
          s.updateNote(s.selectedNoteIndex, selected.lane, num);
        } else {
          s.setCurrentCount(num);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: 画面全体をファイルのドロップ先にする
    <div
      className="relative flex flex-col h-screen bg-zinc-950 text-zinc-100"
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDragOver(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) loadDroppedFile(file);
      }}
    >
      <Header />
      <Toolbar />

      <div className="flex flex-1 min-h-0">
        <Timeline />
        <PropertiesPanel />
      </div>

      <StatusBar />
      <Toast />

      {isDragOver && (
        <div className="pointer-events-none absolute inset-2 z-40 grid place-items-center rounded-xl border-2 border-dashed border-cyan-400 bg-cyan-500/10">
          <div className="rounded-lg bg-zinc-900 px-5 py-3 text-sm">
            音楽ファイル または 譜面JSON をドロップして読み込み
          </div>
        </div>
      )}
    </div>
  );
}
