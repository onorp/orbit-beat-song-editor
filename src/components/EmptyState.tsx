"use client";

import { FilePickButton } from "@/components/FilePickButton";

const STEPS = [
  { title: "音楽を読み込む", body: "MP3 / WAV などの音源を読み込みます" },
  {
    title: "曲情報とBPMを設定",
    body: "右パネルでBPMを合わせるとグリッドが揃います",
  },
  { title: "ノーツを配置", body: "タイムラインをクリックして配置します" },
  { title: "JSONを書き出す", body: "右上のボタンからUnity用JSONを保存します" },
];

export const EmptyState = () => (
  <div className="absolute inset-0 grid place-items-center p-6 bg-zinc-950/80">
    <div className="w-full max-w-lg rounded-xl border-2 border-dashed border-zinc-700 bg-zinc-900/80 p-8 text-center">
      <div className="mx-auto mb-4 size-12 rounded-full border-2 border-cyan-400 grid place-items-center">
        <div className="size-3 rounded-full bg-cyan-400" />
      </div>
      <h2 className="text-lg font-semibold">
        はじめに音楽ファイルを読み込んでください
      </h2>
      <p className="mt-1 text-sm text-zinc-400">
        ここにファイルをドラッグ＆ドロップしても読み込めます
      </p>

      <div className="mt-5 flex justify-center gap-2">
        <FilePickButton kind="audio" variant="primary">
          音楽ファイルを選択
        </FilePickButton>
        <FilePickButton kind="json">既存の譜面JSONを開く</FilePickButton>
      </div>

      <ol className="mt-8 grid grid-cols-2 gap-3 text-left">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            className="flex gap-3 rounded-lg bg-zinc-950/60 border border-zinc-800 p-3"
          >
            <span className="size-5 shrink-0 rounded-full bg-zinc-800 text-[11px] font-bold grid place-items-center text-cyan-300">
              {i + 1}
            </span>
            <div>
              <div className="text-sm font-medium">{step.title}</div>
              <div className="text-xs text-zinc-500">{step.body}</div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </div>
);
