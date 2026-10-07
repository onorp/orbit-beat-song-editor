"use client";

import { useEffect, useRef, useState } from "react";
import { EmptyState } from "@/components/EmptyState";
import { FilePickButton } from "@/components/FilePickButton";
import {
  BEATS_PER_MEASURE,
  LANE_COLORS,
  LANE_COUNT,
  LANE_GUTTER_WIDTH,
  LANE_LABELS,
  ZOOM_LEVELS,
} from "@/constants/lanes";
import { useElementSize } from "@/hooks/useElementSize";
import { setupCanvas } from "@/lib/canvas";
import {
  formatMeasureBeat,
  getGridInterval,
  quantizeTime,
} from "@/lib/noteUtils";
import { useEditorStore } from "@/store/editorStore";
import { clampScroll, drawNote } from "./drawNote";
import { MeasureRuler } from "./MeasureRuler";
import { OverviewBar } from "./OverviewBar";

interface Hover {
  x: number;
  y: number;
  time: number;
  lane: number;
  noteIndex: number | null;
}

// トラックパッドのピンチでズームが飛びすぎないように
const ZOOM_WHEEL_THRESHOLD = 50;
// deltaMode が行単位（Firefox のマウスホイール等）のときの 1 行あたりの px
const WHEEL_LINE_HEIGHT = 40;

export const Timeline = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const gridCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const zoomAnchoredRef = useRef(false);
  const prevZoomRef = useRef<number | null>(null);

  const { width, height } = useElementSize(containerRef);

  const song = useEditorStore((s) => s.song);
  const audioUrl = useEditorStore((s) => s.audioUrl);
  const currentTime = useEditorStore((s) => s.currentTime);
  const zoomLevel = useEditorStore((s) => s.zoomLevel);
  const scrollX = useEditorStore((s) => s.scrollX);
  const quantize = useEditorStore((s) => s.quantize);
  const selectedNoteIndex = useEditorStore((s) => s.selectedNoteIndex);
  const currentCount = useEditorStore((s) => s.currentCount);
  const { addNote, deleteNote, setSelectedNoteIndex } =
    useEditorStore.getState();

  const [hover, setHover] = useState<Hover | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const hasSong = song.duration > 0;
  const laneHeight = height / LANE_COUNT;
  const noteRadius = Math.max(7, Math.min(12, laneHeight * 0.28));

  // グリッド + ノーツ
  useEffect(() => {
    const canvas = gridCanvasRef.current;
    if (!canvas || width === 0 || height === 0) return;
    const ctx = setupCanvas(canvas, width, height);
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    const toX = (t: number) => (t - scrollX) * zoomLevel;

    for (let i = 0; i < LANE_COUNT; i++) {
      if (i % 2 === 1) {
        ctx.fillStyle = "rgba(255,255,255,0.02)";
        ctx.fillRect(0, i * laneHeight, width, laneHeight);
      }
    }

    if (!hasSong) return;

    const endX = toX(song.duration);
    if (endX < width) {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(endX, 0, width - endX, height);
    }

    const secondsPerBeat = 60 / song.bpm;
    const secondsPerMeasure = secondsPerBeat * BEATS_PER_MEASURE;
    const gridInterval = getGridInterval(song.bpm, quantize);
    const startTime = Math.max(0, scrollX);
    const endTime = Math.min(song.duration, scrollX + width / zoomLevel);

    const strokeVerticals = (
      times: number[],
      color: string,
      lineWidth: number,
    ) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      for (const t of times) {
        const x = Math.round(toX(t)) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      ctx.stroke();
    };

    const subTimes: number[] = [];
    if (gridInterval * zoomLevel >= 4) {
      for (
        let i = Math.ceil(startTime / gridInterval);
        i * gridInterval <= endTime;
        i++
      ) {
        const t = i * gridInterval;
        const beats = t / secondsPerBeat;
        if (Math.abs(beats - Math.round(beats)) > 1e-6) subTimes.push(t);
      }
    }
    strokeVerticals(subTimes, "#1f1f23", 1);

    const beatTimes: number[] = [];
    for (
      let b = Math.ceil(startTime / secondsPerBeat);
      b * secondsPerBeat <= endTime;
      b++
    ) {
      if (b % BEATS_PER_MEASURE !== 0) beatTimes.push(b * secondsPerBeat);
    }
    strokeVerticals(beatTimes, "#34343b", 1);

    const measureTimes: number[] = [];
    for (
      let m = Math.ceil(startTime / secondsPerMeasure);
      m * secondsPerMeasure <= endTime;
      m++
    ) {
      measureTimes.push(m * secondsPerMeasure);
    }
    strokeVerticals(measureTimes, "#5b5b66", 1);

    ctx.strokeStyle = "#27272a";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < LANE_COUNT; i++) {
      const y = Math.round(i * laneHeight) + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    song.notes.forEach((note, index) => {
      const x = toX(note.time);
      if (x < -noteRadius * 2 || x > width + noteRadius * 2) return;
      const y = note.lane * laneHeight + laneHeight / 2;
      drawNote(ctx, x, y, noteRadius, note.lane, note.count, {
        selected: index === selectedNoteIndex,
      });
    });
  }, [
    width,
    height,
    hasSong,
    song,
    zoomLevel,
    scrollX,
    quantize,
    selectedNoteIndex,
    laneHeight,
    noteRadius,
  ]);

  // 再生ヘッド + ホバー表示
  useEffect(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas || width === 0 || height === 0) return;
    const ctx = setupCanvas(canvas, width, height);
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    if (!hasSong) return;

    const toX = (t: number) => (t - scrollX) * zoomLevel;

    if (hover && isDeleting) {
      ctx.strokeStyle = "#f87171";
      ctx.fillStyle = "rgba(248,113,113,0.15)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hover.x, hover.y, noteRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (hover) {
      ctx.fillStyle = "rgba(255,255,255,0.03)";
      ctx.fillRect(0, hover.lane * laneHeight, width, laneHeight);

      const hoveredNote =
        hover.noteIndex !== null ? song.notes[hover.noteIndex] : null;
      if (hoveredNote) {
        const x = toX(hoveredNote.time);
        const y = hoveredNote.lane * laneHeight + laneHeight / 2;
        ctx.strokeStyle = "rgba(255,255,255,0.6)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, noteRadius + 4, 0, Math.PI * 2);
        ctx.stroke();
      } else if (hover.time >= 0 && hover.time <= song.duration) {
        const x = Math.round(toX(hover.time)) + 0.5;
        ctx.strokeStyle = "rgba(34,211,238,0.45)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
        ctx.setLineDash([]);

        drawNote(
          ctx,
          x,
          hover.lane * laneHeight + laneHeight / 2,
          noteRadius,
          hover.lane,
          currentCount,
          { alpha: 0.45 },
        );

        const label = formatMeasureBeat(hover.time, song.bpm);
        ctx.font = "11px ui-monospace, monospace";
        const labelW = ctx.measureText(label).width + 10;
        const labelX = Math.min(x + 4, width - labelW - 2);
        ctx.fillStyle = "rgba(8,145,178,0.9)";
        ctx.beginPath();
        ctx.roundRect(labelX, 4, labelW, 18, 4);
        ctx.fill();
        ctx.fillStyle = "#ecfeff";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(label, labelX + 5, 13);
      }
    }

    const playX = Math.round(toX(currentTime)) + 0.5;
    if (playX >= 0 && playX <= width) {
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(playX, 0);
      ctx.lineTo(playX, height);
      ctx.stroke();
    }
  }, [
    width,
    height,
    hasSong,
    song,
    currentTime,
    scrollX,
    zoomLevel,
    hover,
    isDeleting,
    currentCount,
    laneHeight,
    noteRadius,
  ]);

  // 表示幅や曲の長さが変わったらスクロール範囲に収める
  useEffect(() => {
    if (width === 0) return;
    const s = useEditorStore.getState();
    const clamped = clampScroll(s.scrollX, song.duration, width, zoomLevel);
    if (clamped !== s.scrollX) s.setScroll(clamped);
  }, [width, song.duration, zoomLevel]);

  // ボタン/キーでのズームは再生位置（見えていなければ中央）を基準にする
  useEffect(() => {
    const prev = prevZoomRef.current;
    prevZoomRef.current = zoomLevel;
    if (prev === null || prev === zoomLevel || width === 0) return;
    if (zoomAnchoredRef.current) {
      zoomAnchoredRef.current = false;
      return;
    }
    const s = useEditorStore.getState();
    const playX = (s.currentTime - s.scrollX) * prev;
    const anchorX = playX >= 0 && playX <= width ? playX : width / 2;
    const anchorTime = anchorX / prev + s.scrollX;
    s.setScroll(
      clampScroll(
        anchorTime - anchorX / zoomLevel,
        s.song.duration,
        width,
        zoomLevel,
      ),
    );
  }, [zoomLevel, width]);

  // 再生ヘッドが画面外に出たら追従する
  useEffect(() => {
    if (width === 0) return;
    const s = useEditorStore.getState();
    const playX = (currentTime - s.scrollX) * s.zoomLevel;
    if (playX < 0 || playX > width * 0.85) {
      s.setScroll(
        clampScroll(
          currentTime - (width * 0.2) / s.zoomLevel,
          s.song.duration,
          width,
          s.zoomLevel,
        ),
      );
    }
  }, [currentTime, width]);

  // ホイール: 横スクロール / Ctrl(⌘)+ホイール: ズーム（ルーラー・俯瞰バー上でも有効）
  useEffect(() => {
    const root = rootRef.current;
    const el = containerRef.current;
    if (!root || !el) return;
    let zoomAccumulator = 0;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const s = useEditorStore.getState();
      const viewWidth = el.clientWidth;
      const unit =
        e.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? WHEEL_LINE_HEIGHT
          : e.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? viewWidth
            : 1;
      const deltaX = e.deltaX * unit;
      const deltaY = e.deltaY * unit;

      if (e.ctrlKey || e.metaKey) {
        zoomAccumulator += deltaY;
        if (Math.abs(zoomAccumulator) < ZOOM_WHEEL_THRESHOLD) return;
        const direction = zoomAccumulator < 0 ? 1 : -1;
        zoomAccumulator = 0;

        const levels: readonly number[] = ZOOM_LEVELS;
        const next = levels[levels.indexOf(s.zoomLevel) + direction];
        if (next === undefined) return;

        const x = e.clientX - el.getBoundingClientRect().left;
        const anchorTime = x / s.zoomLevel + s.scrollX;
        zoomAnchoredRef.current = true;
        s.setZoom(next);
        s.setScroll(
          clampScroll(anchorTime - x / next, s.song.duration, viewWidth, next),
        );
        return;
      }

      const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
      s.setScroll(
        clampScroll(
          s.scrollX + delta / s.zoomLevel,
          s.song.duration,
          viewWidth,
          s.zoomLevel,
        ),
      );
    };

    root.addEventListener("wheel", handleWheel, { passive: false });
    return () => root.removeEventListener("wheel", handleWheel);
  }, []);

  useEffect(() => {
    const stopDeleting = () => setIsDeleting(false);
    window.addEventListener("mouseup", stopDeleting);
    return () => window.removeEventListener("mouseup", stopDeleting);
  }, []);

  // 再描画前に連続でイベントが来ても古いノーツ配列を参照しないようストアから直接読む
  const findNoteAt = (x: number, y: number, padding: number) => {
    const { notes } = useEditorStore.getState().song;
    for (let i = 0; i < notes.length; i++) {
      const note = notes[i];
      const noteX = (note.time - scrollX) * zoomLevel;
      const noteY = note.lane * laneHeight + laneHeight / 2;
      if (Math.hypot(x - noteX, y - noteY) <= noteRadius + padding) return i;
    }
    return null;
  };

  const hitTest = (e: React.MouseEvent): Hover => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const lane = Math.max(
      0,
      Math.min(LANE_COUNT - 1, Math.floor(y / laneHeight)),
    );
    const time = quantizeTime(x / zoomLevel + scrollX, song.bpm, quantize);
    return { x, y, time, lane, noteIndex: findNoteAt(x, y, 3) };
  };

  const deleteUnderBrush = (h: Hover) => {
    const index = findNoteAt(h.x, h.y, noteRadius);
    if (index !== null) deleteNote(index);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!hasSong) return;
    const h = hitTest(e);

    if (e.button === 2) {
      setIsDeleting(true);
      deleteUnderBrush(h);
      return;
    }
    if (e.button !== 0) return;

    if (h.noteIndex !== null) {
      setSelectedNoteIndex(
        h.noteIndex === selectedNoteIndex ? null : h.noteIndex,
      );
      return;
    }

    if (h.time < 0 || h.time > song.duration) return;
    const exists = useEditorStore
      .getState()
      .song.notes.some(
        (note) => Math.abs(note.time - h.time) < 0.001 && note.lane === h.lane,
      );
    if (!exists) addNote(h.time, h.lane, currentCount);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!hasSong) return;
    const h = hitTest(e);
    setHover(h);
    if (isDeleting) deleteUnderBrush(h);
  };

  const cursor = isDeleting
    ? "none"
    : hover?.noteIndex !== null && hover?.noteIndex !== undefined
      ? "pointer"
      : "crosshair";

  return (
    <div
      ref={rootRef}
      className="flex flex-col flex-1 min-w-0 min-h-0 bg-zinc-950"
    >
      {/* ルーラー */}
      <div className="flex shrink-0 border-b border-zinc-800 bg-zinc-900/60">
        <div
          className="shrink-0 border-r border-zinc-800 text-[10px] text-zinc-500 flex items-center justify-center"
          style={{ width: LANE_GUTTER_WIDTH }}
        >
          小節
        </div>
        <MeasureRuler width={width} />
      </div>

      <div className="flex flex-1 min-h-0">
        {/* レーン見出し */}
        <div
          className="shrink-0 flex flex-col border-r border-zinc-800 bg-zinc-900/60"
          style={{ width: LANE_GUTTER_WIDTH }}
        >
          {LANE_LABELS.map((label, lane) => (
            <div
              key={label.clock}
              className={`flex-1 flex items-center gap-2 pl-2 border-b border-zinc-800/60 last:border-b-0 transition-colors ${
                hover?.lane === lane ? "bg-zinc-800/60" : ""
              }`}
            >
              <span
                className="w-1 self-stretch my-1.5 rounded-full"
                style={{ backgroundColor: LANE_COLORS[lane] }}
              />
              <div className="leading-tight">
                <div className="text-xs font-mono">
                  <span className="text-zinc-100 font-semibold">{lane}</span>
                  <span className="ml-1 text-zinc-400">{label.arrow}</span>
                </div>
                <div className="text-[10px] text-zinc-500">{label.clock}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ノーツ編集エリア */}
        <div
          ref={containerRef}
          role="application"
          aria-label="ノーツ編集タイムライン"
          className="relative flex-1 min-w-0 select-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHover(null)}
          onContextMenu={(e) => e.preventDefault()}
          style={{ cursor: hasSong ? cursor : "default" }}
        >
          <canvas
            ref={gridCanvasRef}
            style={{ width, height }}
            className="absolute inset-0"
          />
          <canvas
            ref={overlayCanvasRef}
            style={{ width, height }}
            className="absolute inset-0 pointer-events-none"
          />

          {!hasSong && <EmptyState />}

          {hasSong && !audioUrl && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 backdrop-blur px-3 py-1.5 text-xs text-amber-200">
              音楽が未読み込みのため再生できません
              <FilePickButton kind="audio" size="sm" variant="secondary">
                音楽を読み込む
              </FilePickButton>
            </div>
          )}
        </div>
      </div>

      {/* 俯瞰バー */}
      <div className="flex shrink-0 border-t border-zinc-800 bg-zinc-900/60 py-1">
        <div
          className="shrink-0 text-[10px] text-zinc-500 flex items-center justify-center"
          style={{ width: LANE_GUTTER_WIDTH }}
        >
          全体
        </div>
        <OverviewBar width={width} />
      </div>
    </div>
  );
};
