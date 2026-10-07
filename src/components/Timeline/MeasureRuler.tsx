"use client";

import { useEffect, useRef, useState } from "react";
import { BEATS_PER_MEASURE } from "@/constants/lanes";
import { setupCanvas } from "@/lib/canvas";
import { useEditorStore } from "@/store/editorStore";

const RULER_HEIGHT = 28;

export const MeasureRuler = ({ width }: { width: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const song = useEditorStore((s) => s.song);
  const zoomLevel = useEditorStore((s) => s.zoomLevel);
  const scrollX = useEditorStore((s) => s.scrollX);
  const currentTime = useEditorStore((s) => s.currentTime);
  const seek = useEditorStore((s) => s.seek);
  const [isScrubbing, setIsScrubbing] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0) return;
    const ctx = setupCanvas(canvas, width, RULER_HEIGHT);
    if (!ctx) return;

    ctx.clearRect(0, 0, width, RULER_HEIGHT);
    if (song.duration === 0) return;

    const secondsPerBeat = 60 / song.bpm;
    const secondsPerMeasure = secondsPerBeat * BEATS_PER_MEASURE;
    const toX = (t: number) => (t - scrollX) * zoomLevel;
    const endTime = Math.min(song.duration, scrollX + width / zoomLevel);

    // 拍の目盛り
    if (secondsPerBeat * zoomLevel >= 8) {
      ctx.strokeStyle = "#3f3f46";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (
        let b = Math.ceil(scrollX / secondsPerBeat);
        b * secondsPerBeat <= endTime;
        b++
      ) {
        if (b % BEATS_PER_MEASURE === 0) continue;
        const x = Math.round(toX(b * secondsPerBeat)) + 0.5;
        ctx.moveTo(x, RULER_HEIGHT - 6);
        ctx.lineTo(x, RULER_HEIGHT);
      }
      ctx.stroke();
    }

    // 小節番号（詰まりすぎる場合は間引く）
    const measurePx = secondsPerMeasure * zoomLevel;
    let labelStep = 1;
    while (measurePx * labelStep < 32) labelStep *= 2;

    ctx.font = "11px ui-monospace, monospace";
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    for (
      let m = Math.floor(scrollX / secondsPerMeasure);
      m * secondsPerMeasure <= endTime;
      m++
    ) {
      const x = Math.round(toX(m * secondsPerMeasure)) + 0.5;
      const labeled = m % labelStep === 0;
      ctx.strokeStyle = labeled ? "#71717a" : "#52525b";
      ctx.beginPath();
      ctx.moveTo(x, labeled ? 0 : RULER_HEIGHT - 10);
      ctx.lineTo(x, RULER_HEIGHT);
      ctx.stroke();
      if (labeled) {
        ctx.fillStyle = "#a1a1aa";
        ctx.fillText(String(m + 1), x + 4, RULER_HEIGHT / 2 - 2);
      }
    }

    // 再生位置
    const playX = toX(currentTime);
    if (playX >= 0 && playX <= width) {
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      ctx.moveTo(playX - 6, RULER_HEIGHT - 9);
      ctx.lineTo(playX + 6, RULER_HEIGHT - 9);
      ctx.lineTo(playX, RULER_HEIGHT);
      ctx.closePath();
      ctx.fill();
    }
  }, [width, song.duration, song.bpm, zoomLevel, scrollX, currentTime]);

  const seekFromEvent = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const time = (e.clientX - rect.left) / zoomLevel + scrollX;
    seek(Math.max(0, Math.min(time, song.duration)));
  };

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height: RULER_HEIGHT }}
      className="block cursor-ew-resize"
      title="クリック / ドラッグで再生位置を移動"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsScrubbing(true);
        seekFromEvent(e);
      }}
      onPointerMove={(e) => {
        if (isScrubbing) seekFromEvent(e);
      }}
      onPointerUp={() => setIsScrubbing(false)}
    />
  );
};
