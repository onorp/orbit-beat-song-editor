"use client";

import { LANE_COLORS, COUNT_COLORS } from "@/constants/lanes";
import { useEditorStore } from "@/store/editorStore";
import { quantizeTime } from "@/lib/noteUtils";
import { useEffect, useRef, useState, useCallback } from "react";

interface TimelineProps {
  onNoteClick: (index: number) => void;
}

export const Timeline = ({ onNoteClick }: TimelineProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playheadCanvasRef = useRef<HTMLCanvasElement>(null);
  const cursorCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    song,
    currentTime,
    zoomLevel,
    scrollX,
    quantize,
    selectedNoteIndex,
    currentLane,
    currentCount,
    addNote,
    deleteNote,
    setScroll,
  } = useEditorStore();

  const [isDragging, setIsDragging] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  // Canvas サイズ調整
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // 描画関数をメモ化
  const drawTimeline = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const laneHeight = canvas.height / 8;
    const secondsPerBeat = 60 / song.bpm;
    const secondsPerMeasure = secondsPerBeat * 4; // 4/4拍子
    
    // クオンタイズグリッドの間隔を計算
    let gridInterval: number;
    if (typeof quantize === "string" && quantize.endsWith("T")) {
      // 三連符の場合
      const baseValue = Number.parseInt(quantize);
      gridInterval = (secondsPerBeat / (baseValue / 4)) / 3;
    } else {
      // 通常の音符
      const numericQuantize = quantize as number;
      gridInterval = secondsPerBeat / (numericQuantize / 4);
    }

    // 1. クオンタイズグリッド（表示範囲のみ）
    const startTime = Math.max(0, scrollX - 1);
    const endTime = Math.min(song.duration, scrollX + dimensions.width / zoomLevel + 1);
    
    // Path API で一括描画（パフォーマンス改善）
    // 線の種類ごとに分けて描画（色が異なるため）
    
    // 1. クオンタイズグリッド（薄い線）
    ctx.strokeStyle = "#303030";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let time = Math.floor(startTime / gridInterval) * gridInterval; time < endTime; time += gridInterval) {
      const x = (time - scrollX) * zoomLevel;
      if (x < -10 || x > canvas.width + 10) continue;

      const isBar = Math.abs(time % secondsPerMeasure) < 0.001;
      const isBeat = Math.abs(time % secondsPerBeat) < 0.001;

      // 拍線と小節線はスキップ
      if (!isBar && !isBeat) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
      }
    }
    ctx.stroke();

    // 2. 拍線（濃い線） - 直接拍の位置を計算
    ctx.strokeStyle = "#606060";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const startBeat = Math.floor(startTime / secondsPerBeat);
    const endBeat = Math.ceil(endTime / secondsPerBeat);
    for (let beat = startBeat; beat <= endBeat; beat++) {
      const time = beat * secondsPerBeat;
      const x = (time - scrollX) * zoomLevel;
      if (x < -10 || x > canvas.width + 10) continue;

      // 小節線ではない拍線のみ描画（小節線は4拍ごと）
      const isBar = beat % 4 === 0;
      if (!isBar) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
      }
    }
    ctx.stroke();

    // 3. 小節線（最も濃い線） - 直接小節の位置を計算
    ctx.strokeStyle = "#707070";
    ctx.lineWidth = 2;
    ctx.beginPath();
    const startMeasure = Math.floor(startTime / secondsPerMeasure);
    const endMeasure = Math.ceil(endTime / secondsPerMeasure);
    for (let measure = startMeasure; measure <= endMeasure; measure++) {
      const time = measure * secondsPerMeasure;
      const x = (time - scrollX) * zoomLevel;
      if (x < -10 || x > canvas.width + 10) continue;

      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
    }
    ctx.stroke();

    // 2. レーンライン（一括描画）
    ctx.strokeStyle = "#404040";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i < 8; i++) {
      const y = i * laneHeight;
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
    }
    ctx.stroke();

    // レーン番号
    ctx.font = "14px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 8; i++) {
      const y = i * laneHeight + laneHeight / 2;
      ctx.fillStyle = LANE_COLORS[i] + "40";
      ctx.fillRect(0, i * laneHeight, 30, laneHeight);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(i.toString(), 15, y);
    }

    // 3. ノーツ（表示範囲のみ）
    song.notes.forEach((note, index) => {
      const x = (note.time - scrollX) * zoomLevel;
      if (x < -20 || x > canvas.width + 20) return;

      const y = note.lane * laneHeight + laneHeight / 2;
      const isSelected = index === selectedNoteIndex;

      // ノーツの背景円
      ctx.fillStyle = COUNT_COLORS[note.count - 1];
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fill();

      // ボーダー
      ctx.strokeStyle = isSelected ? "#FFFFFF" : LANE_COLORS[note.lane];
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.stroke();

      // カウント数表示
      ctx.fillStyle = note.count === 1 ? "#000000" : "#FFFFFF";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(note.count.toString(), x, y);
    });
  }, [
    song.notes,
    song.bpm,
    song.duration,
    zoomLevel,
    scrollX,
    quantize,
    selectedNoteIndex,
    dimensions,
  ]);

  // 描画実行（throttleで制御）
  useEffect(() => {
    drawTimeline();
  }, [drawTimeline]);

  // 再生ヘッド描画（requestAnimationFrameで最適化）
  useEffect(() => {
    const canvas = playheadCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastPlayheadX = -1;
    let animationFrameId: number;

    const drawPlayhead = () => {
      const playheadX = Math.round((currentTime - scrollX) * zoomLevel);
      
      // 位置が変わっていない場合はスキップ
      if (playheadX === lastPlayheadX) {
        animationFrameId = requestAnimationFrame(drawPlayhead);
        return;
      }
      
      lastPlayheadX = playheadX;

      // Clear
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 再生ヘッド
      if (playheadX >= 0 && playheadX <= canvas.width) {
        ctx.strokeStyle = "#FF0000";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(playheadX, 0);
        ctx.lineTo(playheadX, canvas.height);
        ctx.stroke();

        // 三角形
        ctx.fillStyle = "#FF0000";
        ctx.beginPath();
        ctx.moveTo(playheadX, 0);
        ctx.lineTo(playheadX - 6, 10);
        ctx.lineTo(playheadX + 6, 10);
        ctx.closePath();
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(drawPlayhead);
    };

    drawPlayhead();

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [currentTime, scrollX, zoomLevel, dimensions]);

  const getTimeAndLaneFromEvent = useCallback(
    (e: React.MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return null;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const time = x / zoomLevel + scrollX;
      const lane = Math.floor((y / canvas.height) * 8);

      return { time, lane, x, y };
    },
    [zoomLevel, scrollX],
  );

  const findNoteAtPosition = useCallback(
    (x: number, y: number, cursorRadius = 12): number | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;

      const laneHeight = canvas.height / 8;
      const noteRadius = 12; // ノーツの半径

      for (let i = 0; i < song.notes.length; i++) {
        const note = song.notes[i];
        const noteX = (note.time - scrollX) * zoomLevel;
        const noteY = note.lane * laneHeight + laneHeight / 2;

        // 円同士の衝突判定：中心間の距離が半径の合計より小さい場合、重なっている
        const distance = Math.sqrt((x - noteX) ** 2 + (y - noteY) ** 2);
        if (distance <= cursorRadius + noteRadius) {
          return i;
        }
      }

      return null;
    },
    [song.notes, zoomLevel, scrollX],
  );

  const handleClick = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // 左クリックのみ

    const pos = getTimeAndLaneFromEvent(e);
    if (!pos) return;

    // ノーツをクリックした場合
    const noteIndex = findNoteAtPosition(pos.x, pos.y);
    if (noteIndex !== null) {
      onNoteClick(noteIndex);
      return;
    }

    // 新規ノーツ配置
    const quantizedTime = quantizeTime(pos.time, song.bpm, quantize);
    if (quantizedTime >= 0 && quantizedTime <= song.duration) {
      // 同じ位置に既にノーツがあるか確認
      const existingNote = song.notes.find(
        (note) =>
          Math.abs(note.time - quantizedTime) < 0.001 && note.lane === pos.lane,
      );

      if (!existingNote) {
        addNote(quantizedTime, pos.lane, currentCount);
      }
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDeleting(true);

    const pos = getTimeAndLaneFromEvent(e);
    if (!pos) return;

    const noteIndex = findNoteAtPosition(pos.x, pos.y);
    if (noteIndex !== null) {
      deleteNote(noteIndex);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const pos = getTimeAndLaneFromEvent(e);
    if (pos) {
      setCursorPos({ x: pos.x, y: pos.y });
    }

    if (!isDeleting) return;

    if (!pos) return;

    const noteIndex = findNoteAtPosition(pos.x, pos.y);
    if (noteIndex !== null) {
      deleteNote(noteIndex);
    }
  };

  const handleMouseUp = () => {
    setIsDeleting(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();

    // 横スクロール
    const delta = e.deltaY * 0.01;
    const newScrollX = Math.max(
      0,
      Math.min(scrollX + delta, song.duration - dimensions.width / zoomLevel),
    );
    setScroll(newScrollX);
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDeleting(false);
      setIsDragging(false);
    };

    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => window.removeEventListener("mouseup", handleGlobalMouseUp);
  }, []);

  // カスタムカーソル描画（削除モード時）
  useEffect(() => {
    const canvas = cursorCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 削除モード時のみカーソルを描画
    if (isDeleting) {
      ctx.strokeStyle = "#FF0000";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cursorPos.x, cursorPos.y, 12, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, [isDeleting, cursorPos]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-hidden relative bg-gray-900"
      onWheel={handleWheel}
    >
      {/* 背景Canvas（グリッド + ノーツ） */}
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="absolute inset-0 cursor-crosshair"
        style={{ cursor: isDeleting ? "none" : "crosshair" }}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      />
      {/* 再生ヘッドCanvas（軽量レイヤー） */}
      <canvas
        ref={playheadCanvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="absolute inset-0 pointer-events-none"
      />
      {/* カスタムカーソルCanvas（削除モード時） */}
      <canvas
        ref={cursorCanvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="absolute inset-0 pointer-events-none"
      />
    </div>
  );
};
