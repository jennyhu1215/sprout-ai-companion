'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { buildMilestoneFromAdventure, emptyGiftInventory } from './growthLogic';
import type { AdventureCompletion, CareCompletion, CareGiftId, GrowthMilestone, GrowthState, GrowthTrait } from './types';

const STORAGE_KEY = 'sprout:growth-loop:v1';

type GrowthAction =
  | { type: 'hydrate'; state: GrowthState }
  | { type: 'complete-adventure'; adventure: AdventureCompletion }
  | { type: 'share-gift'; completion: CareCompletion }
  | { type: 'reset' };

const initialGrowthState: GrowthState = {
  giftInventory: emptyGiftInventory,
  adventures: [],
  milestones: [],
  currentAdventureId: null,
};

function isCareGiftId(value: unknown): value is CareGiftId {
  return value === 'sunshine' || value === 'kindness' || value === 'courage';
}

function isGrowthTrait(value: unknown): value is GrowthTrait {
  return (
    value === 'persistence' ||
    value === 'kindness' ||
    value === 'courage' ||
    value === 'independence' ||
    value === 'self-care' ||
    value === 'emotional-awareness' ||
    value === 'planning'
  );
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function isEmptyGrowthState(state: GrowthState) {
  return (
    state.currentAdventureId === null &&
    state.adventures.length === 0 &&
    state.milestones.length === 0 &&
    state.giftInventory.sunshine === 0 &&
    state.giftInventory.kindness === 0 &&
    state.giftInventory.courage === 0
  );
}

function parseAdventure(value: unknown): AdventureCompletion | null {
  if (!isRecord(value)) return null;

  if (
    typeof value.id !== 'string' ||
    typeof value.adventureTitle !== 'string' ||
    !isStringArray(value.completedTaskTitles) ||
    typeof value.completedAt !== 'string' ||
    !isGrowthTrait(value.primaryGrowthTrait) ||
    !isCareGiftId(value.earnedCareGift) ||
    typeof value.childReflection !== 'string' ||
    typeof value.journalMilestoneTitle !== 'string' ||
    typeof value.journalMilestoneStory !== 'string' ||
    typeof value.parentInsight !== 'string' ||
    typeof value.giftShared !== 'boolean'
  ) {
    return null;
  }

  return {
    id: value.id,
    adventureTitle: value.adventureTitle,
    completedTaskTitles: value.completedTaskTitles,
    completedAt: value.completedAt,
    primaryGrowthTrait: value.primaryGrowthTrait,
    earnedCareGift: value.earnedCareGift,
    childReflection: value.childReflection,
    journalMilestoneTitle: value.journalMilestoneTitle,
    journalMilestoneStory: value.journalMilestoneStory,
    parentInsight: value.parentInsight,
    giftShared: value.giftShared,
  };
}

function parseMilestone(value: unknown): GrowthMilestone | null {
  if (!isRecord(value)) return null;

  if (
    typeof value.id !== 'string' ||
    typeof value.createdAt !== 'string' ||
    typeof value.title !== 'string' ||
    typeof value.story !== 'string' ||
    !isGrowthTrait(value.growthTrait) ||
    !isCareGiftId(value.careGift) ||
    typeof value.parentInsight !== 'string'
  ) {
    return null;
  }

  return {
    id: value.id,
    createdAt: value.createdAt,
    title: value.title,
    story: value.story,
    growthTrait: value.growthTrait,
    careGift: value.careGift,
    parentInsight: value.parentInsight,
    originalAdventureTitle: typeof value.originalAdventureTitle === 'string' ? value.originalAdventureTitle : undefined,
  };
}

function parseGrowthState(value: unknown): GrowthState | null {
  if (!isRecord(value) || !isRecord(value.giftInventory)) return null;

  const adventures = Array.isArray(value.adventures)
    ? value.adventures.map(parseAdventure).filter((item): item is AdventureCompletion => item !== null)
    : [];
  const milestones = Array.isArray(value.milestones)
    ? value.milestones.map(parseMilestone).filter((item): item is GrowthMilestone => item !== null)
    : [];

  return {
    giftInventory: {
      sunshine: readNumber(value.giftInventory.sunshine),
      kindness: readNumber(value.giftInventory.kindness),
      courage: readNumber(value.giftInventory.courage),
    },
    adventures,
    milestones,
    currentAdventureId: typeof value.currentAdventureId === 'string' ? value.currentAdventureId : null,
  };
}

function growthReducer(state: GrowthState, action: GrowthAction): GrowthState {
  switch (action.type) {
    case 'hydrate':
      return action.state;

    case 'complete-adventure': {
      const exists = state.adventures.some((adventure) => adventure.id === action.adventure.id);
      if (exists) {
        return {
          ...state,
          currentAdventureId: action.adventure.id,
        };
      }

      return {
        ...state,
        currentAdventureId: action.adventure.id,
        adventures: [...state.adventures, action.adventure],
        giftInventory: {
          ...state.giftInventory,
          [action.adventure.earnedCareGift]: state.giftInventory[action.adventure.earnedCareGift] + 1,
        },
      };
    }

    case 'share-gift': {
      const adventure = [...state.adventures]
        .reverse()
        .find((item) => item.earnedCareGift === action.completion.giftId && !item.giftShared);

      if (!adventure || state.giftInventory[action.completion.giftId] <= 0) return state;

      const milestone = buildMilestoneFromAdventure(adventure, action.completion.reflection);
      const alreadySaved = state.milestones.some((item) => item.id === milestone.id);

      return {
        ...state,
        giftInventory: {
          ...state.giftInventory,
          [action.completion.giftId]: Math.max(0, state.giftInventory[action.completion.giftId] - 1),
        },
        adventures: state.adventures.map((item) =>
          item.id === adventure.id ? { ...item, giftShared: true } : item
        ),
        currentAdventureId: adventure.id,
        milestones: alreadySaved ? state.milestones : [milestone, ...state.milestones],
      };
    }

    case 'reset':
      return initialGrowthState;

    default:
      return state;
  }
}

type GrowthContextValue = {
  state: GrowthState;
  hydrated: boolean;
  currentAdventure: AdventureCompletion | null;
  completeAdventure: (adventure: AdventureCompletion) => void;
  shareCareGift: (completion: CareCompletion) => void;
  resetGrowthState: () => void;
};

const GrowthContext = createContext<GrowthContextValue | null>(null);

export function GrowthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(growthReducer, initialGrowthState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = parseGrowthState(JSON.parse(saved));
        if (parsed) dispatch({ type: 'hydrate', state: parsed });
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (isEmptyGrowthState(state)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [hydrated, state]);

  const completeAdventure = useCallback((adventure: AdventureCompletion) => {
    dispatch({ type: 'complete-adventure', adventure });
  }, []);

  const shareCareGift = useCallback((completion: CareCompletion) => {
    dispatch({ type: 'share-gift', completion });
  }, []);

  const resetGrowthState = useCallback(() => {
    resetGrowthDemoState();
    dispatch({ type: 'reset' });
  }, []);

  const currentAdventure = useMemo(
    () => state.adventures.find((adventure) => adventure.id === state.currentAdventureId) ?? state.adventures.at(-1) ?? null,
    [state.adventures, state.currentAdventureId]
  );

  const value = useMemo(
    () => ({
      state,
      hydrated,
      currentAdventure,
      completeAdventure,
      shareCareGift,
      resetGrowthState,
    }),
    [completeAdventure, currentAdventure, hydrated, resetGrowthState, shareCareGift, state]
  );

  return <GrowthContext.Provider value={value}>{children}</GrowthContext.Provider>;
}

export function useGrowth() {
  const context = useContext(GrowthContext);
  if (!context) {
    throw new Error('useGrowth must be used inside GrowthProvider');
  }
  return context;
}

export function resetGrowthDemoState() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
