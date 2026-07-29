import type { PlanningGrowth } from '@/features/growth/types';

export type DailyAdventureStatus = 'coaching' | 'active' | 'completed';
export type PlanningMessageSender = 'sprout' | 'user';
export type PlanningTaskStatus = 'idle' | 'completed' | 'skipped';
export type PlanningTaskCategory = 'Morning' | 'Afternoon' | 'Evening';

export type PlanningSessionMessage = {
  id: string;
  sender: PlanningMessageSender;
  text: string;
};

export type PlanningSessionTask = {
  id: string;
  title: string;
  category: PlanningTaskCategory;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: string;
  estimatedMinutes: number;
  status: PlanningTaskStatus;
};

export type DailyPlanningSession = {
  dateKey: string;
  adventureId: string;
  messages: PlanningSessionMessage[];
  planTitle: string;
  tasks: PlanningSessionTask[];
  coveredCommitments: string[];
  growth: PlanningGrowth | null;
  status: DailyAdventureStatus;
  createdAt: string;
  updatedAt: string;
  revision: number;
  rewardAwarded: boolean;
  adventureCompleted: boolean;
};

const STORAGE_KEY = 'sprout:daily-planning:v1';
const MAX_SAVED_MESSAGES = 20;
const MAX_SAVED_SESSIONS = 7;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPlanningGrowth(value: unknown): value is PlanningGrowth {
  if (!isRecord(value)) return false;

  return (
    typeof value.trait === 'string' &&
    ['persistence', 'kindness', 'courage', 'independence', 'self-care', 'emotional-awareness', 'planning'].includes(value.trait) &&
    typeof value.careGift === 'string' &&
    ['sunshine', 'kindness', 'courage'].includes(value.careGift) &&
    typeof value.childReflection === 'string' &&
    typeof value.journalTitle === 'string' &&
    typeof value.journalStory === 'string' &&
    typeof value.parentInsight === 'string'
  );
}

function parseMessage(value: unknown): PlanningSessionMessage | null {
  if (!isRecord(value)) return null;
  if ((value.sender !== 'sprout' && value.sender !== 'user') || typeof value.text !== 'string' || typeof value.id !== 'string') {
    return null;
  }

  const text = value.text.trim();
  if (!text) return null;

  return {
    id: value.id,
    sender: value.sender,
    text: text.slice(0, 700),
  };
}

function parseTask(value: unknown): PlanningSessionTask | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== 'string' ||
    typeof value.title !== 'string' ||
    !['Morning', 'Afternoon', 'Evening'].includes(String(value.category)) ||
    !['easy', 'medium', 'hard'].includes(String(value.difficulty)) ||
    typeof value.estimatedTime !== 'string' ||
    typeof value.estimatedMinutes !== 'number' ||
    !Number.isFinite(value.estimatedMinutes) ||
    !['idle', 'completed', 'skipped'].includes(String(value.status))
  ) {
    return null;
  }

  return {
    id: value.id,
    title: value.title.trim().slice(0, 160),
    category: value.category as PlanningTaskCategory,
    difficulty: value.difficulty as PlanningSessionTask['difficulty'],
    estimatedTime: value.estimatedTime,
    estimatedMinutes: Math.max(1, Math.floor(value.estimatedMinutes)),
    status: value.status as PlanningTaskStatus,
  };
}

function parseCommitments(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, 8);
}

function parseSession(value: unknown): DailyPlanningSession | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.dateKey !== 'string' ||
    typeof value.adventureId !== 'string' ||
    typeof value.planTitle !== 'string' ||
    !['coaching', 'active', 'completed'].includes(String(value.status)) ||
    typeof value.createdAt !== 'string' ||
    typeof value.updatedAt !== 'string' ||
    typeof value.revision !== 'number' ||
    typeof value.rewardAwarded !== 'boolean' ||
    typeof value.adventureCompleted !== 'boolean'
  ) {
    return null;
  }

  const messages = Array.isArray(value.messages)
    ? value.messages.map(parseMessage).filter((message): message is PlanningSessionMessage => message !== null)
    : [];
  const tasks = Array.isArray(value.tasks)
    ? value.tasks.map(parseTask).filter((task): task is PlanningSessionTask => task !== null)
    : [];

  return {
    dateKey: value.dateKey,
    adventureId: value.adventureId,
    messages: messages.slice(-MAX_SAVED_MESSAGES),
    planTitle: value.planTitle,
    tasks,
    coveredCommitments: parseCommitments(value.coveredCommitments),
    growth: value.growth === null ? null : isPlanningGrowth(value.growth) ? value.growth : null,
    status: value.status as DailyAdventureStatus,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
    revision: Math.max(0, Math.floor(value.revision)),
    rewardAwarded: value.rewardAwarded,
    adventureCompleted: value.adventureCompleted,
  };
}

function readSessions(): DailyPlanningSession[] {
  if (typeof window === 'undefined') return [];

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    const rawSessions = isRecord(parsed) && Array.isArray(parsed.sessions) ? parsed.sessions : [];
    return rawSessions.map(parseSession).filter((session): session is DailyPlanningSession => session !== null);
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return [];
  }
}

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function loadDailyPlanningSession(dateKey: string): DailyPlanningSession | null {
  return readSessions().find((session) => session.dateKey === dateKey) ?? null;
}

export function saveDailyPlanningSession(session: DailyPlanningSession) {
  if (typeof window === 'undefined') return;

  const nextSession: DailyPlanningSession = {
    ...session,
    messages: session.messages.slice(-MAX_SAVED_MESSAGES),
    coveredCommitments: session.coveredCommitments.slice(0, 8),
  };
  const sessions = [
    nextSession,
    ...readSessions().filter((item) => item.dateKey !== session.dateKey),
  ]
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
    .slice(0, MAX_SAVED_SESSIONS);

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ sessions }));
}

export function resetDailyPlanningSessions() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
