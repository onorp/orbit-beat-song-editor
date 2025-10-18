"use client";

import { useEditorStore } from "@/store/editorStore";
import { useEffect, useRef, useState, useMemo } from "react";

export const MeasureRuler = () => {
  const { song, zoomLevel, scrollX, seek, currentTime } = useEditorStore();
  const rulerRef = useRef<HTMLDivElement>(null);
  const [hoveredMeasure, setHoveredMeasure] = useState<number | null>(null);

  const beatsPerMeasure = 4; // 4/4拍子
  const secondsPerBeat = useMemo(() => 60 / song.bpm, [song.bpm]);
  const secondsPerMeasure = useMemo(
    () => secondsPerBeat * beatsPerMeasure,
    [secondsPerBeat]
  );

  const handleClick = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;

    // クリック位置 → 時間に変換
    const time = x / zoomLevel + scrollX;
    seek(Math.max(0, Math.min(time, song.duration)));
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = x / zoomLevel + scrollX;
    const measure = Math.floor(time / secondsPerMeasure);
    setHoveredMeasure(measure);
  };

  const handleMouseLeave = () => {
    setHoveredMeasure(null);
  };

  const totalMeasures = Math.ceil(song.duration / secondsPerMeasure);
  const currentMeasure = Math.floor(currentTime / secondsPerMeasure);

  return (
    <div
      ref={rulerRef}
      className="h-8 bg-gray-700 border-b border-gray-600 relative overflow-hidden cursor-pointer select-none"
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="absolute inset-0">
        {Array.from({ length: totalMeasures + 1 }).map((_, i) => {
          const measureTime = i * secondsPerMeasure;
          const x = (measureTime - scrollX) * zoomLevel;

          if (x < -100 || x > (rulerRef.current?.clientWidth || 0) + 100)
            return null;

          const isCurrentMeasure = i === currentMeasure;
          const isHovered = i === hoveredMeasure;

          return (
            <div
              key={i}
              className={`absolute top-0 bottom-0 border-l ${
                isCurrentMeasure
                  ? "border-blue-400 border-l-2"
                  : "border-gray-500"
              } ${isHovered ? "bg-gray-600/30" : ""}`}
              style={{ left: x }}
            >
              <div
                className={`px-1 text-xs font-mono ${
                  isCurrentMeasure ? "text-blue-400 font-bold" : "text-gray-300"
                }`}
              >
                {i + 1}
              </div>
              {/* 拍の目盛り */}
              {zoomLevel >= 100 &&
                Array.from({ length: beatsPerMeasure - 1 }).map((_, beat) => {
                  const beatTime = measureTime + (beat + 1) * secondsPerBeat;
                  const beatX = (beatTime - scrollX) * zoomLevel - x;
                  return (
                    <div
                      key={beat}
                      className="absolute top-4 bottom-0 border-l border-gray-600"
                      style={{ left: beatX }}
                    />
                  );
                })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
