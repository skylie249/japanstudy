"use client";

import { useState } from "react";
import Link from "next/link";
import type { Phrase } from "@/types/phrase";
import PhraseCard from "./PhraseCard";

export default function SituationCardDeck({
  title,
  phrases,
}: {
  title: string;
  phrases: Phrase[];
}) {
  const [index, setIndex] = useState(0);
  const total = phrases.length;
  const phrase = phrases[index];

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{title}</h1>
        <Link href="/situations" className="text-sm text-indigo-600 dark:text-indigo-400">
          목록
        </Link>
      </div>

      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {index + 1} / {total}
      </p>

      {phrase && <PhraseCard phrase={phrase} />}

      <div className="mt-2 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="rounded-xl border border-zinc-300 py-4 text-lg font-semibold disabled:opacity-40 active:scale-[0.98] dark:border-zinc-700"
        >
          이전
        </button>
        <button
          type="button"
          disabled={index >= total - 1}
          onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
          className="rounded-xl bg-indigo-600 py-4 text-lg font-semibold text-white disabled:opacity-40 active:scale-[0.98]"
        >
          다음
        </button>
      </div>
    </div>
  );
}
