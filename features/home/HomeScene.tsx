'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

/* ============================================================
   SPROUT BRAIN CONTEXT (placeholder)
   ------------------------------------------------------------
   Everything Sprout "knows" about today lives here. Every field
   is optional and currently unset — this is the seam where a
   real SproutBrain provider (progress store, streak tracker,
   mood detector, achievements log) gets wired in later without
   touching any animation, layout, or interaction code below.
   Nothing in the component should ever hardcode a stat or a
   line of dialogue directly — it always reads from this object.
   ============================================================ */

type TimeOfDay = 'morning' | 'afternoon' | 'evening';

interface SproutContext {
  childName: string;
  timeOfDay: TimeOfDay;
  todayXP?: number;
  todayProgress?: number; // 0–1, fraction of today's adventure completed
  currentStreak?: number;
  mood?: 'happy' | 'excited' | 'calm' | 'proud';
  emotion?: 'happy' | 'excited' | 'calm' | 'proud';
  achievements?: string[];
  currentAdventureId?: string;
}

function getTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

/** Placeholder context builder. Swap the static fields for a real
 * SproutBrain provider later — the rest of the component only
 * ever reads from the returned object. */
function useSproutContext(): SproutContext {
  return useMemo(
    () => ({
      childName: 'Emma',
      timeOfDay: getTimeOfDay(),
      todayXP: undefined,
      todayProgress: undefined,
      currentStreak: undefined,
      mood: undefined,
      emotion: undefined,
      achievements: undefined,
      currentAdventureId: undefined,
    }),
    []
  );
}

/** Derives a simple level from XP. Placeholder math — replace once
 * a real progression curve exists in SproutBrain. */
function getLevel(context: SproutContext): number {
  if (typeof context.todayXP !== 'number') return 1;
  return Math.max(1, Math.floor(context.todayXP / 100) + 1);
}

/** Sprout-initiated greetings, grouped by time of day. Once
 * todayProgress / currentStreak are wired up, branch on them
 * here first, falling back to these pools. */
function getSproutGreeting(context: SproutContext): string {
  const { timeOfDay, todayProgress, currentStreak } = context;

  if (typeof todayProgress === 'number' && todayProgress > 0) {
    return "Welcome back! Let's pick up where we left off.";
  }
  if (typeof currentStreak === 'number' && currentStreak > 1) {
    return `Day ${currentStreak} together! I'm so proud of us.`;
  }

  const pools: Record<TimeOfDay, string[]> = {
    morning: ["Good morning! I'm ready for today!", 'Hi! I missed you!', "Let's start the day together!"],
    afternoon: ['Welcome back! I missed you.', 'We have one adventure waiting!', 'Ready to grow together?'],
    evening: ['You did great today!', 'Let\u2019s finish one last adventure.', "I'm so glad you're here."],
  };

  const pool = pools[timeOfDay];
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Sprout's excited line the moment it leads the way somewhere. */
function getExcitementMessage(): string {
  const messages = ["Let's go!", "I'm ready!", 'Our adventure starts now!', 'Come on!'];
  return messages[Math.floor(Math.random() * messages.length)];
}

/* ============================================================
   DESTINATIONS — the branch / leaf system
   ------------------------------------------------------------
   Each destination is a living leaf that grows from Sprout.
   Positions and sizes are refined for generous breathing room,
   larger interactive footprints, and zero overlap with Sprout.
   ============================================================ */

interface Destination {
  id: string;
  label: string;
  emoji: string;
  message: string;
  route: string;
  size: 'primary' | 'secondary';
  offset: { x: number; y: number };
  control: { x: number; y: number };
  delay: number; // ms, staggers the branch growth
}

const DESTINATIONS: Destination[] = [
  {
    id: 'adventure',
    label: "Today's Adventure",
    emoji: '🍃',
    message: "Let's begin today's adventure!",
    route: '/planning',
    size: 'primary',
    offset: { x: 0, y: -220 },
    control: { x: 0, y: -130 },
    delay: 0,
  },
  {
    id: 'journal',
    label: 'Journal',
    emoji: '🍃',
    message: "Let's remember today together.",
    route: '/journal',
    size: 'secondary',
    offset: { x: -210, y: 25 },
    control: { x: -110, y: -10 },
    delay: 70,
  },
  {
  id: 'care',
  label: 'Take Care',
  emoji: '🍃',
  message: "I'll show you how to help me.",
  route: '/care',
  size: 'secondary',
  offset: { x: 210, y: 25 },
  control: { x: 110, y: -10 },
  delay: 140,
},
];

/** Fixed ambient particles around Sprout — positions/timings are
 * hand-picked rather than Math.random() so the first render on
 * the server and the client always agree. */
const PARTICLES: { x: number; y: number; delay: number; duration: number }[] = [
  { x: -95, y: -195, delay: 0, duration: 4200 },
  { x: 135, y: -210, delay: 600, duration: 3800 },
  { x: -210, y: 55, delay: 1200, duration: 4600 },
  { x: 205, y: -45, delay: 300, duration: 4000 },
  { x: -65, y: 200, delay: 900, duration: 4400 },
  { x: 90, y: 230, delay: 1500, duration: 3600 },
  { x: -160, y: -90, delay: 1800, duration: 4100 },
];

/* ============================================================
   IDLE BEHAVIOR + SCENE STATE
   ============================================================ */

type IdleAction = 'none' | 'blink' | 'lookLeft' | 'lookRight' | 'wiggle';

/** `activating` is the only state that ever leads to navigation.
 * `branchesOpen` is tracked separately since the branch system
 * can be open while Sprout is otherwise idle or welcoming. */
type Scene = 'idle' | 'welcoming' | 'activating';

export default function HomeScene() {
  const router = useRouter();
  const context = useSproutContext();
  const level = getLevel(context);
  const avatarInitial = context.childName.charAt(0).toUpperCase();

  const [scene, setScene] = useState<Scene>('idle');
  const [speech, setSpeech] = useState<{ text: string; visible: boolean }>({ text: '', visible: false });
  const [idleAction, setIdleAction] = useState<IdleAction>('none');
  const [hovering, setHovering] = useState(false);

  const [branchesOpen, setBranchesOpen] = useState(false);
  const [reacting, setReacting] = useState(false); // brief happy pop when branches open
  const [hoveredLeafId, setHoveredLeafId] = useState<string | null>(null);
  const [litLeafId, setLitLeafId] = useState<string | null>(null);

  // Click-to-navigate sequence sub-states (shared by Sprout & leaves)
  const [glowExpand, setGlowExpand] = useState(false);
  const [jumping, setJumping] = useState(false);
  const [landing, setLanding] = useState(false);
  const [pageFading, setPageFading] = useState(false);

  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const schedule = (fn: () => void, delay: number) => {
    const id = setTimeout(fn, delay);
    timeoutsRef.current.push(id);
    return id;
  };

  // Mirrors `scene` / `branchesOpen` for use inside timeout callbacks
  // without stale closures.
  const sceneRef = useRef<Scene>(scene);
  useEffect(() => {
    sceneRef.current = scene;
  }, [scene]);

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(clearTimeout);
      timeoutsRef.current = [];
    };
  }, []);

  /* -------------------------------------------------
     WELCOME MOMENT — Sprout speaks first, unprompted.
     ------------------------------------------------- */
  useEffect(() => {
    schedule(() => {
      if (sceneRef.current !== 'idle') return;
      setScene('welcoming');
      setSpeech({ text: getSproutGreeting(context), visible: true });
      schedule(() => {
        setSpeech((s) => ({ ...s, visible: false }));
        schedule(() => setScene('idle'), 700);
      }, 4200);
    }, 1500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* -------------------------------------------------
     IDLE BEHAVIOR LOOP — Sprout is alive even when
     nobody is doing anything. Subtle, irregular, never
     more than one gesture at a time. Keeps running while
     the branches are open, since Sprout is still "waiting."
     ------------------------------------------------- */
  useEffect(() => {
    if (scene === 'activating') return;
    let cancelled = false;

    const actions: IdleAction[] = ['blink', 'blink', 'lookLeft', 'lookRight', 'wiggle'];

    const tick = () => {
      if (cancelled) return;
      const next = actions[Math.floor(Math.random() * actions.length)];
      setIdleAction(next);

      const holdTime = next === 'blink' ? 220 : 650;
      schedule(() => {
        if (!cancelled) setIdleAction('none');
      }, holdTime);

      const nextDelay = 3800 + Math.random() * 4500;
      schedule(() => {
        if (!cancelled) tick();
      }, nextDelay);
    };

    schedule(tick, 2600 + Math.random() * 1800);

    return () => {
      cancelled = true;
    };
  }, [scene]);

  /* -------------------------------------------------
     BRANCH SYSTEM — cursor approaching Sprout (or a
     first tap, for touch) grows the branches instantly.
     Destinations are visible & clickable within ~300ms;
     the decorative branch line may keep drawing a little
     longer than that.
     ------------------------------------------------- */
  const openBranches = () => {
    if (branchesOpen || sceneRef.current === 'activating') return;
    setBranchesOpen(true);
    setReacting(true);
    schedule(() => setReacting(false), 700);
  };

  const handleHeroMouseEnter = () => {
    setHovering(true);
    openBranches();
  };

  /* -------------------------------------------------
     CLICK-TO-NAVIGATE SEQUENCE — shared by Sprout's
     "begin adventure" tap and every leaf tap.
     0ms glow · 250ms speech · 500ms jump ·
     850ms landing bounce · 1100ms fade · 1400ms navigate
     ------------------------------------------------- */
  const beginJourney = (action: { message: string; route: string }) => {
    if (sceneRef.current === 'activating') return;

    setScene('activating');
    setSpeech({ text: '', visible: false });
    setIdleAction('none');
    setGlowExpand(true);

    schedule(() => setSpeech({ text: action.message, visible: true }), 250);
    schedule(() => setJumping(true), 500);
    schedule(() => {
      setJumping(false);
      setLanding(true);
    }, 850);
    schedule(() => setPageFading(true), 1100);
    schedule(() => router.push(action.route), 1400);
  };

  /* First tap on Sprout opens the branches and stops there.
     Once the branches are open, tapping Sprout again begins
     Today's Adventure — Adventure stays the default path
     without hiding Journal or Care Guide. */
  const handleSproutClick = () => {
    if (scene === 'activating') return;
    if (!branchesOpen) {
      openBranches();
      return;
    }
    beginJourney({ message: getExcitementMessage(), route: '/planning' });
  };

  const handleLeafClick = (destination: Destination) => {
    if (scene === 'activating' || !branchesOpen) return;
    setLitLeafId(destination.id);
    beginJourney({ message: destination.message, route: destination.route });
  };

  const handleParentClick = () => {
    router.push('/parent');
  };

  const interactive = scene !== 'activating';
  const showSpeech = speech.visible;

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-12px); }
          }
          @keyframes jump-magical {
            0% { transform: translateY(0) scale(1); }
            30% { transform: translateY(-40px) scale(1.1) rotate(3deg); }
            60% { transform: translateY(-10px) scale(1.05) rotate(-2deg); }
            100% { transform: translateY(-55px) scale(1.15); }
          }
          @keyframes landing-bounce {
            0% { transform: translateY(-55px) scale(1.15); }
            45% { transform: translateY(4px) scale(0.96); }
            75% { transform: translateY(-6px) scale(1.02); }
            100% { transform: translateY(0px) scale(1); }
          }
          @keyframes sprout-pop {
            0% { transform: scale(1); }
            40% { transform: scale(1.08); }
            100% { transform: scale(1); }
          }
          @keyframes expand-glow {
            0% { transform: scale(0.8); opacity: 0.2; }
            50% { transform: scale(1.4); opacity: 0.7; }
            100% { transform: scale(2); opacity: 0.9; }
          }
          @keyframes glow-pulse {
            0%, 100% { opacity: 0.55; transform: scale(1); }
            50% { opacity: 0.85; transform: scale(1.08); }
          }
          @keyframes glow-boost {
            0% { opacity: 0.55; transform: scale(1); }
            35% { opacity: 0.95; transform: scale(1.22); }
            100% { opacity: 0.55; transform: scale(1); }
          }
          @keyframes bubble-pop {
            0% { opacity: 0; transform: scale(0.8) translateY(10px); }
            15% { opacity: 1; transform: scale(1) translateY(0); }
            85% { opacity: 1; transform: scale(1) translateY(0); }
            100% { opacity: 0; transform: scale(0.94) translateY(-4px); }
          }
          @keyframes page-fade {
            0% { opacity: 1; transform: scale(1); }
            100% { opacity: 0; transform: scale(1.03); filter: blur(4px); }
          }
          @keyframes sprout-blink {
            0%, 100% { transform: scaleY(1); }
            50% { transform: scaleY(0.9); }
          }
          @keyframes sprout-look-left {
            0%, 100% { transform: rotate(0deg) translateX(0); }
            50% { transform: rotate(-4deg) translateX(-4px); }
          }
          @keyframes sprout-look-right {
            0%, 100% { transform: rotate(0deg) translateX(0); }
            50% { transform: rotate(4deg) translateX(4px); }
          }
          @keyframes sprout-wiggle {
            0%, 100% { transform: rotate(0deg); }
            25% { transform: rotate(-3deg); }
            75% { transform: rotate(3deg); }
          }
          @keyframes leaf-sway {
            0%, 100% { transform: rotate(-3deg) translateY(0px); }
            50% { transform: rotate(3deg) translateY(-3px); }
          }
          @keyframes particle-float {
            0% { opacity: 0; transform: translateY(0) scale(0.6); }
            15% { opacity: 0.8; }
            50% { opacity: 0.5; transform: translateY(-18px) scale(1); }
            85% { opacity: 0.8; }
            100% { opacity: 0; transform: translateY(-34px) scale(0.6); }
          }

          .animate-float { animation: float 5s ease-in-out infinite; }
          .animate-jump { animation: jump-magical 0.5s cubic-bezier(0.25, 1, 0.5, 1) forwards; }
          .animate-landing { animation: landing-bounce 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
          .animate-sprout-pop { animation: sprout-pop 0.6s ease-out; }
          .animate-glow-expand { animation: expand-glow 0.9s cubic-bezier(0.1, 0.9, 0.2, 1) forwards; }
          .animate-glow-pulse { animation: glow-pulse 4.5s ease-in-out infinite; }
          .animate-glow-boost { animation: glow-boost 0.7s ease-out; }
          .animate-speech { animation: bubble-pop 4.2s ease-in-out forwards; }
          .page-transition { animation: page-fade 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
          .idle-blink { animation: sprout-blink 0.22s ease-in-out; }
          .idle-look-left { animation: sprout-look-left 0.65s ease-in-out; }
          .idle-look-right { animation: sprout-look-right 0.65s ease-in-out; }
          .idle-wiggle { animation: sprout-wiggle 0.65s ease-in-out; }
          .animate-leaf-sway { animation: leaf-sway 3.2s ease-in-out infinite; }
          .animate-particle-float { animation: particle-float 4s ease-in-out infinite; }

          .branch-path {
            stroke-dasharray: 1;
            transition: stroke-dashoffset 0.32s ease-out, stroke 0.25s ease, stroke-width 0.25s ease;
          }

          @media (prefers-reduced-motion: reduce) {
            .animate-float, .animate-glow-pulse, .animate-glow-boost, .animate-leaf-sway,
            .animate-particle-float, .idle-blink, .idle-look-left, .idle-look-right,
            .idle-wiggle, .animate-sprout-pop { animation: none !important; }
          }
        `,
        }}
      />

      <div
        className={`min-h-screen bg-[#F8F4EC] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#F8F4EC] via-[#F8F4EC] to-[#DDEBCF]/30 text-[#3D5A2B] font-sans flex flex-col relative overflow-hidden select-none ${
          pageFading ? 'page-transition' : ''
        }`}
      >
        {/* Ambient Glow — always gently alive, boosted when the
            branches open, expanded fully when a journey begins */}
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] bg-[#8CB369]/20 rounded-full blur-[100px] pointer-events-none z-0 transition-all duration-700 ${
            glowExpand ? 'animate-glow-expand' : reacting ? 'animate-glow-boost' : 'animate-glow-pulse'
          } ${branchesOpen ? 'bg-[#8CB369]/30' : ''}`}
        />

        {/* Top Header */}
        <header className="px-6 py-6 flex items-center justify-between z-20">
          <div className="flex items-center gap-3 bg-white/80 backdrop-blur-xl px-3 py-2 pr-4 rounded-[1.25rem] shadow-[0_8px_20px_-10px_rgba(140,179,105,0.2)] border border-white">
            <span className="flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-br from-[#8CB369] to-[#3D5A2B] text-white font-bold text-sm shrink-0">
              {avatarInitial}
            </span>
            <span className="flex flex-col items-start leading-tight">
              <span className="font-bold text-[#3D5A2B] text-sm">{context.childName}</span>
              <span className="text-[#3D5A2B]/60 text-xs font-semibold">Level {level}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleParentClick}
            aria-label="Open Parent Dashboard"
            className="flex items-center justify-center w-11 h-11 bg-white/80 backdrop-blur-xl rounded-full shadow-[0_8px_20px_-10px_rgba(140,179,105,0.2)] border border-white text-[#3D5A2B]/60 hover:text-[#3D5A2B] hover:scale-105 transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-[#8CB369]/40"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.418 3.582-8 8-8s8 3.582 8 8" />
            </svg>
          </button>
        </header>

        {/* Center Hero Section — Sprout's world */}
        <div
          className="flex-1 flex flex-col items-center justify-center px-4 z-10 pb-16"
          onMouseEnter={handleHeroMouseEnter}
          onMouseLeave={() => setHovering(false)}
        >
          <div className="relative w-[320px] h-[320px] sm:w-[360px] sm:h-[360px]">
            {/* 1. Branches — decorative organic lines growing from Sprout toward each leaf. */}
            <svg
              viewBox="-240 -240 480 480"
              className="absolute inset-0 w-full h-full overflow-visible pointer-events-none z-10"
              aria-hidden="true"
            >
              {DESTINATIONS.map((dest) => {
                const isLit = litLeafId === dest.id;
                return (
                  <path
                    key={dest.id}
                    className="branch-path"
                    d={`M0,0 Q${dest.control.x},${dest.control.y} ${dest.offset.x},${dest.offset.y}`}
                    fill="none"
                    stroke={isLit ? '#F2C14E' : '#8CB369'}
                    strokeWidth={isLit ? 3.5 : 2.5}
                    strokeLinecap="round"
                    pathLength={1}
                    style={{
                      strokeDashoffset: branchesOpen ? 0 : 1,
                      transitionDelay: `${dest.delay}ms`,
                      opacity: 0.85,
                    }}
                  />
                );
              })}
            </svg>

            {/* Particles — tiny ambient life around Sprout */}
            {PARTICLES.map((p, i) => (
              <div
                key={i}
                className={`absolute top-1/2 left-1/2 pointer-events-none transition-opacity duration-500 z-15 ${
                  branchesOpen ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ transform: `translate(calc(-50% + ${p.x}px), calc(-50% + ${p.y}px))` }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full bg-[#8CB369]/70 animate-particle-float"
                  style={{ animationDelay: `${p.delay}ms`, animationDuration: `${p.duration}ms` }}
                />
              </div>
            ))}

            {/* 2. Sprout Layer (z-20) */}
            <button
              type="button"
              disabled={!interactive}
              onClick={handleSproutClick}
              aria-label={branchesOpen ? "Begin today's adventure with Sprout" : 'Wake Sprout up'}
              className="absolute inset-0 z-25 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#8CB369]/40 rounded-full cursor-pointer"
            >
              <div
                className={`relative w-full h-full transition-transform duration-500 ${
                  jumping ? 'animate-jump' : landing ? 'animate-landing' : 'animate-float'
                } ${hovering && interactive ? 'scale-105' : ''} ${reacting ? 'animate-sprout-pop' : ''}`}
              >
                <div
                  className={`relative w-full h-full ${
                    idleAction === 'blink'
                      ? 'idle-blink'
                      : idleAction === 'lookLeft'
                      ? 'idle-look-left'
                      : idleAction === 'lookRight'
                      ? 'idle-look-right'
                      : idleAction === 'wiggle'
                      ? 'idle-wiggle'
                      : ''
                  }`}
                >
                  <Image
                    src="/sprout1.png"
                    alt="Sprout Companion"
                    fill
                    className="object-contain drop-shadow-2xl"
                    priority
                  />
                </div>
              </div>
            </button>

            {/* 3. Leaf Interaction Layer (z-30) — Sits ABOVE Sprout so leaves never get blocked */}
            <div className="absolute inset-0 pointer-events-none z-30 overflow-visible">
              {DESTINATIONS.map((dest) => {
                const isHovered = hoveredLeafId === dest.id;
                const isLit = litLeafId === dest.id;
                const isPrimary = dest.size === 'primary';

                const leafDimensions = isPrimary
                  ? 'w-[124px] h-[124px] sm:w-[136px] sm:h-[136px]'
                  : 'w-[104px] h-[104px] sm:w-[114px] sm:h-[114px]';

                const emojiSize = isPrimary ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl';
                const labelSize = isPrimary ? 'text-xs sm:text-sm font-extrabold' : 'text-[11px] sm:text-xs font-bold';

                return (
                  <div
                    key={dest.id}
                    className={`absolute top-1/2 left-1/2 transition-all duration-300 ease-out pointer-events-auto ${
                      branchesOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                    style={{
                      transform: `translate(-50%, -50%) translate(${dest.offset.x}px, ${dest.offset.y}px) scale(${
                        branchesOpen ? 1 : 0.4
                      })`,
                      transitionDelay: `${dest.delay}ms`,
                    }}
                  >
                    <button
                      type="button"
                      disabled={!interactive || !branchesOpen}
                      tabIndex={branchesOpen ? 0 : -1}
                      onClick={() => handleLeafClick(dest)}
                      onMouseEnter={() => setHoveredLeafId(dest.id)}
                      onMouseLeave={() => setHoveredLeafId(null)}
                      aria-label={dest.label}
                      className={`group flex flex-col items-center justify-center gap-1 ${leafDimensions} rounded-[65%_35%_60%_40%/55%_45%_65%_35%] bg-gradient-to-br from-[#DDEBCF] to-[#8CB369]/60 border border-white/75 backdrop-blur-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-[#8CB369]/40 transition-transform duration-300 cursor-pointer ${
                        isHovered ? 'scale-110' : isLit ? 'scale-110' : 'animate-leaf-sway'
                      }`}
                      style={{
                        boxShadow: isLit
                          ? '0 0 32px 8px rgba(242,193,78,0.6), 0 14px 30px -10px rgba(140,179,105,0.45)'
                          : isHovered
                          ? '0 0 26px 6px rgba(140,179,105,0.5), 0 14px 30px -10px rgba(140,179,105,0.4)'
                          : isPrimary
                          ? '0 14px 32px -10px rgba(140,179,105,0.4)'
                          : '0 10px 24px -10px rgba(140,179,105,0.3)',
                      }}
                    >
                      <span className={`${emojiSize} leading-none`}>{dest.emoji}</span>
                      <span className={`${labelSize} text-[#3D5A2B] text-center leading-tight px-1.5`}>
                        {dest.label}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* 4. Speech bubble layer (z-40) */}
            {showSpeech && (
              <div className="absolute -top-32 sm:-top-36 left-1/2 -translate-x-1/2 z-40 animate-speech pointer-events-none" aria-live="polite">
                <div className="bg-white px-6 py-3.5 rounded-[1.75rem] shadow-[0_15px_35px_-10px_rgba(140,179,105,0.3)] border border-white text-[#3D5A2B] font-extrabold text-lg sm:text-xl whitespace-nowrap relative">
                  {speech.text}
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-r border-b border-white/50" />
                </div>
              </div>
            )}
          </div>

          {/* Greeting card — informational, not interactive */}
          <div
            className={`mt-10 bg-white/80 backdrop-blur-xl px-8 py-5 rounded-[2rem] shadow-[0_15px_40px_-15px_rgba(140,179,105,0.2)] border border-white text-center max-w-sm w-full transition-transform duration-500 z-20 ${
              hovering && interactive ? '-translate-y-1 shadow-[0_20px_45px_-15px_rgba(140,179,105,0.3)]' : ''
            }`}
          >
            <h2 className="text-2xl font-bold text-[#3D5A2B] mb-1">Hi {context.childName}!</h2>
            <p className="text-[#3D5A2B]/70 font-medium text-sm">
              {branchesOpen ? 'Tap a leaf, or tap Sprout for today\u2019s adventure.' : 'Sprout is waiting for you.'}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}