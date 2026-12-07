import Link from "next/link";
import phrasesData from "@/data/phrases.json";
import type { Phrase } from "@/types/phrase";
import { SITUATIONS } from "@/lib/situations";

const phrases = phrasesData as Phrase[];

export default function SituationsPage() {
  return (
    <div className="flex flex-col gap-4 p-6">
      <h1 className="text-2xl font-bold">상황 목록</h1>
      <ul className="flex flex-col gap-3">
        {SITUATIONS.map((situation) => {
          const count = phrases.filter((p) => p.situationId === situation.id).length;
          return (
            <li key={situation.id}>
              <Link
                href={`/situations/${situation.id}`}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900"
              >
                <div>
                  <p className="font-semibold">{situation.title}</p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {situation.description}
                  </p>
                </div>
                <span className="text-sm text-zinc-400">{count}문장</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
