export type SituationId =
  | "airport"
  | "hotel"
  | "restaurant"
  | "convenience-store"
  | "train"
  | "shopping"
  | "directions"
  | "emergency";

export interface Situation {
  id: SituationId;
  title: string;
  description: string;
}

export interface Phrase {
  id: string;
  situationId: SituationId;
  speaker: "me" | "them";
  japanese: string;
  furigana: string;
  korean: string;
  note: string;
}
