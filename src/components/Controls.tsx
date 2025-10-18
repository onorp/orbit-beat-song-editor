"use client";

import { useEditorStore, type QuantizeValue } from "@/store/editorStore";
import { formatTime } from "@/lib/noteUtils";
import { useEffect, useRef, useState } from "react";
import { LANE_COLORS, COUNT_COLORS } from "@/constants/lanes";
import { importSongJson } from "@/lib/importJson";

const ZOOM_LEVELS = [50, 100, 200, 400];

export const Controls = () => {
  const {
    audioUrl,
    audioElement,
    isPlaying,
    currentTime,
    song,
    zoomLevel,
    quantize,
    currentLane,
    currentCount,
    volume,
    play,
    pause,
    seek,
    setVolume,
    setZoom,
    setQuantize,
    setCurrentTime,
    setAudio,
    setCurrentLane,
    setCurrentCount,
    importSong,
  } = useEditorStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // オーディオ時間更新（requestAnimationFrameで最適化）
  useEffect(() => {
    if (!audioElement) return;

    let animationFrameId: number;
    let lastTime = -1;

    const updateTime = () => {
      const currentAudioTime = audioElement.currentTime;
      
      // 時間が変わった場合のみ更新（小数点2桁で丸める）
      const roundedTime = Math.round(currentAudioTime * 100) / 100;
      if (roundedTime !== lastTime) {
        setCurrentTime(currentAudioTime);
        lastTime = roundedTime;
      }

      if (!audioElement.paused) {
        animationFrameId = requestAnimationFrame(updateTime);
      }
    };

    const handlePlay = () => {
      animationFrameId = requestAnimationFrame(updateTime);
    };

    const handlePause = () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };

    const handleEnded = () => {
      pause();
    };

    audioElement.addEventListener("play", handlePlay);
    audioElement.addEventListener("pause", handlePause);
    audioElement.addEventListener("ended", handleEnded);

    // 初回更新
    if (!audioElement.paused) {
      handlePlay();
    }

    return () => {
      audioElement.removeEventListener("play", handlePlay);
      audioElement.removeEventListener("pause", handlePause);
      audioElement.removeEventListener("ended", handleEnded);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [audioElement, setCurrentTime, pause]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    audio.addEventListener("loadedmetadata", () => {
      setAudio(url, audio);
    });
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  const handleZoomIn = () => {
    const currentIndex = ZOOM_LEVELS.indexOf(zoomLevel);
    if (currentIndex < ZOOM_LEVELS.length - 1) {
      setZoom(ZOOM_LEVELS[currentIndex + 1]);
    }
  };

  const handleZoomOut = () => {
    const currentIndex = ZOOM_LEVELS.indexOf(zoomLevel);
    if (currentIndex > 0) {
      setZoom(ZOOM_LEVELS[currentIndex - 1]);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number.parseFloat(e.target.value);
    seek(time);
  };

  const handleJsonImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);

    try {
      const songData = await importSongJson(file);
      importSong(songData);
      
      // 成功メッセージ（3秒後に消える）
      setTimeout(() => setImportError(null), 3000);
      
      // ファイル入力をリセット
      if (jsonInputRef.current) {
        jsonInputRef.current.value = "";
      }
    } catch (error) {
      setImportError(
        error instanceof Error ? error.message : "インポートに失敗しました"
      );
    }
  };

  return (
    <div className="bg-gray-800 border-t border-gray-700 p-4 space-y-3">
      {/* エラーメッセージ */}
      {importError && (
        <div className="bg-red-600 text-white px-4 py-2 rounded">
          {importError}
        </div>
      )}

      {/* オーディオアップロード & JSONインポート */}
      {!audioUrl && (
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded font-medium"
          >
            音楽ファイルを選択
          </button>

          <input
            ref={jsonInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleJsonImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded font-medium"
          >
            JSONインポート
          </button>
        </div>
      )}

      {/* オーディオがある場合もJSONインポートボタンを表示 */}
      {audioUrl && (
        <div className="flex gap-2">
          <input
            ref={jsonInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleJsonImport}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-sm"
          >
            JSONインポート
          </button>
        </div>
      )}

      {/* 再生コントロール */}
      {audioUrl && (
        <>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePlayPause}
              className="w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded flex items-center justify-center text-xl"
            >
              {isPlaying ? "⏸" : "▶"}
            </button>

            <input
              type="range"
              min="0"
              max={song.duration || 0}
              step="0.01"
              value={currentTime}
              onChange={handleSeek}
              className="flex-1"
            />

            <span className="text-sm font-mono min-w-[140px]">
              {formatTime(currentTime)} / {formatTime(song.duration)}
            </span>
          </div>

          {/* 音量コントロール */}
          <div className="flex items-center gap-3">
            <span className="text-sm">🔊</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setVolume(Number.parseFloat(e.target.value))}
              className="w-32"
            />
            <span className="text-sm min-w-[45px]">
              {Math.round(volume * 100)}%
            </span>
          </div>
        </>
      )}

      {/* 編集コントロール */}
      <div className="flex items-center gap-4 flex-wrap">
        {/* クオンタイズ */}
        <div className="flex items-center gap-2">
          <span className="text-sm">クオンタイズ:</span>
          <select
            value={quantize}
            onChange={(e) => {
              const value = e.target.value;
              setQuantize(
                value.includes("T") ? value as QuantizeValue : Number.parseInt(value) as QuantizeValue
              );
            }}
            className="px-2 py-1 bg-gray-700 rounded border border-gray-600"
          >
            <option value="4">1/4</option>
            <option value="4T">1/4T</option>
            <option value="8">1/8</option>
            <option value="8T">1/8T</option>
            <option value="16">1/16</option>
            <option value="16T">1/16T</option>
            <option value="32">1/32</option>
            <option value="32T">1/32T</option>
          </select>
        </div>

        {/* ズーム */}
        <div className="flex items-center gap-2">
          <span className="text-sm">ズーム:</span>
          <button
            type="button"
            onClick={handleZoomOut}
            className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded"
            disabled={zoomLevel === ZOOM_LEVELS[0]}
          >
            -
          </button>
          <span className="text-sm min-w-[50px] text-center">
            {zoomLevel}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded"
            disabled={zoomLevel === ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
          >
            +
          </button>
        </div>

        {/* レーン選択 */}
        <div className="flex items-center gap-2">
          <span className="text-sm">Lane:</span>
          <div className="flex gap-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrentLane(i)}
                className={`w-8 h-8 rounded border-2 ${
                  currentLane === i ? "border-white" : "border-gray-600"
                }`}
                style={{ backgroundColor: LANE_COLORS[i] }}
              >
                {i}
              </button>
            ))}
          </div>
        </div>

        {/* カウント選択 */}
        <div className="flex items-center gap-2">
          <span className="text-sm">Count:</span>
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => {
              const count = i + 1;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => setCurrentCount(count)}
                  className={`w-8 h-8 rounded border-2 ${
                    currentCount === count ? "border-white" : "border-gray-600"
                  }`}
                  style={{ backgroundColor: COUNT_COLORS[i] }}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>

        {/* ノーツ数表示 */}
        <div className="text-sm text-gray-400">
          ノーツ数: {song.notes.length}
        </div>
      </div>
    </div>
  );
};
