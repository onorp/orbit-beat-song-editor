import {
  BEATS_PER_MEASURE,
  LANE_END_POSITIONS,
  NOTE_SPAWN_RADIUS,
} from "@/constants/lanes";
import type { QuantizeValue } from "@/store/editorStore";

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
 * クオンタイズグリッドの間隔（秒）
 */
export const getGridInterval = (bpm: number, quantize: QuantizeValue) => {
  const secondsPerBeat = 60 / bpm;

  // 三連符の場合
  if (typeof quantize === "string" && quantize.endsWith("T")) {
    const baseValue = Number.parseInt(quantize, 10);
    // 三連符は通常の音符の2/3の長さなので、3で割る
    return secondsPerBeat / (baseValue / 4) / 3;
  }

  return secondsPerBeat / ((quantize as number) / 4);
};

/**
 * クオンタイズされた時間を計算
 */
export const quantizeTime = (
  time: number,
  bpm: number,
  quantize: QuantizeValue,
) => {
  const gridInterval = getGridInterval(bpm, quantize);
  return Math.round(time / gridInterval) * gridInterval;
};

/**
 * 時間を「小節.拍」形式（1始まり）にする
 */
export const formatMeasureBeat = (time: number, bpm: number) => {
  const secondsPerBeat = 60 / bpm;
  const totalBeats = time / secondsPerBeat + 1e-6;
  const measure = Math.floor(totalBeats / BEATS_PER_MEASURE) + 1;
  const beat = Math.floor(totalBeats % BEATS_PER_MEASURE) + 1;
  return `${measure}.${beat}`;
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
