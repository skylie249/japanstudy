"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import phrasesData from "@/data/phrases.json";
import type { Phrase } from "@/types/phrase";
import PhraseCard from "@/components/PhraseCard";
import { answerTodayCard, getOrCreateTodaySession, getStreak } from "@/lib/storage";

const phrases = phrasesData as Phrase[];

type Session = ReturnType<typeof getOrCreateTodaySession>;

export default function HomePage() {
  const [session, setSession] = useState<Session | null>(null);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    setSession(getOrCreateTodaySession(phrases));
    setStreak(getStreak().count);
  }, []);

  if (!session) {
    return <div className="p-6 text-zinc-500">불러오는 중...</div>;
  }

  const total = session.phraseIds.length;
  const done = session.index >= total;

  if (total === 0) {
    return (
      <div className="flex flex-col gap-4 p-6">
        <h1 className="text-2xl font-bold">오늘의 학습</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          학습할 문장이 아직 없습니다. 콘텐츠 생성 후 다시 확인해주세요.
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex flex-col gap-4 p-6">
        <h1 className="text-2xl font-bold">오늘의 학습 완료!</h1>
        <p className="text-lg">🔥 연속 {streak}일째 학습 중</p>
        <div className="mt-4 flex flex-col gap-3">
          <Link
            href="/situations"
            className="rounded-xl bg-indigo-600 px-4 py-3 text-center font-medium text-white active:scale-[0.98]"
          >
            상황별로 더 연습하기
          </Link>
          <Link
            href="/progress"
            className="rounded-xl border border-zinc-300 px-4 py-3 text-center font-medium active:scale-[0.98] dark:border-zinc-700"
          >
            진도 보기
          </Link>
        </div>
      </div>
    );
  }

  const currentPhrase = phrases.find((p) => p.id === session.phraseIds[session.index]);

  function handleAnswer(status: "known" | "confused") {
    setSession((prev) => (prev ? answerTodayCard(prev, status) : prev));
  }

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">오늘의 학습</h1>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          {session.index + 1} / {total}
        </span>
      </div>

      {currentPhrase && <PhraseCard phrase={currentPhrase} />}

      <div className="mt-2 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleAnswer("confused")}
          className="rounded-xl border-2 border-amber-400 py-4 text-lg font-semibold text-amber-600 active:scale-[0.98] dark:text-amber-400"
        >
          헷갈림
        </button>
        <button
          type="button"
          onClick={() => handleAnswer("known")}
          className="rounded-xl bg-emerald-600 py-4 text-lg font-semibold text-white active:scale-[0.98]"
        >
          알았다
        </button>
      </div>
    </div>
  );
}
