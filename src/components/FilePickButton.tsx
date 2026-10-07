"use client";

import { type ComponentProps, useRef } from "react";
import { Button } from "@/components/ui";
import { loadAudioFile, loadSongJsonFile } from "@/lib/fileLoaders";

interface FilePickButtonProps
  extends Omit<ComponentProps<typeof Button>, "onClick"> {
  kind: "audio" | "json";
}

export const FilePickButton = ({
  kind,
  ...buttonProps
}: FilePickButtonProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={kind === "audio" ? "audio/*" : "application/json,.json"}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            if (kind === "audio") loadAudioFile(file);
            else loadSongJsonFile(file);
          }
          e.target.value = "";
        }}
      />
      <Button {...buttonProps} onClick={() => inputRef.current?.click()} />
    </>
  );
};
