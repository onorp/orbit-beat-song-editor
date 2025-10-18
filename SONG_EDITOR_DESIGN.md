# OrbitBeat ノーツエディタ 設計書

## 概要

UnityのOrbitBeatリズムゲーム用の楽曲JSON生成エディタ。
シンプルで実用的、Unityゲームと完全互換。

---

## ノーツの動作仕様（Unityコードより）

### 移動パラメータ
```typescript
const NOTE_TRAVEL_TIME = 1.5; // 秒（ノーツの移動時間）
const NOTE_SPAWN_RADIUS = 5.0; // スポーン位置の半径
```

### レーン終了位置（判定ライン）
```typescript
const LANE_END_POSITIONS = [
  { x: 0,     y: 1.1  },   // Lane 0: 12時
  { x: 0.9,   y: 0.75 },   // Lane 1: 1:30
  { x: 1.25,  y: -0.15 },  // Lane 2: 3時
  { x: 0.9,   y: -1   },   // Lane 3: 4:30
  { x: 0,     y: -1.4 },   // Lane 4: 6時
  { x: -0.9,  y: -1   },   // Lane 5: 7:30
  { x: -1.25, y: -0.15 },  // Lane 6: 9時
  { x: -0.9,  y: 0.75 }    // Lane 7: 10:30
];
```

### ノーツ移動ロジック
```typescript
// 1. スポーンタイミング
spawnTime = note.time - NOTE_TRAVEL_TIME; // 判定時刻の1.5秒前

// 2. 開始位置（放射状の外側）
startPosition = normalize(endPosition) * NOTE_SPAWN_RADIUS;

// 3. 移動（毎フレーム更新）
timeUntilJudgement = note.time - currentTime;
progress = 1.0 - (timeUntilJudgement / NOTE_TRAVEL_TIME); // 0.0 → 1.0
currentPosition = lerp(startPosition, endPosition, progress);

// つまり: 外側から判定ラインへ放射状に移動
```

---

## データ型定義

```typescript
// types/song.ts

/**
 * ノーツデータ（Unityと同一）
 */
export interface Note {
  time: number;   // 判定タイミング（秒）
  lane: number;   // レーン番号 (0-7)
  count: number;  // 同時押しボタン数 (1-5)
  // duration は未使用なので削除
}

/**
 * 楽曲データ（Unityと同一）
 */
export interface SongData {
  title: string;
  artist: string;
  filePath: string;       // "Songs/filename" (拡張子なし)
  duration: number;       // 秒
  bpm: number;
  difficultyLevel: number; // 1-10
  notes: Note[];
}
```

---

## 必須機能

### 1. タイムライン編集
- ✅ BPM準拠の小節表示
- ✅ クオンタイズグリッド（1/4, 1/8, 1/16, 1/32拍）
- ✅ **ズーム機能**（拡大・縮小）
- ✅ シークバー（音楽同期）
- ✅ **小節クリックでシーク**
- ✅ 左クリックでノーツ配置
- ✅ 右クリック長押し+ドラッグで連続削除
- ✅ ノーツクリックでLane/Count変更

### 2. プレビュー
- ✅ 8レーン放射状表示
- ✅ ノーツ降下アニメーション（1.5秒移動）
- ✅ 判定ライン表示

### 3. JSONエクスポート
- ✅ Song形式のJSON出力
- ✅ ダウンロード機能

---

## UI設計

```
┌────────────────────────────────────────────────────┐
│ Header (60px)                                      │
│  [曲情報] [エクスポート] [プレビュー]              │
├────────────────────────────────────────────────────┤
│ 小節ルーラー (30px) - クリックでシーク              │
│  | 1 | 2 | 3 | 4 | 5 | 6 | ...                    │
├────────────────────────────────────────────────────┤
│                                                    │
│  Timeline Canvas (8レーン)                         │
│  ┌──────────────────────────────────────────────┐ │
│  │ Lane0 [━━━●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━] │ │
│  │ Lane1 [━━━━━━━━━●━━━━━━━━━━━━━━━━━━━━━━━] │ │
│  │ Lane2 [━━━━━━━━━━━━━━━━━━━●━━━━━━━━━━━━━] │ │
│  │  ...                                         │ │
│  │ Lane7 [━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━] │ │
│  │       ↑再生ヘッド                            │ │
│  └──────────────────────────────────────────────┘ │
│                                                    │
├────────────────────────────────────────────────────┤
│ Controls (100px)                                   │
│  [▶] [━━━━━━━━━━━━] 00:15.00 / 03:00.00          │
│  クオンタイズ: [1/16▼] ズーム: [-][100%][+]       │
│  現在設定: Lane[0] Count[1]                        │
└────────────────────────────────────────────────────┘
```

---

## ディレクトリ構造

```
orbitbeat-editor/
├── app/
│   ├── page.tsx              # メインエディタ
│   └── layout.tsx
├── components/
│   ├── Timeline/
│   │   ├── Timeline.tsx      # タイムライン本体
│   │   ├── MeasureRuler.tsx  # 小節ルーラー
│   │   ├── LaneGrid.tsx      # レーングリッド
│   │   └── NoteItem.tsx      # ノーツ描画
│   ├── Controls.tsx          # 再生コントロール
│   ├── NoteModal.tsx         # ノーツ編集モーダル
│   ├── PreviewModal.tsx      # プレビューモーダル
│   └── SongInfoModal.tsx     # 曲情報モーダル
├── lib/
│   ├── audioPlayer.ts        # Web Audio API
│   ├── noteUtils.ts          # ノーツ計算
│   └── exportJson.ts         # JSON出力
├── types/
│   └── song.ts
└── constants/
    └── lanes.ts
```

---

## 技術スタック

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "zustand": "^4.4.0",
    "tailwindcss": "^3.4.0"
  }
}
```

---

## 状態管理（Zustand）

```typescript
// store/editorStore.ts

interface EditorState {
  // Song
  song: SongData;
  
  // Audio
  audioUrl: string | null;
  audioElement: HTMLAudioElement | null;
  isPlaying: boolean;
  currentTime: number;
  
  // Timeline
  zoomLevel: number;        // ピクセル/秒 (50, 100, 200, 400)
  scrollX: number;          // 横スクロール位置（秒）
  quantize: 4 | 8 | 16 | 32; // 1/4, 1/8, 1/16, 1/32拍
  
  // Editor
  selectedNoteIndex: number | null;
  currentLane: number;      // 0-7
  currentCount: number;     // 1-5
  
  // Actions
  setSong: (song: SongData) => void;
  setAudio: (url: string, element: HTMLAudioElement) => void;
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  setZoom: (level: number) => void;
  setScroll: (x: number) => void;
  addNote: (time: number, lane: number, count: number) => void;
  deleteNote: (index: number) => void;
  updateNote: (index: number, lane: number, count: number) => void;
  setQuantize: (q: 4 | 8 | 16 | 32) => void;
}
```

---

## 主要機能実装

### 1. 小節ルーラー（クリックでシーク）

```typescript
// components/Timeline/MeasureRuler.tsx

const MeasureRuler = () => {
  const { song, zoomLevel, scrollX, seek } = useEditorStore();
  
  // BPMから小節の秒数を計算
  const beatsPerMeasure = 4; // 4/4拍子
  const secondsPerBeat = 60 / song.bpm;
  const secondsPerMeasure = secondsPerBeat * beatsPerMeasure;
  
  const handleClick = (e: MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    
    // クリック位置 → 時間に変換
    const time = (x / zoomLevel) + scrollX;
    seek(time);
  };
  
  return (
    <div className="ruler" onClick={handleClick}>
      {Array.from({ length: Math.ceil(song.duration / secondsPerMeasure) }).map((_, i) => {
        const measureTime = i * secondsPerMeasure;
        const x = (measureTime - scrollX) * zoomLevel;
        
        return (
          <div key={i} className="measure-mark" style={{ left: x }}>
            {i + 1}
          </div>
        );
      })}
    </div>
  );
};
```

### 2. ズーム機能

```typescript
// Zoomレベル
const ZOOM_LEVELS = [50, 100, 200, 400]; // px/秒

const handleZoomIn = () => {
  const currentIndex = ZOOM_LEVELS.indexOf(zoomLevel);
  if (currentIndex < ZOOM_LEVELS.length - 1) {
    setZoom(ZOOM_LEVELS[currentIndex + 1]);
  }
};

const handleZoomOut = () => {
  const currentIndex = ZOOM_LEVELS.indexOf(zoomLevel);
  if (currentIndex > 0) {
    setZoom(ZOOM_LEVELS[currentIndex - 1]);
  }
};

// ホイールでもズーム可能
const handleWheel = (e: WheelEvent) => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
    if (e.deltaY < 0) {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  }
};
```

### 3. タイムライン描画（Canvas）

```typescript
// components/Timeline/Timeline.tsx

const Timeline = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { song, currentTime, zoomLevel, scrollX, quantize } = useEditorStore();
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 1. クオンタイズグリッド描画
    drawQuantizeGrid(ctx, song.bpm, quantize, zoomLevel, scrollX);
    
    // 2. レーンライン描画
    drawLanes(ctx);
    
    // 3. ノーツ描画
    song.notes.forEach((note, index) => {
      drawNote(ctx, note, index, zoomLevel, scrollX);
    });
    
    // 4. 再生ヘッド描画
    drawPlayhead(ctx, currentTime, zoomLevel, scrollX);
    
  }, [song, currentTime, zoomLevel, scrollX, quantize]);
  
  return (
    <canvas
      ref={canvasRef}
      onClick={handleClick}
      onContextMenu={handleRightClick}
      onWheel={handleWheel}
    />
  );
};

// クオンタイズグリッド
const drawQuantizeGrid = (ctx, bpm, quantize, zoom, scroll) => {
  const secondsPerBeat = 60 / bpm;
  const gridInterval = secondsPerBeat / (quantize / 4);
  
  for (let time = 0; time < song.duration; time += gridInterval) {
    const x = (time - scroll) * zoom;
    if (x < 0 || x > canvas.width) continue;
    
    ctx.strokeStyle = '#404040';
    ctx.lineWidth = time % secondsPerBeat === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
};

// ノーツ描画
const drawNote = (ctx, note, index, zoom, scroll) => {
  const x = (note.time - scroll) * zoom;
  const laneHeight = canvas.height / 8;
  const y = note.lane * laneHeight + laneHeight / 2;
  
  // 選択中は強調
  const isSelected = index === selectedNoteIndex;
  
  ctx.fillStyle = COUNT_COLORS[note.count - 1];
  ctx.strokeStyle = isSelected ? '#FFFFFF' : LANE_COLORS[note.lane];
  ctx.lineWidth = isSelected ? 3 : 1;
  
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
};
```

### 4. プレビュー（Unityと同じ動き）

```typescript
// components/PreviewModal.tsx

const PreviewModal = () => {
  const { song, currentTime } = useEditorStore();
  
  // 表示するノーツ（判定時刻の1.5秒前〜判定後）
  const visibleNotes = song.notes.filter(note => {
    const diff = note.time - currentTime;
    return diff >= -0.15 && diff <= 1.5; // Unityと同じ
  });
  
  return (
    <div className="preview-container">
      {/* 中心の判定エリア */}
      <div className="judgement-area">
        {LANE_END_POSITIONS.map((pos, lane) => (
          <div
            key={lane}
            className="judgement-line"
            style={{
              left: `calc(50% + ${pos.x * 50}px)`,
              top: `calc(50% - ${pos.y * 50}px)`
            }}
          />
        ))}
      </div>
      
      {/* ノーツ */}
      {visibleNotes.map(note => {
        // Unityと同じ位置計算
        const timeUntilJudgement = note.time - currentTime;
        const progress = 1.0 - (timeUntilJudgement / 1.5);
        
        const endPos = LANE_END_POSITIONS[note.lane];
        const startPos = {
          x: normalize(endPos).x * 5.0,
          y: normalize(endPos).y * 5.0
        };
        
        const currentPos = {
          x: lerp(startPos.x, endPos.x, progress),
          y: lerp(startPos.y, endPos.y, progress)
        };
        
        return (
          <div
            key={note.time}
            className="note"
            style={{
              left: `calc(50% + ${currentPos.x * 50}px)`,
              top: `calc(50% - ${currentPos.y * 50}px)`,
              backgroundColor: COUNT_COLORS[note.count - 1]
            }}
          />
        );
      })}
    </div>
  );
};
```

### 5. JSONエクスポート

```typescript
// lib/exportJson.ts

export const exportSongJson = (song: SongData) => {
  // ノーツを時間順にソート
  const sortedNotes = [...song.notes]
    .sort((a, b) => a.time - b.time)
    .map(note => ({
      time: note.time,
      lane: note.lane,
      count: note.count
      // duration は含めない
    }));
  
  const exportData: SongData = {
    ...song,
    notes: sortedNotes
  };
  
  const json = JSON.stringify(exportData, null, 2);
  
  // ダウンロード
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${song.title}.json`;
  a.click();
  URL.revokeObjectURL(url);
};
```

---

## 操作方法

### タイムライン

| 操作 | 機能 |
|------|------|
| **小節クリック** | その位置にシーク |
| **左クリック** | ノーツ配置（現在のLane/Count） |
| **右クリック長押し** | 削除モード |
| **ノーツクリック** | Lane/Count編集 |
| **ホイール** | 横スクロール |
| **Ctrl+ホイール** | ズーム |

### ショートカット

| キー | 機能 |
|------|------|
| `Space` | 再生/一時停止 |
| `+` | ズームイン |
| `-` | ズームアウト |

---

## レーン・カウント定義

```typescript
// constants/lanes.ts

export const LANE_ANGLES = [
  90, 45, 0, 315, 270, 225, 180, 135
] as const;

export const LANE_COLORS = [
  '#FF6B6B', '#FFA06B', '#FFD66B', '#B6FF6B',
  '#6BFF9A', '#6BC8FF', '#6B8CFF', '#A06BFF'
] as const;

export const COUNT_COLORS = [
  '#FFFFFF', // 1
  '#00D9FF', // 2
  '#00FF85', // 3
  '#FFD700', // 4
  '#FF00FF'  // 5
] as const;

// Unityと同じ
export const LANE_END_POSITIONS = [
  { x: 0,     y: 1.1  },   // Lane 0
  { x: 0.9,   y: 0.75 },   // Lane 1
  { x: 1.25,  y: -0.15 },  // Lane 2
  { x: 0.9,   y: -1   },   // Lane 3
  { x: 0,     y: -1.4 },   // Lane 4
  { x: -0.9,  y: -1   },   // Lane 5
  { x: -1.25, y: -0.15 },  // Lane 6
  { x: -0.9,  y: 0.75 }    // Lane 7
] as const;

export const NOTE_TRAVEL_TIME = 1.5;
export const NOTE_SPAWN_RADIUS = 5.0;
```

---

## 実装計画

### Phase 1: 基礎
- [ ] Next.jsプロジェクト作成
- [ ] 型定義
- [ ] Zustandストア
- [ ] 基本UI
- [ ] オーディオアップロード・再生

### Phase 2: タイムライン
- [ ] Canvas描画
- [ ] 小節ルーラー（クリックでシーク）
- [ ] ズーム機能
- [ ] クオンタイズグリッド
- [ ] ノーツ配置・削除・編集

### Phase 3: 完成
- [ ] プレビュー機能（Unityと同じ動き）
- [ ] JSONエクスポート
- [ ] 曲情報編集
- [ ] バグ修正・調整

---

## まとめ

**Unityコードを正確に理解した設計:**

1. ✅ ノーツは判定時刻の1.5秒前から降下
2. ✅ 放射状の外側（半径5.0）から判定ラインへ移動
3. ✅ 8レーン × 5カウント
4. ✅ duration フィールドは削除
5. ✅ ズーム機能（50/100/200/400 px/秒）
6. ✅ 小節クリックでシーク
7. ✅ プレビューはUnityと同じ動作を再現
