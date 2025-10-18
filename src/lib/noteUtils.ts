import { LANE_END_POSITIONS, NOTE_SPAWN_RADIUS } from "@/constants/lanes";

/**
 * ベクトルの正規化
 */
export const normalize = (vec: { x: number; y: number }) => {
  const length = Math.sqrt(vec.x * vec.x + vec.y * vec.y);
  if (length === 0) return { x: 0, y: 0 };
  return { x: vec.x / length, y: vec.y / length };
};

/**
 * 線形補間
 */
export const lerp = (a: number, b: number, t: number) => {
  return a + (b - a) * t;
};

/**
 * ノーツの現在位置を計算（Unityと同じロジック）
 */
export const calculateNotePosition = (
  noteTime: number,
  currentTime: number,
  lane: number,
  travelTime: number = 1.5,
) => {
  const timeUntilJudgement = noteTime - currentTime;
  const progress = 1.0 - timeUntilJudgement / travelTime;

  const endPos = LANE_END_POSITIONS[lane];
  const normalizedEnd = normalize(endPos);
  const startPos = {
    x: normalizedEnd.x * NOTE_SPAWN_RADIUS,
    y: normalizedEnd.y * NOTE_SPAWN_RADIUS,
  };

  return {
    x: lerp(startPos.x, endPos.x, progress),
    y: lerp(startPos.y, endPos.y, progress),
  };
};

/**
 * クオンタイズされた時間を計算
 */
export const quantizeTime = (
  time: number,
  bpm: number,
  quantize: 4 | 8 | 16 | 32 | "4T" | "8T" | "16T" | "32T",
) => {
  const secondsPerBeat = 60 / bpm;
  
  // 三連符の場合
  if (typeof quantize === "string" && quantize.endsWith("T")) {
    const baseValue = Number.parseInt(quantize);
    // 三連符は通常の音符の2/3の長さなので、3で割る
    const gridInterval = (secondsPerBeat / (baseValue / 4)) / 3;
    return Math.round(time / gridInterval) * gridInterval;
  }
  
  // 通常の音符
  const numericQuantize = quantize as number;
  const gridInterval = secondsPerBeat / (numericQuantize / 4);
  return Math.round(time / gridInterval) * gridInterval;
};

/**
 * 時間を小節:拍:分解能の形式にフォーマット
 */
export const formatTime = (time: number) => {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  const milliseconds = Math.floor((time % 1) * 100);
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${milliseconds.toString().padStart(2, "0")}`;
};
