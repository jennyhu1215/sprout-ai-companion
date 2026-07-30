'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from "next/link";
import { useGrowth } from '@/features/growth/GrowthProvider';
import { buildAdventureCompletion, careGiftEmoji, careGiftLabels } from '@/features/growth/growthLogic';
import type { AdventureCompletion, PlanningGrowth, PlanningPlanAction, PlanningStage } from '@/features/growth/types';
import {
  getLocalDateKey,
  loadDailyPlanningSession,
  saveDailyPlanningSession,
  type DailyAdventureStatus,
} from '@/features/planning/dailyPlanning';


// --- TYPES ---
type AppState = 'chatting' | 'planning' | 'journey' | 'focus';
type SproutEmotion = 'idle' | 'waiting' | 'thinking' | 'happy' | 'proud' | 'focusing';
type TaskCategory = 'Morning' | 'Afternoon' | 'Evening';
type TaskStatus = 'idle' | 'completed' | 'skipped';

interface Message {
  id: string;
  sender: 'sprout' | 'user';
  text: string;
}

interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedTime: string;
  estimatedMinutes: number;
  status: TaskStatus;
}

interface ChatApiResponse {
  reply: string;
  stage: PlanningStage;
  planAction: PlanningPlanAction;
  tasks: {
    title: string;
    estimatedMinutes: number;
  }[];
  coveredCommitments: string[];
  growth: PlanningGrowth | null;
}

const defaultMessages: Message[] = [
  {
    id: 'init-1',
    sender: 'sprout',
    text: "I'm so excited for today! What do you have on your mind?",
  },
  {
    id: 'init-2',
    sender: 'sprout',
    text: "Tell me everything, and I'll help us organize it into a gentle journey. 🌱",
  },
];

const confettiColors = ['#8CB369', '#DDEBCF', '#3D5A2B', '#fbbf24', '#f87171', '#60a5fa'];

const confettiPieces = Array.from({ length: 60 }, (_, index) => {
  const left = (index * 37 + (index % 5) * 7) % 100;

  return {
    id: index,
    left: `${left}%`,
    backgroundColor: confettiColors[index % confettiColors.length],
    animationDelay: `${(index % 8) * 0.04}s`,
    animationDuration: `${3 + (index % 9) * 0.18}s`,
  };
});

function buildPlanningHistory(messages: Message[], nextUserText: string) {
  const nextMessages = [
    ...messages,
    { id: 'pending-user-message', sender: 'user' as const, text: nextUserText },
  ].filter((message) => !message.id.includes('sprout-error'));
  const firstUserIndex = nextMessages.findIndex((message) => message.sender === 'user');
  const planningMessages = firstUserIndex === -1 ? nextMessages : nextMessages.slice(firstUserIndex);

  return planningMessages.slice(-14).map((message) => ({
    role: message.sender === 'user' ? 'user' : 'assistant',
    content: message.text,
  }));
}

function createDailyAdventureId(dateKey: string) {
  return `adventure-${dateKey}`;
}

function taskCategoryForIndex(index: number): TaskCategory {
  if (index <= 1) return 'Morning';
  if (index <= 3) return 'Afternoon';
  return 'Evening';
}

function normalizeTaskTitle(title: string) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function buildTasksFromResponse(tasks: ChatApiResponse['tasks'], adventureId: string, revision: number): Task[] {
  return tasks.map((task, index) => ({
    id: `${adventureId}-task-${revision}-${index + 1}`,
    title: task.title,
    category: taskCategoryForIndex(index),
    difficulty: index === 0 ? 'easy' : 'medium',
    estimatedTime: `${task.estimatedMinutes}m`,
    estimatedMinutes: task.estimatedMinutes,
    status: 'idle',
  }));
}

function mergeRevisedTasks(currentTasks: Task[], revisedTasks: ChatApiResponse['tasks'], adventureId: string, revision: number): Task[] {
  const completedTasks = currentTasks.filter((task) => task.status === 'completed');
  const completedTasksByTitle = new Map(completedTasks.map((task) => [normalizeTaskTitle(task.title), task]));
  const includedCompletedTaskIds = new Set<string>();
  const reusableIncompleteTasks = new Map(
    currentTasks
      .filter((task) => task.status !== 'completed')
      .map((task) => [normalizeTaskTitle(task.title), task])
  );
  const usedIds = new Set(completedTasks.map((task) => task.id));
  const revisedMergedTasks = revisedTasks.map((task, index) => {
    const normalizedTitle = normalizeTaskTitle(task.title);
    const completedTask = completedTasksByTitle.get(normalizedTitle);
    if (completedTask) {
      includedCompletedTaskIds.add(completedTask.id);
      return {
        ...completedTask,
        title: task.title,
        estimatedTime: `${task.estimatedMinutes}m`,
        estimatedMinutes: task.estimatedMinutes,
      };
    }

    const matchingTask = reusableIncompleteTasks.get(normalizedTitle);
    const id = matchingTask && !usedIds.has(matchingTask.id)
      ? matchingTask.id
      : `${adventureId}-task-${revision}-${index + 1}`;
    usedIds.add(id);

    return {
      id,
      title: task.title,
      category: taskCategoryForIndex(completedTasks.length + index),
      difficulty: matchingTask?.difficulty ?? (index === 0 ? 'easy' : 'medium'),
      estimatedTime: `${task.estimatedMinutes}m`,
      estimatedMinutes: task.estimatedMinutes,
      status: matchingTask?.status ?? 'idle',
    } satisfies Task;
  });

  const omittedCompletedTasks = completedTasks.filter((task) => !includedCompletedTaskIds.has(task.id));

  return [...omittedCompletedTasks, ...revisedMergedTasks];
}

// --- MAIN COMPONENT ---
export default function PlanningScene() {
  const { completeAdventure, state: growthState } = useGrowth();
  const [dateKey] = useState(() => getLocalDateKey());
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [hasDailySession, setHasDailySession] = useState(false);

  // App State
  const [appState, setAppState] = useState<AppState>('chatting');
  const [sproutEmotion, setSproutEmotion] = useState<SproutEmotion>('waiting');
  const [xp, setXp] = useState(240);

  // Data State
  const [messages, setMessages] = useState<Message[]>(defaultMessages);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [journeyReply, setJourneyReply] = useState("I'm ready when you are!");
  const [currentAdventureId, setCurrentAdventureId] = useState<string | null>(null);
  const [earnedCompletion, setEarnedCompletion] = useState<AdventureCompletion | null>(null);
  const [pendingGrowth, setPendingGrowth] = useState<PlanningGrowth | null>(null);
  const [coveredCommitments, setCoveredCommitments] = useState<string[]>([]);
  const [dailyStatus, setDailyStatus] = useState<DailyAdventureStatus>('coaching');
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [rewardAwarded, setRewardAwarded] = useState(false);
  const [adventureCompleted, setAdventureCompleted] = useState(false);
  const [revisionNotice, setRevisionNotice] = useState<string | null>(null);

  // Focus Mode State
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [focusProgress, setFocusProgress] = useState(0);

  // Celebration State
  const [showConfetti, setShowConfetti] = useState(false);
  const [floatingXp, setFloatingXp] = useState<{ id: number; amount: number } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatRequestInFlightRef = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedSession = loadDailyPlanningSession(dateKey);
      if (!savedSession) {
        setSessionLoaded(true);
        return;
      }

      setHasDailySession(true);
      setMessages(savedSession.messages.length > 0 ? savedSession.messages : defaultMessages);
      setTasks(savedSession.tasks);
      setCoveredCommitments(savedSession.coveredCommitments);
      setCurrentAdventureId(savedSession.adventureId);
      setPendingGrowth(savedSession.growth);
      setDailyStatus(savedSession.status);
      setCreatedAt(savedSession.createdAt);
      setRevision(savedSession.revision);
      setRewardAwarded(savedSession.rewardAwarded);
      setAdventureCompleted(savedSession.adventureCompleted);
      setAppState(savedSession.tasks.length > 0 ? 'journey' : 'chatting');
      setJourneyReply(savedSession.status === 'completed'
        ? "Today's Adventure is complete."
        : savedSession.tasks.length > 0
          ? "Today's Adventure is ready, and Sprout is still here."
          : "I'm ready when you are!"
      );

      if (savedSession.status === 'completed' || savedSession.rewardAwarded) {
        setEarnedCompletion(buildAdventureCompletion({
          id: savedSession.adventureId,
          adventureTitle: savedSession.planTitle,
          completedTaskTitles: savedSession.tasks.filter((task) => task.status === 'completed').map((task) => task.title),
          growth: savedSession.growth,
        }));
      }

      setSessionLoaded(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [dateKey]);

  useEffect(() => {
    if (!sessionLoaded || !hasDailySession || !currentAdventureId || !createdAt) return;

    saveDailyPlanningSession({
      dateKey,
      adventureId: currentAdventureId,
      messages,
      planTitle: "Today's Adventure",
      tasks,
      coveredCommitments,
      growth: pendingGrowth,
      status: dailyStatus,
      createdAt,
      updatedAt: new Date().toISOString(),
      revision,
      rewardAwarded,
      adventureCompleted,
    });
  }, [
    adventureCompleted,
    createdAt,
    currentAdventureId,
    coveredCommitments,
    dailyStatus,
    dateKey,
    hasDailySession,
    messages,
    pendingGrowth,
    revision,
    rewardAwarded,
    sessionLoaded,
    tasks,
  ]);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Sprout Idle Behaviors
  useEffect(() => {
    if (appState === 'focus' || sproutEmotion === 'thinking' || sproutEmotion === 'proud') return;

    const interval = setInterval(() => {
      if (Math.random() > 0.6) {
        setSproutEmotion('idle'); // Trigger a blink/stretch
        setTimeout(() => setSproutEmotion('waiting'), 2000);
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [appState, sproutEmotion]);

  // Focus Mode Fake Timer Progress
  useEffect(() => {
    if (appState === 'focus') {
      const timer = setInterval(() => {
        setFocusProgress((prev) => {
          if (prev >= 98) {
            clearInterval(timer);
            return 100;
          }
          return prev + 1.5;
        });
      }, 500);
      return () => clearInterval(timer);
    }
  }, [appState]);

  // --- HANDLERS ---

  const buildCurrentPlanContext = () => {
    if (!hasDailySession || !currentAdventureId || tasks.length === 0) return null;

    return {
      dateKey,
      adventureId: currentAdventureId,
      planTitle: "Today's Adventure",
      status: dailyStatus,
      revision,
      rewardAwarded,
      adventureCompleted,
      tasks: tasks.map((task) => ({
        id: task.id,
        title: task.title,
        estimatedMinutes: task.estimatedMinutes,
        status: task.status,
      })),
      coveredCommitments,
      growth: pendingGrowth,
    };
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (chatRequestInFlightRef.current || !inputValue.trim() || isTyping || appState === 'focus' || appState === 'planning') return;

    chatRequestInFlightRef.current = true;
    const userText = inputValue.trim();
    const now = new Date().toISOString();
    const adventureId = currentAdventureId ?? createDailyAdventureId(dateKey);
    const conversationHistory = buildPlanningHistory(messages, userText);
    const currentPlan = buildCurrentPlanContext();
    if (!hasDailySession) {
      setHasDailySession(true);
      setCreatedAt(now);
      setCurrentAdventureId(adventureId);
      setDailyStatus('coaching');
    }
    setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text: userText }]);
    setInputValue('');
    setIsTyping(true);
    setSproutEmotion('thinking');
    setAppState('planning');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: conversationHistory, currentPlan }),
      });

      if (!response.ok) {
        throw new Error('Sprout chat request failed');
      }

      const data = (await response.json()) as ChatApiResponse;
      setIsTyping(false);
      setMessages(prev => [...prev, { id: `${Date.now()}-sprout`, sender: 'sprout', text: data.reply }]);

      if (data.planAction === 'none') {
        setSproutEmotion('waiting');
        setAppState(tasks.length > 0 ? 'journey' : 'chatting');
        return;
      }

      if (dailyStatus === 'completed' || rewardAwarded || adventureCompleted) {
        setSproutEmotion('waiting');
        setAppState('journey');
        return;
      }

      const effectivePlanAction: PlanningPlanAction = tasks.length > 0 ? 'revise' : data.planAction;
      const nextRevision = revision + 1;
      const nextTasks = effectivePlanAction === 'revise' && tasks.length > 0
        ? mergeRevisedTasks(tasks, data.tasks, adventureId, nextRevision)
        : buildTasksFromResponse(data.tasks, adventureId, nextRevision);

      setSproutEmotion('happy');
      setCurrentAdventureId(adventureId);
      setEarnedCompletion(null);
      setCoveredCommitments(data.coveredCommitments);
      setPendingGrowth(data.growth ?? pendingGrowth);
      setJourneyReply(data.reply);
      setTasks(nextTasks);
      setDailyStatus('active');
      setRevision(nextRevision);
      setAppState('journey');
      if (effectivePlanAction === 'revise') {
        setRevisionNotice("Today's Adventure updated");
        setTimeout(() => setRevisionNotice(null), 3000);
      }
      setTimeout(() => setSproutEmotion('waiting'), 3000);
    } catch {
      setIsTyping(false);
      setSproutEmotion('waiting');
      setAppState(tasks.length > 0 ? 'journey' : 'chatting');
      setMessages(prev => [
        ...prev,
        {
          id: `${Date.now()}-sprout-error`,
          sender: 'sprout',
          text: "Something got tangled while I was thinking. Let's try that step again.",
        },
      ]);
    } finally {
      chatRequestInFlightRef.current = false;
    }
  };

  const startTask = (id: string) => {
    setActiveTaskId(id);
    setFocusProgress(0);
    setAppState('focus');
    setSproutEmotion('happy');
    setTimeout(() => setSproutEmotion('focusing'), 2000);
  };

  const completeFocusTask = () => {
    if (!activeTaskId) return;

    const updatedTasks = tasks.map(t => t.id === activeTaskId ? { ...t, status: 'completed' as TaskStatus } : t);

    // Celebration sequence
    setAppState('journey');
    setSproutEmotion('proud');
    setShowConfetti(true);

    setTasks(updatedTasks);
    setActiveTaskId(null);

    const adventureIsComplete = updatedTasks.length > 0 && updatedTasks.every((task) => task.status === 'completed');
    const adventureAlreadyAwarded = currentAdventureId
      ? rewardAwarded || adventureCompleted || growthState.adventures.some((adventure) => adventure.id === currentAdventureId)
      : false;

    if (adventureIsComplete && currentAdventureId && !adventureAlreadyAwarded) {
      const completion = buildAdventureCompletion({
        id: currentAdventureId,
        adventureTitle: "Today's Adventure",
        completedTaskTitles: updatedTasks.map((task) => task.title),
        aiReply: journeyReply,
        growth: pendingGrowth,
      });

      completeAdventure(completion);
      setEarnedCompletion(completion);
      setDailyStatus('completed');
      setRewardAwarded(true);
      setAdventureCompleted(true);
      setJourneyReply(`Adventure complete. You brought back a little ${careGiftLabels[completion.earnedCareGift]}.`);
    } else if (adventureIsComplete && currentAdventureId) {
      setDailyStatus('completed');
      setRewardAwarded(true);
      setAdventureCompleted(true);
    }

    const xpGain = 50;
    setFloatingXp({ id: Date.now(), amount: xpGain });
    setTimeout(() => setXp(prev => prev + xpGain), 1000);

    setTimeout(() => {
      setShowConfetti(false);
      setSproutEmotion('waiting');
      setFloatingXp(null);
    }, 4000);
  };

  // --- RENDER HELPERS ---

  const renderSprout = () => (
    <div className={`relative flex flex-col items-center justify-center transition-all duration-1000 z-10 shrink-0
      ${appState === 'focus' ? 'py-10 scale-110' : 'pt-2 pb-6'}
    `}>
      {/* Dynamic Glow Background */}
      <div className={`absolute top-1/2 left-1/2 w-[340px] h-[340px] rounded-full blur-[80px] -z-10 transition-all duration-1000 -translate-x-1/2 -translate-y-1/2
        ${sproutEmotion === 'waiting' ? 'bg-[#8CB369]/30 animate-pulse-slow' : ''}
        ${sproutEmotion === 'thinking' ? 'bg-blue-300/40 animate-pulse-fast' : ''}
        ${sproutEmotion === 'happy' ? 'bg-amber-300/40 animate-spin-slow' : ''}
        ${sproutEmotion === 'proud' ? 'bg-[#8CB369]/60 scale-125 animate-pulse-glow' : ''}
        ${sproutEmotion === 'focusing' ? 'bg-[#8CB369]/20 scale-90 animate-breathe' : ''}
      `} />

      {/* Sprout Character */}
      <div className={`relative transition-transform duration-500 drop-shadow-2xl
        ${appState === 'focus' ? 'w-[320px] h-[320px] sm:w-[360px] sm:h-[360px]' : 'w-[280px] h-[280px] sm:w-[320px] sm:h-[320px]'}
        sprout-anim-${sproutEmotion}
      `}>
        <Image
          src="/sprout1.png"
          alt="Sprout"
          fill
          className="object-contain"
          priority
        />
      </div>

      {/* Floating Sprout Messages (Outside Chat) */}
      {appState === 'journey' && sproutEmotion === 'waiting' && (
        <div className="absolute -right-4 top-10 bg-white/90 backdrop-blur-md px-4 py-3 rounded-2xl rounded-bl-sm shadow-lg border border-white text-sm font-bold text-[#3D5A2B] animate-[float-up-fade_4s_ease-in-out_infinite] opacity-0">
          {journeyReply}
        </div>
      )}
      {appState === 'focus' && (
        <div className="absolute -bottom-6 bg-white/90 backdrop-blur-md px-6 py-3 rounded-[2rem] shadow-[0_10px_30px_-10px_rgba(140,179,105,0.4)] border border-white text-[#3D5A2B] font-bold text-lg animate-[slide-up_0.6s_ease-out]">
          You&apos;re doing great. I&apos;m right here. 💚
        </div>
      )}
    </div>
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          /* Sprout Personality Animations */
          @keyframes sprout-idle {
            0%, 100% { transform: translateY(0px) scale(1); }
            45% { transform: translateY(-5px) scaleY(1.02); }
            50% { transform: translateY(-5px) scaleY(0.95); } /* Blink/bounce */
            55% { transform: translateY(-5px) scaleY(1.02); }
          }
          @keyframes sprout-waiting {
            0%, 100% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-12px) scale(1.03); }
          }
          @keyframes sprout-thinking {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            25% { transform: translateY(-8px) rotate(-6deg) scale(0.98); }
            75% { transform: translateY(-8px) rotate(6deg) scale(0.98); }
          }
          @keyframes sprout-happy {
            0%, 100% { transform: translateY(0px) scale(1); }
            20% { transform: translateY(-30px) scale(1.05) rotate(-5deg); }
            40% { transform: translateY(0px) scale(0.95) rotate(5deg); }
            60% { transform: translateY(-15px) scale(1.02) rotate(-3deg); }
            80% { transform: translateY(0px) scale(0.98) rotate(3deg); }
          }
          @keyframes sprout-proud {
            0%, 100% { transform: translateY(-10px) scale(1.1); filter: brightness(1.05); }
            50% { transform: translateY(-25px) scale(1.15); filter: brightness(1.15); }
          }
          @keyframes sprout-focusing {
            0%, 100% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-5px) scale(1.01); }
          }

          .sprout-anim-idle { animation: sprout-idle 4s ease-in-out infinite; }
          .sprout-anim-waiting { animation: sprout-waiting 6s ease-in-out infinite; }
          .sprout-anim-thinking { animation: sprout-thinking 3s ease-in-out infinite; }
          .sprout-anim-happy { animation: sprout-happy 2s ease-out; }
          .sprout-anim-proud { animation: sprout-proud 3s ease-in-out infinite; }
          .sprout-anim-focusing { animation: sprout-focusing 8s ease-in-out infinite; }

          /* Glows & Environment */
          @keyframes pulse-slow { 0%, 100% { opacity: 0.4; transform: scale(1) translateX(-50%); } 50% { opacity: 0.7; transform: scale(1.1) translateX(-45%); } }
          @keyframes pulse-fast { 0%, 100% { opacity: 0.3; transform: scale(0.9) translateX(-50%); } 50% { opacity: 0.8; transform: scale(1.05) translateX(-48%); } }
          @keyframes pulse-glow { 0%, 100% { opacity: 0.6; transform: scale(1.1) translateX(-45%); } 50% { opacity: 1; transform: scale(1.3) translateX(-40%); } }
          @keyframes breathe { 0%, 100% { opacity: 0.3; transform: scale(0.95) translateX(-52%); } 50% { opacity: 0.5; transform: scale(1.05) translateX(-48%); } }

          .animate-pulse-slow { animation: pulse-slow 6s infinite; }
          .animate-pulse-fast { animation: pulse-fast 2s infinite; }
          .animate-pulse-glow { animation: pulse-glow 3s infinite; }
          .animate-breathe { animation: breathe 8s infinite; }

          /* UI Micro-interactions */
          @keyframes slide-up { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes slide-in-left { from { opacity: 0; transform: translateX(-20px); } to { opacity: 1; transform: translateX(0); } }
          @keyframes float-up-fade { 0% { opacity: 0; transform: translateY(10px); } 10%, 90% { opacity: 1; transform: translateY(-10px); } 100% { opacity: 0; transform: translateY(-20px); } }

          /* Confetti */
          .confetti { position: absolute; width: 12px; height: 12px; animation: confetti-fall 4s ease-out forwards; }
          @keyframes confetti-fall {
            0% { transform: translateY(-10vh) rotate(0deg) scale(1); opacity: 1; }
            100% { transform: translateY(100vh) rotate(720deg) scale(0.5); opacity: 0; }
          }

          /* Progress Ring */
          .progress-ring__circle {
            transition: stroke-dashoffset 0.5s ease-out;
            transform: rotate(-90deg);
            transform-origin: 50% 50%;
          }
        `
      }} />

      <div className="min-h-screen bg-[#F8F4EC] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#F8F4EC] via-[#F8F4EC] to-[#DDEBCF]/30 text-[#3D5A2B] font-sans flex flex-col relative overflow-hidden">

        {/* Confetti Overlay */}
            {showConfetti && (
          <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            {confettiPieces.map((piece) => (
              <div
                key={piece.id}
                className="confetti rounded-sm"
                style={{
                  left: piece.left,
                  backgroundColor: piece.backgroundColor,
                  animationDelay: piece.animationDelay,
                  animationDuration: piece.animationDuration
                }}
              />
            ))}
          </div>
        )}

        {/* Top Header */}
        <header className="px-6 py-6 flex items-center justify-between z-30 relative bg-gradient-to-b from-[#F8F4EC] to-transparent">
  <Link
    href="/"
    className="group flex items-center gap-2 text-[#8CB369] font-medium transition-all bg-white/80 backdrop-blur-xl px-4 py-2.5 rounded-[1.25rem] shadow-sm hover:shadow-md border border-white hover:scale-105 active:scale-95"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="transition-transform group-hover:-translate-x-0.5"
    >
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>

    <span>Home</span>
  </Link>

  {/* XP */}
  <div className="relative">
    {floatingXp && (
      <div
        key={floatingXp.id}
        className="absolute -top-8 left-1/2 -translate-x-1/2 text-[#8CB369] font-extrabold animate-[float-up-fade_1s_ease-out_forwards]"
      >
        +{floatingXp.amount}
      </div>
    )}
    <div className="bg-white/80 backdrop-blur-xl px-4 py-2.5 rounded-[1.25rem] shadow-sm border border-white flex items-center gap-2">
      <span className="text-[#8CB369] font-extrabold">{xp}</span>
      <span className="text-[#3D5A2B]/50 text-xs font-bold uppercase tracking-wider">XP</span>
    </div>
  </div>
</header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col relative z-20 pb-32">

          {/* Sprout always present, but adjusts size/position based on state */}
          {renderSprout()}

          {/* STATE: CHATTING */}
          {appState !== 'focus' && (
            <div className={`${tasks.length > 0 ? 'flex-none max-h-[34vh]' : 'flex-1'} overflow-y-auto px-4 sm:px-8 mt-4 scroll-smooth max-w-2xl mx-auto w-full`}>
              <div className="space-y-6 flex flex-col">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-[slide-up_0.4s_ease-out]`}>
                    <div className={`max-w-[85%] sm:max-w-[75%] px-6 py-4 text-[1.1rem] font-medium leading-relaxed shadow-sm transition-transform hover:scale-[1.02] cursor-default ${
                        msg.sender === 'user'
                          ? 'bg-white text-[#3D5A2B] rounded-[1.75rem] rounded-tr-sm border border-white/60 shadow-[0_8px_30px_-12px_rgba(61,90,43,0.1)]'
                          : 'bg-[#8CB369] text-white rounded-[1.75rem] rounded-tl-sm shadow-[0_12px_30px_-10px_rgba(140,179,105,0.4)]'
                      }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div ref={messagesEndRef} className="h-4" />
            </div>
          )}

          {/* STATE: PLANNING (Sprout Thinking) */}
          {appState === 'planning' && (
            <div className="flex-1 flex flex-col items-center justify-start mt-8 animate-[slide-up_0.5s_ease-out]">
              <div className="bg-white/60 backdrop-blur-xl px-8 py-5 rounded-[2rem] border border-white/50 shadow-sm flex flex-col items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 bg-[#8CB369] rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                  <div className="w-2.5 h-2.5 bg-[#8CB369] rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                  <div className="w-2.5 h-2.5 bg-[#8CB369] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                </div>
                <p className="text-[#8CB369] font-bold text-lg">Sprout is crafting your journey...</p>
              </div>
            </div>
          )}

          {/* STATE: JOURNEY (The Path) */}
          {tasks.length > 0 && appState !== 'focus' && (
            <div className="flex-1 px-4 sm:px-8 mt-6 max-w-2xl mx-auto w-full animate-[slide-up_0.6s_ease-out]">

              <div className="bg-white/80 backdrop-blur-2xl rounded-[2.5rem] p-6 sm:p-8 shadow-[0_20px_50px_-15px_rgba(140,179,105,0.2)] border border-white">
                <h2 className="text-2xl font-extrabold text-[#3D5A2B] mb-2 text-center tracking-tight">Today&apos;s Adventure</h2>
                <p className="text-center text-[#8CB369] text-xs font-bold uppercase tracking-widest mb-3">
                  Built together with Sprout
                </p>
                {revisionNotice && (
                  <p className="text-center text-[#3D5A2B]/70 text-sm font-bold mb-5 animate-[slide-up_0.4s_ease-out]">
                    {revisionNotice}
                  </p>
                )}
                {!revisionNotice && <div className="mb-8" />}

                <div className="relative pl-6 sm:pl-10">
                  {/* The Vertical Path Line */}
                  <div className="absolute left-[1.35rem] sm:left-[2.35rem] top-4 bottom-10 w-1.5 bg-[#DDEBCF] rounded-full" />

                  {tasks.map((task, index) => {
                    const isCompleted = task.status === 'completed';
                    const delay = index * 0.15;

                    return (
                      <div
                        key={task.id}
                        className="relative mb-10 last:mb-0 group animate-[slide-in-left_0.5s_ease-out_both]"
                        style={{ animationDelay: `${delay}s` }}
                      >
                        {/* Path Node */}
                        <div className={`absolute -left-6 sm:-left-10 top-5 w-6 h-6 rounded-full border-4 border-white shadow-sm z-10 transition-colors duration-500 ${isCompleted ? 'bg-[#8CB369] shadow-[0_0_15px_rgba(140,179,105,0.5)]' : 'bg-[#DDEBCF]'}`} />

                        {/* Task Card */}
                        <div className={`bg-white rounded-[2rem] p-5 border-2 transition-all duration-300 ${
                          isCompleted
                            ? 'border-[#DDEBCF] bg-[#F8F4EC]/50 opacity-80'
                            : 'border-transparent shadow-[0_10px_30px_-15px_rgba(61,90,43,0.15)] hover:shadow-[0_15px_35px_-10px_rgba(140,179,105,0.3)] hover:-translate-y-1 hover:border-[#DDEBCF]/50'
                        }`}>
                          <div className="flex justify-between items-start gap-4">
                            <div>
                              <div className="flex items-center gap-2 mb-1.5">
                                <span className={`text-xs font-bold uppercase tracking-wider ${isCompleted ? 'text-[#8CB369]/60' : 'text-[#8CB369]'}`}>
                                  {task.category}
                                </span>
                                <span className="w-1 h-1 rounded-full bg-[#8CB369]/30" />
                                <span className="text-xs font-bold text-[#3D5A2B]/50 flex items-center gap-1">
                                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                  {task.estimatedTime}
                                </span>
                              </div>
                              <h3 className={`text-xl font-bold ${isCompleted ? 'text-[#3D5A2B]/60 line-through decoration-[#8CB369]/40 decoration-2' : 'text-[#3D5A2B]'}`}>
                                {task.title}
                              </h3>
                            </div>

                            {!isCompleted ? (
                              <button
                                onClick={() => startTask(task.id)}
                                className="bg-[#8CB369] text-white p-3.5 rounded-[1.25rem] hover:bg-[#7aa056] hover:scale-110 active:scale-95 transition-all shadow-md group-hover:shadow-lg flex-shrink-0"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="translate-x-0.5"><polygon points="6 3 20 12 6 21 6 3"/></svg>
                              </button>
                            ) : (
                              <div className="w-12 h-12 bg-[#DDEBCF] rounded-[1.25rem] flex items-center justify-center text-[#8CB369] flex-shrink-0">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {earnedCompletion && (
                  <div className="mt-8 bg-[#F8F4EC] rounded-[2rem] p-6 border border-[#DDEBCF] text-center animate-[slide-up_0.5s_ease-out]">
                    <div className="text-4xl mb-3">{careGiftEmoji[earnedCompletion.earnedCareGift]}</div>
                    <p className="text-[#8CB369] text-xs font-bold uppercase tracking-widest mb-2">
                      Adventure complete
                    </p>
                    <h3 className="text-2xl font-extrabold text-[#3D5A2B] mb-3">
                      You brought back a little {careGiftLabels[earnedCompletion.earnedCareGift]}.
                    </h3>
                    <p className="text-[#3D5A2B]/70 font-medium leading-relaxed mb-5">
                      Take it to Sprout so you can grow together.
                    </p>
                    <Link
                      href="/care"
                      className="inline-flex items-center justify-center bg-[#8CB369] text-white font-extrabold px-6 py-3 rounded-[1.5rem] hover:bg-[#7aa056] hover:scale-105 active:scale-95 transition-all shadow-md"
                    >
                      Visit Sprout
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STATE: FOCUS MODE */}
          {appState === 'focus' && (
            <div className="flex-1 flex flex-col items-center justify-center px-6 -mt-10 animate-[slide-up_0.6s_ease-out]">
              <div className="w-full max-w-sm relative">

                {/* Huge Progress Ring behind card */}
                <div className="absolute -inset-10 flex items-center justify-center -z-10 opacity-30 pointer-events-none">
                   <svg width="100%" height="100%" viewBox="0 0 100 100" className="progress-ring overflow-visible">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#DDEBCF" strokeWidth="2" />
                    <circle
                      cx="50" cy="50" r="45"
                      fill="none"
                      stroke="#8CB369"
                      strokeWidth="4"
                      strokeLinecap="round"
                      className="progress-ring__circle"
                      strokeDasharray="283"
                      strokeDashoffset={283 - (283 * focusProgress) / 100}
                    />
                  </svg>
                </div>

                <div className="bg-white/90 backdrop-blur-2xl rounded-[3rem] p-8 shadow-[0_25px_60px_-15px_rgba(140,179,105,0.4)] border-2 border-white text-center relative overflow-hidden group">
                  {/* Shimmer effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />

                  <div className="bg-[#DDEBCF]/50 text-[#8CB369] text-sm font-bold uppercase tracking-widest py-1.5 px-4 rounded-full inline-block mb-4">
                    In Progress
                  </div>

                  <h2 className="text-2xl font-extrabold text-[#3D5A2B] mb-8 leading-tight">
                    {tasks.find(t => t.id === activeTaskId)?.title}
                  </h2>

                  <button
                    onClick={completeFocusTask}
                    className="w-full bg-gradient-to-r from-[#8CB369] to-[#7aa056] text-white font-extrabold text-lg py-5 px-8 rounded-[1.75rem] hover:scale-105 active:scale-95 transition-all shadow-[0_15px_30px_-10px_rgba(140,179,105,0.6)] flex items-center justify-center gap-3 relative overflow-hidden"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                    We did it!
                  </button>

                  <button
                    onClick={() => setAppState('journey')}
                    className="mt-6 text-[#3D5A2B]/50 font-bold text-sm hover:text-[#3D5A2B] transition-colors"
                  >
                    Pause for now
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>

        {/* Input Bar */}
        {appState !== 'focus' && (
          <div className="fixed bottom-0 left-0 right-0 p-4 sm:p-6 bg-gradient-to-t from-[#F8F4EC] via-[#F8F4EC]/95 to-transparent z-40 pb-8 animate-[slide-up_0.5s_ease-out]">
            <div className="max-w-2xl mx-auto">
              <form onSubmit={handleSend} className="flex items-center gap-3 bg-white/90 backdrop-blur-2xl p-2.5 pl-6 rounded-[2.5rem] shadow-[0_15px_40px_-15px_rgba(61,90,43,0.2)] border-2 border-white focus-within:shadow-[0_20px_50px_-10px_rgba(140,179,105,0.3)] focus-within:border-[#DDEBCF] transition-all">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={tasks.length > 0 ? 'Tell Sprout if something needs to change...' : 'Tell Sprout your plan...'}
                  className="flex-1 bg-transparent border-none outline-none text-[#3D5A2B] placeholder-[#8CB369]/60 font-semibold text-[1.1rem]"
                  disabled={isTyping}
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isTyping}
                  className="bg-[#8CB369] text-white p-4 rounded-full hover:bg-[#7aa056] hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed shadow-md flex-shrink-0 group"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ml-0.5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
