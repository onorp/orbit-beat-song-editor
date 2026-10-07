"use client";

import { Button, Divider, ToolGroup } from "@/components/ui";
import { COUNT_COLORS, MAX_COUNT, ZOOM_LEVELS } from "@/constants/lanes";
import { formatMeasureBeat, formatTime } from "@/lib/noteUtils";
import { type QuantizeValue, useEditorStore } from "@/store/editorStore";

const QUANTIZE_OPTIONS: { value: QuantizeValue; label: string }[] = [
  { value: 4, label: "4分" },
  { value: 8, label: "8分" },
  { value: 16, label: "16分" },
  { value: 32, label: "32分" },
  { value: "4T", label: "4分3連" },
  { value: "8T", label: "8分3連" },
  { value: "16T", label: "16分3連" },
  { value: "32T", label: "32分3連" },
];

export const Toolbar = () => {
  const audioUrl = useEditorStore((s) => s.audioUrl);
  const isPlaying = useEditorStore((s) => s.isPlaying);
  const currentTime = useEditorStore((s) => s.currentTime);
  const song = useEditorStore((s) => s.song);
  const zoomLevel = useEditorStore((s) => s.zoomLevel);
  const quantize = useEditorStore((s) => s.quantize);
  const currentCount = useEditorStore((s) => s.currentCount);
  const volume = useEditorStore((s) => s.volume);
  const {
    togglePlay,
    seek,
    setVolume,
    stepZoom,
    setQuantize,
    setCurrentCount,
  } = useEditorStore.getState();

  const hasAudio = audioUrl !== null;

  return (
    <div className="shrink-0 bg-zinc-900 border-b border-zinc-800 px-4 py-2 flex items-center gap-4 flex-wrap">
      {/* 再生 */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          disabled={!hasAudio}
          title="再生 / 一時停止 (Space)"
          className="size-9 rounded-full bg-cyan-500 text-zinc-950 hover:bg-cyan-400 grid place-items-center disabled:opacity-30 disabled:pointer-events-none"
        >
          {isPlaying ? (
            <svg viewBox="0 0 16 16" className="size-4" fill="currentColor">
              <title>一時停止</title>
              <rect x="3" y="2" width="3.5" height="12" rx="1" />
              <rect x="9.5" y="2" width="3.5" height="12" rx="1" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 16 16"
              className="size-4 ml-0.5"
              fill="currentColor"
            >
              <title>再生</title>
              <path d="M4 2.5v11a.5.5 0 0 0 .76.43l9-5.5a.5.5 0 0 0 0-.86l-9-5.5A.5.5 0 0 0 4 2.5Z" />
            </svg>
          )}
        </button>
        <div className="font-mono leading-tight whitespace-nowrap min-w-[150px]">
          <div className="text-sm text-zinc-100">
            {formatTime(currentTime)}
            <span className="text-zinc-600">
              {" "}
              / {formatTime(song.duration)}
            </span>
          </div>
          <div className="text-[11px] text-zinc-500">
            小節 {formatMeasureBeat(currentTime, song.bpm)}
          </div>
        </div>
        <input
          type="range"
          min="0"
          max={song.duration || 0}
          step="0.01"
          value={currentTime}
          disabled={!hasAudio}
          onChange={(e) => seek(Number.parseFloat(e.target.value))}
          className="w-40 accent-cyan-500 disabled:opacity-30"
          aria-label="再生位置"
        />
      </div>

      <Divider />

      {/* 配置するノーツ */}
      <ToolGroup label="同時押し数">
        <div className="flex gap-1">
          {Array.from({ length: MAX_COUNT }, (_, i) => {
            const count = i + 1;
            const active = currentCount === count;
            return (
              <button
                key={count}
                type="button"
                onClick={() => setCurrentCount(count)}
                title={`同時押し ${count} (キー ${count})`}
                className={`size-7 rounded-full text-xs font-bold transition-all ${
                  active
                    ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-900"
                    : "opacity-40 hover:opacity-80"
                }`}
                style={{
                  backgroundColor: COUNT_COLORS[i],
                  color: count === 1 ? "#000" : "#fff",
                }}
              >
                {count}
              </button>
            );
          })}
        </div>
      </ToolGroup>

      <Divider />

      {/* グリッド */}
      <ToolGroup label="スナップ">
        <select
          value={String(quantize)}
          onChange={(e) => {
            const value = e.target.value;
            setQuantize(
              (value.includes("T")
                ? value
                : Number.parseInt(value, 10)) as QuantizeValue,
            );
          }}
          className="h-8 px-2 bg-zinc-800 rounded-md border border-zinc-700 text-sm"
        >
          {QUANTIZE_OPTIONS.map((o) => (
            <option key={o.value} value={String(o.value)}>
              {o.label}
            </option>
          ))}
        </select>
      </ToolGroup>

      <ToolGroup label="ズーム">
        <div className="flex items-center rounded-md border border-zinc-700 bg-zinc-800">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => stepZoom(-1)}
            disabled={zoomLevel === ZOOM_LEVELS[0]}
            title="縮小 (-)"
          >
            −
          </Button>
          <span className="text-xs font-mono w-10 text-center text-zinc-300">
            ×{zoomLevel / 100}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => stepZoom(1)}
            disabled={zoomLevel === ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
            title="拡大 (+)"
          >
            +
          </Button>
        </div>
      </ToolGroup>

      <div className="flex-1" />

      <ToolGroup label="音量">
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(Number.parseFloat(e.target.value))}
          className="w-24 accent-cyan-500"
          aria-label="音量"
        />
        <span className="text-xs font-mono text-zinc-400 w-8">
          {Math.round(volume * 100)}%
        </span>
      </ToolGroup>

      <div className="text-xs text-zinc-500">
        ノーツ{" "}
        <span className="text-zinc-200 font-mono">{song.notes.length}</span>
      </div>
    </div>
  );
};
