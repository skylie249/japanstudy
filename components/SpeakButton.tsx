"use client";

import { useEffect, useState } from "react";
import { hasJapaneseVoice, speakJapanese } from "@/lib/tts";

export default function SpeakButton({ text }: { text: string }) {
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const check = () => setAvailable(hasJapaneseVoice());
    check();
    window.speechSynthesis?.addEventListener("voiceschanged", check);
    return () => window.speechSynthesis?.removeEventListener("voiceschanged", check);
  }, []);

  if (!available) {
    return (
      <span className="text-xs text-amber-600 dark:text-amber-400">
        설정에서 일본어 TTS 음성을 설치하세요
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => speakJapanese(text)}
      aria-label="발음 듣기"
      className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-xl text-indigo-700 active:scale-95 dark:bg-indigo-900/40 dark:text-indigo-300"
    >
      🔊
    </button>
  );
}
