/**
 * 로컬 전용 스크립트. 배포되는 앱(app/*)은 이 스크립트를 호출하지 않는다.
 *
 * 사용법:
 *   npm run generate-content                # 8개 상황 전부 생성
 *   npm run generate-content -- restaurant hotel   # 지정한 상황만 재생성
 *
 * data/phrases.json에 이미 있는 다른 상황의 데이터와 사람이 직접 고친 내용은
 * 보존되고, 지정한 상황만 새 내용으로 교체된다.
 */
import { GoogleGenAI, Type } from "@google/genai";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import type { Phrase, Situation, SituationId } from "../types/phrase";
import { SITUATIONS } from "../lib/situations";

try {
  process.loadEnvFile(path.join(__dirname, "..", ".env.local"));
} catch {
  // .env.local이 없으면 process.env에 이미 설정된 값을 그대로 사용
}

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
const DATA_PATH = path.join(__dirname, "..", "data", "phrases.json");
const PHRASES_PER_SITUATION = 15;

if (!GEMINI_API_KEY) {
  console.error(
    "GEMINI_API_KEY가 없습니다. .env.local에 GEMINI_API_KEY=발급받은키 형태로 넣어주세요."
  );
  process.exit(1);
}

const phraseResponseSchema = {
  type: Type.OBJECT,
  properties: {
    phrases: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          speaker: { type: Type.STRING, enum: ["me", "them"] },
          japanese: { type: Type.STRING },
          furigana: { type: Type.STRING },
          korean: { type: Type.STRING },
          note: { type: Type.STRING },
        },
        required: ["speaker", "japanese", "furigana", "korean", "note"],
        propertyOrdering: ["speaker", "japanese", "furigana", "korean", "note"],
      },
    },
  },
  required: ["phrases"],
};

interface RawPhrase {
  speaker: "me" | "them";
  japanese: string;
  furigana: string;
  korean: string;
  note: string;
}

function buildPrompt(situation: Situation): string {
  return `당신은 일본어 여행 회화 콘텐츠를 만드는 전문가입니다.
2027년 2월 도쿄를 여행하는 한국인 여행자를 위한 "${situation.title}" 상황의 일본어 회화 문장 ${PHRASES_PER_SITUATION}개를 만들어주세요.
상황 설명: ${situation.description}

규칙:
- 정중체(です・ます)를 사용하세요.
- 실제 도쿄 현장에서 자주 쓰이거나 자주 듣는 표현 위주로 만드세요 (교과서적인 문장보다 실전 표현).
- 각 문장은 "me"(여행자가 직접 말할 문장) 또는 "them"(점원·직원 등에게서 들을 문장) 중 하나로 분류하세요. "me"와 "them"을 적절히 섞으세요 (both should appear).
- furigana 필드에는 한자와 가타카나 읽는 법을 히라가나로 표기한, 일본어 원문과 같은 문장을 넣으세요 (예: 원문 "袋はご利用ですか？" → furigana "ふくろはごりようですか？").
- note 필드에는 이 문장을 언제/왜 쓰는지 한국어로 짧게 설명하세요.
- 중복되는 문장 없이 ${PHRASES_PER_SITUATION}개를 만드세요.`;
}

function isValidRawPhrase(value: unknown): value is RawPhrase {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    (v.speaker === "me" || v.speaker === "them") &&
    typeof v.japanese === "string" &&
    v.japanese.trim().length > 0 &&
    typeof v.furigana === "string" &&
    v.furigana.trim().length > 0 &&
    typeof v.korean === "string" &&
    v.korean.trim().length > 0 &&
    typeof v.note === "string" &&
    v.note.trim().length > 0
  );
}

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

async function requestPhrases(situation: Situation): Promise<RawPhrase[]> {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: buildPrompt(situation),
    config: {
      responseMimeType: "application/json",
      responseSchema: phraseResponseSchema,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini 응답이 비어 있음");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Gemini 응답이 JSON 형식이 아님");
  }

  const phrases = (parsed as { phrases?: unknown[] })?.phrases;
  if (!Array.isArray(phrases)) {
    throw new Error("응답에 phrases 배열이 없음");
  }

  const valid = phrases.filter(isValidRawPhrase);
  if (valid.length === 0) {
    throw new Error("응답에 유효한 문장이 하나도 없음");
  }

  return valid;
}

async function generateForSituation(situation: Situation): Promise<RawPhrase[]> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const phrases = await requestPhrases(situation);
      if (phrases.length < PHRASES_PER_SITUATION) {
        console.warn(
          `  [${situation.id}] 유효한 문장이 ${phrases.length}개뿐 (목표 ${PHRASES_PER_SITUATION}개). 그대로 사용합니다.`
        );
      }
      return phrases;
    } catch (err) {
      console.warn(`  [${situation.id}] 시도 ${attempt} 실패: ${(err as Error).message}`);
      if (attempt === 2) throw err;
    }
  }
  return [];
}

function loadExisting(): Phrase[] {
  if (!existsSync(DATA_PATH)) return [];
  try {
    const raw = JSON.parse(readFileSync(DATA_PATH, "utf-8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    console.warn("기존 data/phrases.json을 읽지 못해 빈 상태로 시작합니다.");
    return [];
  }
}

async function main() {
  const requestedIds = process.argv.slice(2) as SituationId[];
  const targets = requestedIds.length
    ? SITUATIONS.filter((s) => requestedIds.includes(s.id))
    : SITUATIONS;

  if (requestedIds.length && targets.length !== requestedIds.length) {
    const validIds = SITUATIONS.map((s) => s.id).join(", ");
    console.error(`알 수 없는 상황 id가 있습니다. 사용 가능한 값: ${validIds}`);
    process.exit(1);
  }

  const existing = loadExisting();
  const untouched = existing.filter(
    (p) => !targets.some((t) => t.id === p.situationId)
  );

  const result: Phrase[] = [...untouched];

  for (const situation of targets) {
    console.log(`생성 중: ${situation.title} (${situation.id})`);
    const raw = await generateForSituation(situation);
    raw.forEach((p, i) => {
      result.push({
        id: `${situation.id}-${i + 1}`,
        situationId: situation.id,
        speaker: p.speaker,
        japanese: p.japanese,
        furigana: p.furigana,
        korean: p.korean,
        note: p.note,
      });
    });
    console.log(`  -> ${raw.length}개 생성됨`);
  }

  mkdirSync(path.dirname(DATA_PATH), { recursive: true });
  writeFileSync(DATA_PATH, JSON.stringify(result, null, 2) + "\n", "utf-8");
  console.log(`\n저장 완료: ${DATA_PATH} (총 ${result.length}문장)`);
  console.log("내용을 직접 검수한 뒤 커밋하세요.");
}

main().catch((err) => {
  console.error("생성 실패:", err);
  process.exit(1);
});
