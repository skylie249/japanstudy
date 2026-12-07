"use client";

import { useEffect, useState } from "react";
import { isStarred, toggleStar } from "@/lib/storage";

export default function StarButton({ phraseId }: { phraseId: string }) {
  const [starred, setStarred] = useState(false);

  useEffect(() => {
    setStarred(isStarred(phraseId));
  }, [phraseId]);

  return (
    <button
      type="button"
      onClick={() => setStarred(toggleStar(phraseId))}
      aria-label={starred ? "별표 해제" : "별표 추가"}
      className="flex h-11 w-11 items-center justify-center rounded-full text-2xl active:scale-95"
    >
      {starred ? "⭐" : "☆"}
    </button>
  );
}
