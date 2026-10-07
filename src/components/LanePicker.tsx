"use client";

import { LANE_ANGLES, LANE_COLORS, LANE_LABELS } from "@/constants/lanes";

/**
 * ゲーム画面と同じ放射状の並びでレーンを選ぶ
 */
export const LanePicker = ({
  value,
  onChange,
}: {
  value: number;
  onChange: (lane: number) => void;
}) => (
  <div className="relative mx-auto aspect-square w-44">
    <div className="absolute inset-[22%] rounded-full border border-dashed border-zinc-700 grid place-items-center">
      <span className="text-2xl text-zinc-300">{LANE_LABELS[value].arrow}</span>
    </div>
    {LANE_ANGLES.map((angle, lane) => {
      const rad = (angle * Math.PI) / 180;
      const active = value === lane;
      return (
        <button
          key={angle}
          type="button"
          onClick={() => onChange(lane)}
          title={`レーン ${lane}（${LANE_LABELS[lane].clock}）`}
          className={`absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full text-xs font-bold text-zinc-950 transition-all ${
            active
              ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-900 scale-110"
              : "opacity-35 hover:opacity-80"
          }`}
          style={{
            left: `${50 + Math.cos(rad) * 40}%`,
            top: `${50 - Math.sin(rad) * 40}%`,
            backgroundColor: LANE_COLORS[lane],
          }}
        >
          {lane}
        </button>
      );
    })}
  </div>
);
