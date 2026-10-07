"use client";

import { useEffect, useRef } from "react";
import { LANE_COLORS } from "@/constants/lanes";
import { setupCanvas } from "@/lib/canvas";
import { useEditorStore } from "@/store/editorStore";
import { clampScroll } from "./drawNote";

const BAR_HEIGHT = 18;

/**
 * 曲全体の俯瞰バー。表示範囲をドラッグしてスクロールする
 */
export const OverviewBar = ({ width }: { width: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragOffsetRef = useRef<number | null>(null);
  const song = useEditorStore((s) => s.song);
  const zoomLevel = useEditorStore((s) => s.zoomLevel);
  const scrollX = useEditorStore((s) => s.scrollX);
  const currentTime = useEditorStore((s) => s.currentTime);
  const setScroll = useEditorStore((s) => s.setScroll);

  const visibleDuration = width / zoomLevel;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0) return;
    const ctx = setupCanvas(canvas, width, BAR_HEIGHT);
    if (!ctx) return;

    ctx.clearRect(0, 0, width, BAR_HEIGHT);
    if (song.duration === 0) return;

    const toX = (t: number) => (t / song.duration) * width;

    ctx.globalAlpha = 0.7;
    for (const note of song.notes) {
      const x = Math.round(toX(note.time)) + 0.5;
      const y = 3 + (note.lane / 8) * (BAR_HEIGHT - 6);
      ctx.fillStyle = LANE_COLORS[note.lane];
      ctx.fillRect(x - 0.5, y, 1, 2);
    }
    ctx.globalAlpha = 1;

    const thumbX = toX(scrollX);
    const thumbW = Math.max(6, toX(visibleDuration));
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(thumbX + 0.5, 1.5, thumbW - 1, BAR_HEIGHT - 3, 3);
    ctx.fill();
    ctx.stroke();

    const playX = Math.round(toX(currentTime)) + 0.5;
    ctx.strokeStyle = "#f43f5e";
    ctx.beginPath();
    ctx.moveTo(playX, 0);
    ctx.lineTo(playX, BAR_HEIGHT);
    ctx.stroke();
  }, [width, song, scrollX, visibleDuration, currentTime]);

  const timeFromEvent = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return ((e.clientX - rect.left) / width) * song.duration;
  };

  const scrollTo = (time: number) =>
    setScroll(clampScroll(time, song.duration, width, zoomLevel));

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height: BAR_HEIGHT }}
      className="block cursor-grab active:cursor-grabbing"
      title="ドラッグで表示範囲を移動"
      onPointerDown={(e) => {
        if (song.duration === 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const t = timeFromEvent(e);
        const insideThumb = t >= scrollX && t <= scrollX + visibleDuration;
        dragOffsetRef.current = insideThumb ? t - scrollX : visibleDuration / 2;
        scrollTo(t - dragOffsetRef.current);
      }}
      onPointerMove={(e) => {
        if (dragOffsetRef.current === null) return;
        scrollTo(timeFromEvent(e) - dragOffsetRef.current);
      }}
      onPointerUp={() => {
        dragOffsetRef.current = null;
      }}
    />
  );
};
