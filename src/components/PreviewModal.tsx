"use client";

import { useEditorStore } from "@/store/editorStore";
import {
  LANE_END_POSITIONS,
  NOTE_TRAVEL_TIME,
  COUNT_COLORS,
} from "@/constants/lanes";
import { calculateNotePosition } from "@/lib/noteUtils";
import { useEffect, useRef } from "react";

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PreviewModal = ({ isOpen, onClose }: PreviewModalProps) => {
  const { song, currentTime, volume, setVolume } = useEditorStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isOpen) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 静的要素を描画（一度だけ）
    const drawStatic = () => {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const scale = 60;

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
    };

    // 初回描画
    drawStatic();
  }, [isOpen]);

  // currentTimeが変わった時のみノーツを再描画
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isOpen) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const scale = 60;

    // 静的要素を再描画
    ctx.strokeStyle = "#FFFFFF40";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 20, 0, Math.PI * 2);
    ctx.stroke();

    LANE_END_POSITIONS.forEach((pos, lane) => {
      const x = centerX + pos.x * scale;
      const y = centerY - pos.y * scale;

      ctx.fillStyle = "#FFFFFF80";
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();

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
  }, [song.notes, currentTime, isOpen]);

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

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-lg p-6 w-full max-w-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">プレビュー</h2>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded"
          >
            閉じる
          </button>
        </div>

        <div className="bg-gray-900 rounded-lg flex items-center justify-center">
          <canvas
            ref={canvasRef}
            width={600}
            height={600}
            className="rounded-lg"
          />
        </div>

        {/* 音量コントロール */}
        <div className="mt-4 flex items-center gap-3">
          <span className="text-sm text-gray-400">🔊</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number.parseFloat(e.target.value))}
            className="flex-1"
          />
          <span className="text-sm text-gray-400 min-w-[50px] text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>

        <div className="mt-2 text-sm text-gray-400 text-center">
          ※ Unity実装と同じ動作を再現しています
        </div>
      </div>
    </div>
  );
};
