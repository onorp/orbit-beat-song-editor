"use client";

import { LANE_COLORS, COUNT_COLORS } from "@/constants/lanes";
import { useEditorStore } from "@/store/editorStore";
import { useEffect } from "react";

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  noteIndex: number;
}

export const NoteModal = ({ isOpen, onClose, noteIndex }: NoteModalProps) => {
  const { song, updateNote, deleteNote } = useEditorStore();

  const note = song.notes[noteIndex];

  const handleLaneChange = (lane: number) => {
    updateNote(noteIndex, lane, note.count);
  };

  const handleCountChange = (count: number) => {
    updateNote(noteIndex, note.lane, count);
  };

  // Escキーで閉じる、1-5キーでCount変更
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      // 1-5キーでCount変更
      const num = Number.parseInt(e.key);
      if (num >= 1 && num <= 5) {
        handleCountChange(num);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, noteIndex, note?.lane]);

  // 条件チェックはHooksの後に行う
  if (!isOpen || noteIndex === null || !note) return null;

  const handleDelete = () => {
    deleteNote(noteIndex);
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-lg p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-4">ノーツ編集</h2>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-400 mb-1">
              時間: {note.time.toFixed(3)}秒
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              レーン (0-7)
            </label>
            <div className="grid grid-cols-8 gap-1">
              {Array.from({ length: 8 }).map((_, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => handleLaneChange(i)}
                  className={`h-12 rounded border-2 ${
                    note.lane === i
                      ? "border-white"
                      : "border-gray-600 opacity-50"
                  }`}
                  style={{ backgroundColor: LANE_COLORS[i] }}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              カウント (1-5)
            </label>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 5 }).map((_, i) => {
                const count = i + 1;
                return (
                  <button
                    type="button"
                    key={count}
                    onClick={() => handleCountChange(count)}
                    className={`h-12 rounded border-2 ${
                      note.count === count
                        ? "border-white"
                        : "border-gray-600 opacity-50"
                    }`}
                    style={{ backgroundColor: COUNT_COLORS[i] }}
                  >
                    {count}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button
            type="button"
            onClick={handleDelete}
            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 rounded font-medium"
          >
            削除
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded font-medium"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
};
