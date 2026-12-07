"use client";

import { useEffect, useState } from "react";
import phrasesData from "@/data/phrases.json";
import type { Phrase } from "@/types/phrase";
import PhraseCard from "@/components/PhraseCard";
import { getStarredIds } from "@/lib/storage";

const phrases = phrasesData as Phrase[];

export default function TravelModePage() {
  const [starredPhrases, setStarredPhrases] = useState<Phrase[] | null>(null);

  useEffect(() => {
    const ids = new Set(getStarredIds());
    setStarredPhrases(phrases.filter((p) => ids.has(p.id)));
  }, []);

  if (!starredPhrases) {
    return <div className="p-6 text-zinc-500">불러오는 중...</div>;
  }

  if (starredPhrases.length === 0) {
    return (
      <div className="flex flex-col gap-4 p-6">
        <h1 className="text-2xl font-bold">여행 모드</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          카드 학습 화면에서 ☆ 버튼을 눌러 문장을 별표하면 여기에 큰 글씨로 모여 표시됩니다.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">여행 모드</h1>
      <div className="flex flex-col gap-4">
        {starredPhrases.map((phrase) => (
          <PhraseCard key={phrase.id} phrase={phrase} big />
        ))}
      </div>
    </div>
  );
}
