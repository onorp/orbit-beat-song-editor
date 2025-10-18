import { create } from "zustand";
import type { SongData } from "@/types/song";

export type QuantizeValue = 4 | 8 | 16 | 32 | "4T" | "8T" | "16T" | "32T";

interface EditorState {
  // Song
  song: SongData;

  // Audio
  audioUrl: string | null;
  audioElement: HTMLAudioElement | null;
  isPlaying: boolean;
  currentTime: number;
  volume: number; // 0.0 - 1.0

  // Timeline
  zoomLevel: number; // ピクセル/秒 (50, 100, 200, 400)
  scrollX: number; // 横スクロール位置（秒）
  quantize: QuantizeValue; // 1/4, 1/8, 1/16, 1/32拍

  // Editor
  selectedNoteIndex: number | null;
  currentLane: number; // 0-7
  currentCount: number; // 1-5

  // Actions
  setSong: (song: SongData) => void;
  importSong: (song: SongData) => void;
  setAudio: (url: string, element: HTMLAudioElement) => void;
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  setZoom: (level: number) => void;
  setScroll: (x: number) => void;
  addNote: (time: number, lane: number, count: number) => void;
  deleteNote: (index: number) => void;
  updateNote: (index: number, lane: number, count: number) => void;
  setQuantize: (q: QuantizeValue) => void;
  setCurrentTime: (time: number) => void;
  setSelectedNoteIndex: (index: number | null) => void;
  setCurrentLane: (lane: number) => void;
  setCurrentCount: (count: number) => void;
  updateSongInfo: (
    info: Partial<
      Pick<
        SongData,
        "title" | "artist" | "filePath" | "bpm" | "difficultyLevel"
      >
    >,
  ) => void;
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
  audioElement: null,
  isPlaying: false,
  currentTime: 0,
  volume: 1.0,

  zoomLevel: 100,
  scrollX: 0,
  quantize: 16,

  selectedNoteIndex: null,
  currentLane: 0,
  currentCount: 1,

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

  setAudio: (url, element) => {
    const { volume } = get();
    element.volume = volume;
    set({
      audioUrl: url,
      audioElement: element,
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

  setScroll: (x) => set({ scrollX: x }),

  addNote: (time, lane, count) => {
    const { song } = get();
    const newNote = { time, lane, count };
    set({
      song: {
        ...song,
        notes: [...song.notes, newNote].sort((a, b) => a.time - b.time),
      },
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

  setCurrentLane: (lane) => set({ currentLane: lane }),

  setCurrentCount: (count) => set({ currentCount: count }),

  updateSongInfo: (info) => {
    const { song } = get();
    set({ song: { ...song, ...info } });
  },
}));
