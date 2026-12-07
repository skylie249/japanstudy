import { notFound } from "next/navigation";
import phrasesData from "@/data/phrases.json";
import type { Phrase, SituationId } from "@/types/phrase";
import { getSituation } from "@/lib/situations";
import SituationCardDeck from "@/components/SituationCardDeck";

const phrases = phrasesData as Phrase[];

export default async function SituationDetailPage({
  params,
}: PageProps<"/situations/[situationId]">) {
  const { situationId } = await params;
  const situation = getSituation(situationId as SituationId);
  if (!situation) notFound();

  const situationPhrases = phrases.filter((p) => p.situationId === situation.id);
  if (situationPhrases.length === 0) notFound();

  return <SituationCardDeck title={situation.title} phrases={situationPhrases} />;
}
