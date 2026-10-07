export const LANE_ANGLES = [90, 45, 0, 315, 270, 225, 180, 135] as const;

export const LANE_COLORS = [
  "#FF6B6B",
  "#FFA06B",
  "#FFD66B",
  "#B6FF6B",
  "#6BFF9A",
  "#6BC8FF",
  "#6B8CFF",
  "#A06BFF",
] as const;

// ゲーム画面上の方向（時計の向き）
export const LANE_LABELS = [
  { arrow: "↑", clock: "12時" },
  { arrow: "↗", clock: "1時半" },
  { arrow: "→", clock: "3時" },
  { arrow: "↘", clock: "4時半" },
  { arrow: "↓", clock: "6時" },
  { arrow: "↙", clock: "7時半" },
  { arrow: "←", clock: "9時" },
  { arrow: "↖", clock: "10時半" },
] as const;

export const COUNT_COLORS = [
  "#FFFFFF", // 1
  "#00D9FF", // 2
  "#00FF85", // 3
  "#FFD700", // 4
  "#FF00FF", // 5
] as const;

// Unityと同じ
export const LANE_END_POSITIONS = [
  { x: 0, y: 1.1 }, // Lane 0 - 12時
  { x: 0.9, y: 0.75 }, // Lane 1 - 1:30
  { x: 1.25, y: -0.15 }, // Lane 2 - 3時
  { x: 0.9, y: -1 }, // Lane 3 - 4:30
  { x: 0, y: -1.4 }, // Lane 4 - 6時
  { x: -0.9, y: -1 }, // Lane 5 - 7:30
  { x: -1.25, y: -0.15 }, // Lane 6 - 9時
  { x: -0.9, y: 0.75 }, // Lane 7 - 10:30
] as const;

export const NOTE_TRAVEL_TIME = 1.5;
export const NOTE_SPAWN_RADIUS = 5.0;

export const LANE_COUNT = 8;
export const MAX_COUNT = 5;
export const BEATS_PER_MEASURE = 4;

// ピクセル/秒
export const ZOOM_LEVELS = [25, 50, 100, 200, 400, 800] as const;

// タイムライン左のレーン見出し幅（ルーラーと揃える）
export const LANE_GUTTER_WIDTH = 72;
