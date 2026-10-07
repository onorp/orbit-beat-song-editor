import { useEffect } from "react";
import { useEditorStore } from "@/store/editorStore";

/**
 * 再生中のオーディオ位置をストアの currentTime に同期する
 */
export const useAudioSync = () => {
  const audioElement = useEditorStore((s) => s.audioElement);
  const setCurrentTime = useEditorStore((s) => s.setCurrentTime);
  const pause = useEditorStore((s) => s.pause);

  useEffect(() => {
    if (!audioElement) return;

    let animationFrameId = 0;

    const updateTime = () => {
      setCurrentTime(audioElement.currentTime);
      if (!audioElement.paused) {
        animationFrameId = requestAnimationFrame(updateTime);
      }
    };

    const handlePlay = () => {
      animationFrameId = requestAnimationFrame(updateTime);
    };

    const handlePause = () => {
      cancelAnimationFrame(animationFrameId);
      setCurrentTime(audioElement.currentTime);
    };

    audioElement.addEventListener("play", handlePlay);
    audioElement.addEventListener("pause", handlePause);
    audioElement.addEventListener("ended", pause);

    if (!audioElement.paused) handlePlay();

    return () => {
      audioElement.removeEventListener("play", handlePlay);
      audioElement.removeEventListener("pause", handlePause);
      audioElement.removeEventListener("ended", pause);
      cancelAnimationFrame(animationFrameId);
    };
  }, [audioElement, setCurrentTime, pause]);
};
