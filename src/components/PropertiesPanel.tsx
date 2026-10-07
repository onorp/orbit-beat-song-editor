"use client";

import { useEffect, useState } from "react";
import { LanePicker } from "@/components/LanePicker";
import { PreviewCanvas } from "@/components/PreviewCanvas";
import { Button, inputClass, Kbd, SectionTitle } from "@/components/ui";
import { COUNT_COLORS, LANE_LABELS, MAX_COUNT } from "@/constants/lanes";
import { formatMeasureBeat, formatTime } from "@/lib/noteUtils";
import { useEditorStore } from "@/store/editorStore";

const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  // biome-ignore lint/a11y/noLabelWithoutControl: 子要素に入力を含む
  <label className="block">
    <span className="flex items-baseline justify-between mb-1">
      <span className="text-xs text-zinc-300">{label}</span>
      {hint && <span className="text-[10px] text-zinc-500">{hint}</span>}
    </span>
    {children}
  </label>
);

/**
 * 入力途中（"12." など）を壊さず、有効な値になった時点で反映する数値入力
 */
const NumberInput = ({
  value,
  onCommit,
  parse,
  isValid,
  ...props
}: {
  value: number;
  onCommit: (value: number) => void;
  parse: (raw: string) => number;
  isValid: (value: number) => boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value">) => {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft((prev) => (parse(prev) === value ? prev : String(value)));
  }, [value, parse]);

  return (
    <input
      type="number"
      className={inputClass}
      value={draft}
      onChange={(e) => {
        setDraft(e.target.value);
        const parsed = parse(e.target.value);
        if (isValid(parsed)) onCommit(parsed);
      }}
      onBlur={() => setDraft(String(value))}
      {...props}
    />
  );
};

const parseFloatValue = (raw: string) => Number.parseFloat(raw);
const isValidBpm = (v: number) => Number.isFinite(v) && v > 0 && v <= 999;

const SelectedNoteSection = () => {
  const song = useEditorStore((s) => s.song);
  const selectedNoteIndex = useEditorStore((s) => s.selectedNoteIndex);
  const { updateNote, deleteNote } = useEditorStore.getState();

  const note =
    selectedNoteIndex !== null ? song.notes[selectedNoteIndex] : null;

  if (selectedNoteIndex === null || !note) {
    return (
      <section>
        <SectionTitle>選択中のノーツ</SectionTitle>
        <p className="rounded-lg border border-dashed border-zinc-800 px-3 py-4 text-center text-xs text-zinc-500">
          タイムライン上のノーツをクリックすると
          <br />
          ここでレーンと同時押し数を変更できます
        </p>
      </section>
    );
  }

  return (
    <section>
      <SectionTitle
        aside={
          <span className="font-mono text-[11px] text-zinc-400">
            {formatTime(note.time)} · 小節{" "}
            {formatMeasureBeat(note.time, song.bpm)}
          </span>
        }
      >
        選択中のノーツ
      </SectionTitle>

      <div className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3 space-y-4">
        <div>
          <div className="text-xs text-zinc-400 mb-1">
            レーン {note.lane}（{LANE_LABELS[note.lane].clock}）
          </div>
          <LanePicker
            value={note.lane}
            onChange={(lane) => updateNote(selectedNoteIndex, lane, note.count)}
          />
        </div>

        <div>
          <div className="text-xs text-zinc-400 mb-2">同時押し数</div>
          <div className="grid grid-cols-5 gap-1.5">
            {Array.from({ length: MAX_COUNT }, (_, i) => {
              const count = i + 1;
              const active = note.count === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() =>
                    updateNote(selectedNoteIndex, note.lane, count)
                  }
                  className={`h-9 rounded-md text-sm font-bold text-zinc-950 transition-all ${
                    active
                      ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-900"
                      : "opacity-35 hover:opacity-80"
                  }`}
                  style={{ backgroundColor: COUNT_COLORS[i] }}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>

        <Button
          variant="danger"
          className="w-full"
          onClick={() => deleteNote(selectedNoteIndex)}
        >
          このノーツを削除 <Kbd>Del</Kbd>
        </Button>
      </div>
    </section>
  );
};

const SongInfoSection = () => {
  const song = useEditorStore((s) => s.song);
  const updateSongInfo = useEditorStore((s) => s.updateSongInfo);

  return (
    <section>
      <SectionTitle
        aside={
          <span className="text-[10px] text-zinc-500">入力すると即反映</span>
        }
      >
        曲情報
      </SectionTitle>
      <div className="space-y-3">
        <Field label="タイトル">
          <input
            type="text"
            className={inputClass}
            value={song.title}
            onChange={(e) => updateSongInfo({ title: e.target.value })}
          />
        </Field>
        <Field label="アーティスト">
          <input
            type="text"
            className={inputClass}
            value={song.artist}
            onChange={(e) => updateSongInfo({ artist: e.target.value })}
          />
        </Field>
        <Field label="ファイルパス" hint="Unity側のパス（拡張子なし）">
          <input
            type="text"
            className={`${inputClass} font-mono`}
            value={song.filePath}
            placeholder="Songs/filename"
            onChange={(e) => updateSongInfo({ filePath: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="BPM" hint="グリッドの基準">
            <NumberInput
              value={song.bpm}
              parse={parseFloatValue}
              isValid={isValidBpm}
              onCommit={(bpm) => updateSongInfo({ bpm })}
              min={1}
              step={0.1}
            />
          </Field>
          <Field label="曲の長さ">
            <div
              className={`${inputClass} flex items-center font-mono text-zinc-400`}
            >
              {formatTime(song.duration)}
            </div>
          </Field>
        </div>
        <Field label="難易度" hint={`${song.difficultyLevel} / 10`}>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={song.difficultyLevel}
            onChange={(e) =>
              updateSongInfo({
                difficultyLevel: Number.parseInt(e.target.value, 10),
              })
            }
            className="w-full accent-cyan-500"
          />
        </Field>
      </div>
    </section>
  );
};

export const PropertiesPanel = () => (
  <aside className="w-[340px] shrink-0 bg-zinc-900 border-l border-zinc-800 overflow-y-auto">
    <div className="p-4 space-y-6">
      <section>
        <SectionTitle
          aside={
            <span className="text-[10px] text-zinc-500">
              ゲーム画面と同じ動き
            </span>
          }
        >
          プレビュー
        </SectionTitle>
        <PreviewCanvas />
      </section>
      <SelectedNoteSection />
      <SongInfoSection />
    </div>
  </aside>
);
