"use client";

import { useState, useEffect } from "react";
import { useEditorStore } from "@/store/editorStore";
import { exportSongJson } from "@/lib/exportJson";
import { MeasureRuler } from "@/components/Timeline/MeasureRuler";
import { Timeline } from "@/components/Timeline/Timeline";
import { Controls } from "@/components/Controls";
import { NoteModal } from "@/components/NoteModal";
import { PropertiesPanel } from "@/components/PropertiesPanel";

export default function Home() {
  const { song, play, pause, isPlaying, setCurrentCount } = useEditorStore();
  const [selectedNoteForEdit, setSelectedNoteForEdit] = useState<number | null>(
    null,
  );

  // キーボードショートカット
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // モーダルが開いている時は何もしない
      if (selectedNoteForEdit !== null) return;

      // Input, Textarea, Select にフォーカスがある場合は何もしない
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT"
      ) {
        return;
      }

      // Space: 再生/一時停止
      if (e.code === "Space") {
        e.preventDefault();
        if (isPlaying) {
          pause();
        } else {
          play();
        }
        return;
      }

      // 1-5キー: Countを変更
      const num = Number.parseInt(e.key);
      if (num >= 1 && num <= 5) {
        e.preventDefault();
        setCurrentCount(num);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, play, pause, setCurrentCount, selectedNoteForEdit]);

  const handleNoteClick = (index: number) => {
    setSelectedNoteForEdit(index);
  };

  const handleExport = () => {
    exportSongJson(song);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="h-14 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">OrbitBeat ノーツエディタ</h1>
          <div className="text-sm text-gray-400">
            {song.title} - {song.artist}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded font-medium"
          >
            JSONエクスポート
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Timeline Area */}
        <div className="flex flex-col flex-1">
          {/* Measure Ruler */}
          <MeasureRuler />

          {/* Timeline */}
          <Timeline onNoteClick={handleNoteClick} />

          {/* Controls */}
          <Controls />
        </div>

        {/* Right: Properties Panel */}
        <PropertiesPanel />
      </div>

      {/* Note Edit Modal */}
      <NoteModal
        isOpen={selectedNoteForEdit !== null}
        onClose={() => setSelectedNoteForEdit(null)}
        noteIndex={selectedNoteForEdit ?? 0}
      />
    </div>
  );
}
