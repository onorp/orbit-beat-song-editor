import type { SongData } from "@/types/song";

export const exportSongJson = (song: SongData) => {
  // ノーツを時間順にソート
  const sortedNotes = [...song.notes]
    .sort((a, b) => a.time - b.time)
    .map((note) => ({
      time: note.time,
      lane: note.lane,
      count: note.count,
      // duration は含めない
    }));

  const exportData: SongData = {
    ...song,
    notes: sortedNotes,
  };

  const json = JSON.stringify(exportData, null, 2);

  // ダウンロード
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${song.title}.json`;
  a.click();
  URL.revokeObjectURL(url);
};
