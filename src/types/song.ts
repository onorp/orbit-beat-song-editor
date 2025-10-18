/**
 * ノーツデータ（Unityと同一）
 */
export interface Note {
  time: number; // 判定タイミング（秒）
  lane: number; // レーン番号 (0-7)
  count: number; // 同時押しボタン数 (1-5)
}

/**
 * 楽曲データ（Unityと同一）
 */
export interface SongData {
  title: string;
  artist: string;
  filePath: string; // "Songs/filename" (拡張子なし)
  duration: number; // 秒
  bpm: number;
  difficultyLevel: number; // 1-10
  notes: Note[];
}
