"use client";

import { useEffect, useState } from "react";
import phrasesData from "@/data/phrases.json";
import type { Phrase } from "@/types/phrase";
import { SITUATIONS } from "@/lib/situations";
import { getReviewMap, getStreak } from "@/lib/storage";

const phrases = phrasesData as Phrase[];

export default function ProgressPage() {
  const [streak, setStreak] = useState<number | null>(null);
  const [reviewMap, setReviewMap] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    setStreak(getStreak().count);
    setReviewMap(getReviewMap());
  }, []);

  if (streak === null || reviewMap === null) {
    return <div className="p-6 text-zinc-500">불러오는 중...</div>;
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">진도</h1>
        <p className="mt-1 text-lg">🔥 연속 {streak}일째 학습 중</p>
      </div>

      <div className="flex flex-col gap-3">
        {SITUATIONS.map((situation) => {
          const situationPhrases = phrases.filter((p) => p.situationId === situation.id);
          const known = situationPhrases.filter((p) => reviewMap[p.id] === "known").length;
          const total = situationPhrases.length;
          const pct = total === 0 ? 0 : Math.round((known / total) * 100);

          return (
            <div key={situation.id} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{situation.title}</span>
                <span className="text-zinc-500 dark:text-zinc-400">
                  {known} / {total}
                </span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-2 rounded-full bg-indigo-600"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
