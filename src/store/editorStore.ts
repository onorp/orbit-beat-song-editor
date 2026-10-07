import { create } from "zustand";
import { ZOOM_LEVELS } from "@/constants/lanes";
import type { SongData } from "@/types/song";

export type QuantizeValue = 4 | 8 | 16 | 32 | "4T" | "8T" | "16T" | "32T";

export interface Notice {
  id: number;
  kind: "success" | "error";
  text: string;
}

interface EditorState {
  // Song
  song: SongData;

  // Audio
  audioUrl: string | null;
  audioFileName: string | null;
  audioElement: HTMLAudioElement | null;
  isPlaying: boolean;
  currentTime: number;
  volume: number; // 0.0 - 1.0

  // Timeline
  zoomLevel: number; // ピクセル/秒
  scrollX: number; // 横スクロール位置（秒）
  quantize: QuantizeValue;

  // Editor
  selectedNoteIndex: number | null;
  currentCount: number; // 1-5

  notice: Notice | null;

  // Actions
  setSong: (song: SongData) => void;
  importSong: (song: SongData) => void;
  setAudio: (url: string, element: HTMLAudioElement, fileName: string) => void;
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  setZoom: (level: number) => void;
  stepZoom: (direction: 1 | -1) => void;
  setScroll: (x: number) => void;
  addNote: (time: number, lane: number, count: number) => void;
  deleteNote: (index: number) => void;
  updateNote: (index: number, lane: number, count: number) => void;
  setQuantize: (q: QuantizeValue) => void;
  setCurrentTime: (time: number) => void;
  setSelectedNoteIndex: (index: number | null) => void;
  setCurrentCount: (count: number) => void;
  updateSongInfo: (
    info: Partial<
      Pick<
        SongData,
        "title" | "artist" | "filePath" | "bpm" | "difficultyLevel"
      >
    >,
  ) => void;
  notify: (kind: Notice["kind"], text: string) => void;
  clearNotice: () => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  // Initial state
  song: {
    title: "Untitled",
    artist: "Unknown",
    filePath: "Songs/untitled",
    duration: 0,
    bpm: 120,
    difficultyLevel: 5,
    notes: [],
  },

  audioUrl: null,
  audioFileName: null,
  audioElement: null,
  isPlaying: false,
  currentTime: 0,
  volume: 1.0,

  zoomLevel: 100,
  scrollX: 0,
  quantize: 16,

  selectedNoteIndex: null,
  currentCount: 1,

  notice: null,

  // Actions
  setSong: (song) => set({ song }),

  importSong: (song) => {
    const { audioElement } = get();
    // オーディオが読み込まれている場合は、durationを保持
    const duration = audioElement?.duration || song.duration;
    set({
      song: {
        ...song,
        duration,
        notes: [...song.notes].sort((a, b) => a.time - b.time),
      },
      selectedNoteIndex: null,
    });
  },

  setAudio: (url, element, fileName) => {
    const { volume, audioElement: prev, audioUrl: prevUrl } = get();
    if (prev) prev.pause();
    if (prevUrl) URL.revokeObjectURL(prevUrl);
    element.volume = volume;
    set({
      audioUrl: url,
      audioFileName: fileName,
      audioElement: element,
      isPlaying: false,
      currentTime: 0,
      scrollX: 0,
      song: { ...get().song, duration: element.duration },
    });
  },

  play: () => {
    const { audioElement } = get();
    if (audioElement) {
      audioElement.play();
      set({ isPlaying: true });
    }
  },

  pause: () => {
    const { audioElement } = get();
    if (audioElement) {
      audioElement.pause();
      set({ isPlaying: false });
    }
  },

  togglePlay: () => {
    if (get().isPlaying) get().pause();
    else get().play();
  },

  seek: (time) => {
    const { audioElement } = get();
    if (audioElement) {
      audioElement.currentTime = Math.max(
        0,
        Math.min(time, audioElement.duration),
      );
      set({ currentTime: audioElement.currentTime });
    }
  },

  setVolume: (volume) => {
    const { audioElement } = get();
    const clampedVolume = Math.max(0, Math.min(1, volume));
    if (audioElement) {
      audioElement.volume = clampedVolume;
    }
    set({ volume: clampedVolume });
  },

  setZoom: (level) => set({ zoomLevel: level }),

  stepZoom: (direction) => {
    const { zoomLevel } = get();
    const levels: readonly number[] = ZOOM_LEVELS;
    const next = levels[levels.indexOf(zoomLevel) + direction];
    if (next !== undefined) set({ zoomLevel: next });
  },

  setScroll: (x) => set({ scrollX: x }),

  addNote: (time, lane, count) => {
    const { song } = get();
    const newNote = { time, lane, count };
    set({
      song: {
        ...song,
        notes: [...song.notes, newNote].sort((a, b) => a.time - b.time),
      },
      selectedNoteIndex: null,
    });
  },

  deleteNote: (index) => {
    const { song } = get();
    set({
      song: {
        ...song,
        notes: song.notes.filter((_, i) => i !== index),
      },
      selectedNoteIndex: null,
    });
  },

  updateNote: (index, lane, count) => {
    const { song } = get();
    const updatedNotes = [...song.notes];
    updatedNotes[index] = { ...updatedNotes[index], lane, count };
    set({
      song: {
        ...song,
        notes: updatedNotes.sort((a, b) => a.time - b.time),
      },
    });
  },

  setQuantize: (q) => set({ quantize: q }),

  setCurrentTime: (time) => set({ currentTime: time }),

  setSelectedNoteIndex: (index) => set({ selectedNoteIndex: index }),

  setCurrentCount: (count) => set({ currentCount: count }),

  updateSongInfo: (info) => {
    const { song } = get();
    set({ song: { ...song, ...info } });
  },

  notify: (kind, text) => set({ notice: { id: Date.now(), kind, text } }),

  clearNotice: () => set({ notice: null }),
}));
