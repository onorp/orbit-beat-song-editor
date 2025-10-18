import type { SongData } from "@/types/song";

/**
 * JSONファイルからSongDataをインポートする
 */
export const importSongJson = (file: File): Promise<SongData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const data = JSON.parse(text) as SongData;

        // バリデーション
        if (!validateSongData(data)) {
          reject(new Error("無効なJSONフォーマットです"));
          return;
        }

        resolve(data);
      } catch (error) {
        reject(new Error("JSONの解析に失敗しました"));
      }
    };

    reader.onerror = () => {
      reject(new Error("ファイルの読み込みに失敗しました"));
    };

    reader.readAsText(file);
  });
};

/**
 * SongDataの基本的なバリデーション
 */
const validateSongData = (data: unknown): data is SongData => {
  if (typeof data !== "object" || data === null) return false;

  const song = data as Partial<SongData>;

  // 必須フィールドのチェック
  if (typeof song.title !== "string") return false;
  if (typeof song.artist !== "string") return false;
  if (typeof song.filePath !== "string") return false;
  if (typeof song.duration !== "number" || song.duration < 0) return false;
  if (typeof song.bpm !== "number" || song.bpm <= 0) return false;
  if (
    typeof song.difficultyLevel !== "number" ||
    song.difficultyLevel < 1 ||
    song.difficultyLevel > 10
  )
    return false;

  // ノーツのバリデーション
  if (!Array.isArray(song.notes)) return false;

  for (const note of song.notes) {
    if (typeof note.time !== "number" || note.time < 0) return false;
    if (
      typeof note.lane !== "number" ||
      note.lane < 0 ||
      note.lane > 7 ||
      !Number.isInteger(note.lane)
    )
      return false;
    if (
      typeof note.count !== "number" ||
      note.count < 1 ||
      note.count > 5 ||
      !Number.isInteger(note.count)
    )
      return false;
  }

  return true;
};
