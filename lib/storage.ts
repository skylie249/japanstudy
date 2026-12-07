import type { Phrase } from "@/types/phrase";

type ReviewStatus = "known" | "confused";

const KEYS = {
  review: "jp_review_v1",
  starred: "jp_starred_v1",
  session: "jp_session_v1",
  streak: "jp_streak_v1",
} as const;

const DAILY_SESSION_SIZE = 8;

interface StreakState {
  count: number;
  lastCompletedDate: string | null;
}

interface SessionState {
  date: string;
  phraseIds: string[];
  index: number;
}

function isBrowser() {
  return typeof window !== "undefined";
}

function readJSON<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown) {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

// --- 복습 상태 (알았다 / 헷갈림) ---

export function getReviewMap(): Record<string, ReviewStatus> {
  return readJSON(KEYS.review, {});
}

function setReviewStatus(id: string, status: ReviewStatus) {
  const map = getReviewMap();
  map[id] = status;
  writeJSON(KEYS.review, map);
}

// --- 별표 (여행 모드) ---

export function getStarredIds(): string[] {
  return readJSON<string[]>(KEYS.starred, []);
}

export function isStarred(id: string): boolean {
  return getStarredIds().includes(id);
}

export function toggleStar(id: string): boolean {
  const ids = getStarredIds();
  const idx = ids.indexOf(id);
  if (idx === -1) {
    ids.push(id);
  } else {
    ids.splice(idx, 1);
  }
  writeJSON(KEYS.starred, ids);
  return idx === -1;
}

// --- 연속 학습일 ---

export function getStreak(): StreakState {
  return readJSON<StreakState>(KEYS.streak, { count: 0, lastCompletedDate: null });
}

function markStreakCompletedToday() {
  const streak = getStreak();
  const today = todayStr();
  if (streak.lastCompletedDate === today) return;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  const nextCount = streak.lastCompletedDate === yesterdayStr ? streak.count + 1 : 1;
  writeJSON(KEYS.streak, { count: nextCount, lastCompletedDate: today });
}

// --- 오늘의 학습 세션 ---

function pickTodayPhraseIds(allPhrases: Phrase[]): string[] {
  const reviewMap = getReviewMap();
  const confused = allPhrases.filter((p) => reviewMap[p.id] === "confused");
  const unseen = allPhrases.filter((p) => !reviewMap[p.id]);
  const known = allPhrases.filter((p) => reviewMap[p.id] === "known");

  const shuffle = <T,>(arr: T[]) => [...arr].sort(() => Math.random() - 0.5);

  const pool = [...shuffle(confused), ...shuffle(unseen)];
  if (pool.length < DAILY_SESSION_SIZE) {
    pool.push(...shuffle(known).slice(0, DAILY_SESSION_SIZE - pool.length));
  }

  return pool.slice(0, DAILY_SESSION_SIZE).map((p) => p.id);
}

export function getOrCreateTodaySession(allPhrases: Phrase[]): SessionState {
  const existing = readJSON<SessionState | null>(KEYS.session, null);
  const today = todayStr();
  if (existing && existing.date === today && existing.phraseIds.length > 0) {
    return existing;
  }

  const session: SessionState = {
    date: today,
    phraseIds: pickTodayPhraseIds(allPhrases),
    index: 0,
  };
  writeJSON(KEYS.session, session);
  return session;
}

export function answerTodayCard(session: SessionState, status: ReviewStatus): SessionState {
  const currentId = session.phraseIds[session.index];
  if (currentId) setReviewStatus(currentId, status);

  const next: SessionState = { ...session, index: session.index + 1 };
  writeJSON(KEYS.session, next);

  if (next.index >= next.phraseIds.length) {
    markStreakCompletedToday();
  }

  return next;
}
