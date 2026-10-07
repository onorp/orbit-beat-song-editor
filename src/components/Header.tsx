"use client";

import { FilePickButton } from "@/components/FilePickButton";
import { Button, Divider } from "@/components/ui";
import { exportSongJson } from "@/lib/exportJson";
import { useEditorStore } from "@/store/editorStore";

export const Header = () => {
  const song = useEditorStore((s) => s.song);
  const audioFileName = useEditorStore((s) => s.audioFileName);
  const notify = useEditorStore((s) => s.notify);

  const handleExport = () => {
    exportSongJson(song);
    notify("success", `「${song.title}.json」を書き出しました`);
  };

  return (
    <header className="h-14 shrink-0 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between gap-4 px-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <div className="size-7 rounded-full border-2 border-cyan-400 grid place-items-center">
            <div className="size-2 rounded-full bg-cyan-400" />
          </div>
          <span className="font-semibold tracking-tight">OrbitBeat Editor</span>
        </div>
        <Divider />
        <div className="min-w-0">
          <div className="text-sm font-medium truncate">
            {song.title}
            <span className="text-zinc-500"> — {song.artist}</span>
          </div>
          <div className="text-[11px] text-zinc-500 truncate">
            {audioFileName ? `♪ ${audioFileName}` : "音楽ファイル未読み込み"}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <FilePickButton kind="audio" variant="ghost">
          {audioFileName ? "音楽を差し替え" : "音楽を読み込む"}
        </FilePickButton>
        <FilePickButton kind="json" variant="ghost">
          譜面JSONを開く
        </FilePickButton>
        <Divider />
        <Button
          variant="primary"
          onClick={handleExport}
          disabled={song.notes.length === 0}
          title={
            song.notes.length === 0 ? "ノーツを1つ以上配置してください" : ""
          }
        >
          JSONを書き出す
        </Button>
      </div>
    </header>
  );
};
