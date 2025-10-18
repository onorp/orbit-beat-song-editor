"use client";

import { useState, useRef, useEffect } from "react";
import { useEditorStore } from "@/store/editorStore";
import {
  LANE_END_POSITIONS,
  NOTE_TRAVEL_TIME,
  COUNT_COLORS,
} from "@/constants/lanes";
import { calculateNotePosition } from "@/lib/noteUtils";

type TabType = "songInfo" | "preview";

export const PropertiesPanel = () => {
  const [activeTab, setActiveTab] = useState<TabType>("songInfo");
  const { song, updateSongInfo, currentTime } = useEditorStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [formData, setFormData] = useState({
    title: song.title,
    artist: song.artist,
    filePath: song.filePath,
    bpm: song.bpm.toString(),
    difficultyLevel: song.difficultyLevel.toString(),
  });

  // song情報が変わったらformDataを更新
  useEffect(() => {
    setFormData({
      title: song.title,
      artist: song.artist,
      filePath: song.filePath,
      bpm: song.bpm.toString(),
      difficultyLevel: song.difficultyLevel.toString(),
    });
  }, [song.title, song.artist, song.filePath, song.bpm, song.difficultyLevel]);

  const handleSave = () => {
    updateSongInfo({
      title: formData.title,
      artist: formData.artist,
      filePath: formData.filePath,
      bpm: Number.parseFloat(formData.bpm) || 120,
      difficultyLevel: Number.parseInt(formData.difficultyLevel) || 5,
    });
  };

  // プレビュー描画
  useEffect(() => {
    if (activeTab !== "preview") return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const scale = 50;

    // 判定エリア（中心の円）
    ctx.strokeStyle = "#FFFFFF40";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 20, 0, Math.PI * 2);
    ctx.stroke();

    // 判定ライン
    LANE_END_POSITIONS.forEach((pos, lane) => {
      const x = centerX + pos.x * scale;
      const y = centerY - pos.y * scale;

      ctx.fillStyle = "#FFFFFF80";
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();

      // レーン番号
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "10px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(lane.toString(), x, y);
    });

    // ノーツ（判定時刻の1.5秒前〜判定後0.15秒）
    const visibleNotes = song.notes.filter((note) => {
      const diff = note.time - currentTime;
      return diff >= -0.15 && diff <= NOTE_TRAVEL_TIME;
    });

    visibleNotes.forEach((note) => {
      const pos = calculateNotePosition(
        note.time,
        currentTime,
        note.lane,
        NOTE_TRAVEL_TIME,
      );

      const x = centerX + pos.x * scale;
      const y = centerY - pos.y * scale;

      // ノーツの影（奥行き感）
      const timeUntilJudgement = note.time - currentTime;
      const alpha = Math.max(0, Math.min(1, timeUntilJudgement / 1.5));
      const size = 8 + (1 - alpha) * 8;

      ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 3;

      ctx.fillStyle = COUNT_COLORS[note.count - 1];
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = "transparent";

      // カウント数
      ctx.fillStyle = note.count === 1 ? "#000000" : "#FFFFFF";
      ctx.font = `bold ${Math.floor(size * 1.2)}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(note.count.toString(), x, y);
    });
  }, [activeTab, song.notes, currentTime]);

  return (
    <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col">
      {/* タブヘッダー */}
      <div className="flex border-b border-gray-700">
        <button
          type="button"
          onClick={() => setActiveTab("songInfo")}
          className={`flex-1 px-4 py-3 font-medium transition-colors ${
            activeTab === "songInfo"
              ? "bg-gray-700 text-white border-b-2 border-blue-500"
              : "text-gray-400 hover:text-white hover:bg-gray-750"
          }`}
        >
          曲情報
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("preview")}
          className={`flex-1 px-4 py-3 font-medium transition-colors ${
            activeTab === "preview"
              ? "bg-gray-700 text-white border-b-2 border-purple-500"
              : "text-gray-400 hover:text-white hover:bg-gray-750"
          }`}
        >
          プレビュー
        </button>
      </div>

      {/* タブコンテンツ */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "songInfo" && (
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

            <button
              type="button"
              onClick={handleSave}
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-medium"
            >
              保存
            </button>
          </div>
        )}

        {activeTab === "preview" && (
          <div className="space-y-4">
            <div className="bg-gray-900 rounded-lg flex items-center justify-center p-4">
              <canvas
                ref={canvasRef}
                width={500}
                height={500}
                className="rounded-lg max-w-full"
              />
            </div>
            <div className="text-xs text-gray-400 text-center">
              ※ Unity実装と同じ動作を再現しています
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
