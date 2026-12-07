import type { Phrase } from "@/types/phrase";
import SpeakButton from "./SpeakButton";
import StarButton from "./StarButton";

export default function PhraseCard({
  phrase,
  big = false,
}: {
  phrase: Phrase;
  big?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between">
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            phrase.speaker === "me"
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
              : "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
          }`}
        >
          {phrase.speaker === "me" ? "내가 말할 문장" : "점원 등에게 들을 문장"}
        </span>
        <StarButton phraseId={phrase.id} />
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{phrase.furigana}</p>
        <p
          className={
            big
              ? "text-3xl font-bold leading-snug"
              : "text-xl font-semibold leading-snug"
          }
        >
          {phrase.japanese}
        </p>
      </div>

      <p className={big ? "text-xl text-zinc-700 dark:text-zinc-300" : "text-base text-zinc-700 dark:text-zinc-300"}>
        {phrase.korean}
      </p>

      <p className="text-sm text-zinc-500 dark:text-zinc-400">{phrase.note}</p>

      <div>
        <SpeakButton text={phrase.japanese} />
      </div>
    </div>
  );
}
