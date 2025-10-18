"use client";

import { useEditorStore } from "@/store/editorStore";
import { useState, useEffect } from "react";

interface SongInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SongInfoModal = ({ isOpen, onClose }: SongInfoModalProps) => {
  const { song, updateSongInfo } = useEditorStore();
  const [formData, setFormData] = useState({
    title: song.title,
    artist: song.artist,
    filePath: song.filePath,
    bpm: song.bpm.toString(),
    difficultyLevel: song.difficultyLevel.toString(),
  });

  // Escキーで閉じる
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    updateSongInfo({
      title: formData.title,
      artist: formData.artist,
      filePath: formData.filePath,
      bpm: Number.parseFloat(formData.bpm) || 120,
      difficultyLevel: Number.parseInt(formData.difficultyLevel) || 5,
    });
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
        <h2 className="text-xl font-bold mb-4">楽曲情報</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">タイトル</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              アーティスト
            </label>
            <input
              type="text"
              value={formData.artist}
              onChange={(e) =>
                setFormData({ ...formData, artist: e.target.value })
              }
              className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              ファイルパス
            </label>
            <input
              type="text"
              value={formData.filePath}
              onChange={(e) =>
                setFormData({ ...formData, filePath: e.target.value })
              }
              className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
              placeholder="Songs/filename"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">BPM</label>
            <input
              type="number"
              value={formData.bpm}
              onChange={(e) =>
                setFormData({ ...formData, bpm: e.target.value })
              }
              className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
              min="1"
              step="0.1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              難易度レベル (1-10)
            </label>
            <input
              type="number"
              value={formData.difficultyLevel}
              onChange={(e) =>
                setFormData({ ...formData, difficultyLevel: e.target.value })
              }
              className="w-full px-3 py-2 bg-gray-700 rounded border border-gray-600 focus:outline-none focus:border-blue-500"
              min="1"
              max="10"
            />
          </div>
        </div>

        <div className="flex gap-2 mt-6">
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-medium"
          >
            保存
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded font-medium"
          >
            キャンセル
          </button>
        </div>
      </div>
    </div>
  );
};
