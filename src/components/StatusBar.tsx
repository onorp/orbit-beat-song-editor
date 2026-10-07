import { Kbd } from "@/components/ui";

const HINTS: { keys: string[]; label: string }[] = [
  { keys: ["左クリック"], label: "配置 / 選択" },
  { keys: ["右ドラッグ"], label: "なぞって削除" },
  { keys: ["Space"], label: "再生 / 停止" },
  { keys: ["1", "〜", "5"], label: "同時押し数" },
  { keys: ["←", "→"], label: "1拍移動（Shiftで1小節）" },
  { keys: ["Del"], label: "選択ノーツ削除" },
  { keys: ["ホイール"], label: "スクロール" },
  { keys: ["⌘/Ctrl", "+ホイール"], label: "ズーム" },
];

export const StatusBar = () => (
  <footer className="h-8 shrink-0 bg-zinc-900 border-t border-zinc-800 px-4 flex items-center gap-5 overflow-x-auto text-[11px] text-zinc-500 whitespace-nowrap">
    {HINTS.map((hint) => (
      <span key={hint.label} className="flex items-center gap-1">
        {hint.keys.map((key) =>
          key === "〜" || key.startsWith("+") ? (
            <span key={key}>{key}</span>
          ) : (
            <Kbd key={key}>{key}</Kbd>
          ),
        )}
        <span className="ml-0.5">{hint.label}</span>
      </span>
    ))}
  </footer>
);
