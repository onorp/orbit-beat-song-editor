"use client";

import { useEffect, useRef } from "react";
import {
  COUNT_COLORS,
  LANE_COLORS,
  LANE_END_POSITIONS,
  NOTE_SPAWN_RADIUS,
  NOTE_TRAVEL_TIME,
} from "@/constants/lanes";
import { useElementSize } from "@/hooks/useElementSize";
import { setupCanvas } from "@/lib/canvas";
import { calculateNotePosition, normalize } from "@/lib/noteUtils";
import { useEditorStore } from "@/store/editorStore";

/**
 * Unity実装と同じ動きのノーツプレビュー
 */
export const PreviewCanvas = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { width } = useElementSize(containerRef);
  const notes = useEditorStore((s) => s.song.notes);
  const currentTime = useEditorStore((s) => s.currentTime);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0) return;
    const size = width;
    const ctx = setupCanvas(canvas, size, size);
    if (!ctx) return;

    ctx.clearRect(0, 0, size, size);
    const center = size / 2;
    const scale = (size / 2 - 8) / NOTE_SPAWN_RADIUS;
    const toCanvas = (p: { x: number; y: number }) => ({
      x: center + p.x * scale,
      y: center - p.y * scale,
    });

    // レーンのガイド線
    LANE_END_POSITIONS.forEach((end, lane) => {
      const dir = normalize(end);
      const from = toCanvas(end);
      const to = toCanvas({
        x: dir.x * NOTE_SPAWN_RADIUS,
        y: dir.y * NOTE_SPAWN_RADIUS,
      });
      ctx.strokeStyle = `${LANE_COLORS[lane]}30`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    });

    // 判定ポイント
    LANE_END_POSITIONS.forEach((end, lane) => {
      const p = toCanvas(end);
      ctx.strokeStyle = LANE_COLORS[lane];
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#a1a1aa";
      ctx.font = "9px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(lane), p.x, p.y);
    });

    // ノーツ（判定時刻の1.5秒前〜判定後0.15秒）
    for (const note of notes) {
      const diff = note.time - currentTime;
      if (diff < -0.15 || diff > NOTE_TRAVEL_TIME) continue;

      const p = toCanvas(
        calculateNotePosition(
          note.time,
          currentTime,
          note.lane,
          NOTE_TRAVEL_TIME,
        ),
      );
      const progress = 1 - Math.max(0, Math.min(1, diff / NOTE_TRAVEL_TIME));
      const radius = 5 + progress * 6;

      ctx.fillStyle = COUNT_COLORS[note.count - 1];
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#0a0a0a";
      ctx.font = `bold ${Math.round(radius * 1.1)}px ui-monospace, monospace`;
      ctx.fillText(String(note.count), p.x, p.y + 0.5);
    }
  }, [width, notes, currentTime]);

  return (
    <div
      ref={containerRef}
      className="aspect-square w-full rounded-lg bg-zinc-950 border border-zinc-800 overflow-hidden"
    >
      <canvas ref={canvasRef} style={{ width, height: width }} />
    </div>
  );
};
