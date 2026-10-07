import { importSongJson } from "@/lib/importJson";
import { useEditorStore } from "@/store/editorStore";

const DEFAULT_TITLE = "Untitled";
const DEFAULT_FILE_PATH = "Songs/untitled";

export const loadAudioFile = (file: File) => {
  const url = URL.createObjectURL(file);
  const audio = new Audio(url);

  audio.addEventListener("loadedmetadata", () => {
    const store = useEditorStore.getState();
    store.setAudio(url, audio, file.name);

    // 曲情報が初期値のままならファイル名から埋める
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const { song } = useEditorStore.getState();
    store.updateSongInfo({
      title: song.title === DEFAULT_TITLE ? baseName : song.title,
      filePath:
        song.filePath === DEFAULT_FILE_PATH
          ? `Songs/${baseName}`
          : song.filePath,
    });
    store.notify("success", `音楽「${file.name}」を読み込みました`);
  });

  audio.addEventListener("error", () => {
    URL.revokeObjectURL(url);
    useEditorStore
      .getState()
      .notify("error", "音楽ファイルを読み込めませんでした");
  });
};

export const loadSongJsonFile = async (file: File) => {
  const store = useEditorStore.getState();
  try {
    const songData = await importSongJson(file);
    store.importSong(songData);
    store.notify(
      "success",
      `譜面「${songData.title}」を読み込みました（${songData.notes.length}ノーツ）`,
    );
  } catch (error) {
    store.notify(
      "error",
      error instanceof Error ? error.message : "インポートに失敗しました",
    );
  }
};

export const loadDroppedFile = (file: File) => {
  if (file.type.startsWith("audio/")) {
    loadAudioFile(file);
  } else if (file.type === "application/json" || file.name.endsWith(".json")) {
    loadSongJsonFile(file);
  } else {
    useEditorStore
      .getState()
      .notify("error", "音楽ファイルかJSONファイルをドロップしてください");
  }
};
