'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import type { CareCompletion, CareGiftId } from '@/features/growth/types';

export type { CareCompletion, CareGiftId } from '@/features/growth/types';

type CareSceneProps = {
  availableGifts?: Partial<Record<CareGiftId, number>>;
  growthReflection?: string;
  onGiftShared?: (completion: CareCompletion) => void;
};

type SproutEmotion = 'idle' | 'curious' | 'excited' | 'grateful';

type CareGift = {
  id: CareGiftId;
  emoji: string;
  label: string;
  actionLabel: string;
  trait: string;
  selectionDialogue: string;
  reflection: string;
  positionClass: string;
  animationClass: string;
  animationDelay: string;
  hoverTransform: string;
};

type AmbientParticle = {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
};

type CelebrationParticle = {
  id: number;
  icon: string;
  x: number;
  y: number;
  duration: number;
  delay: number;
};

const availableGiftsDefault: Record<CareGiftId, number> = {
  sunshine: 1,
  kindness: 1,
  courage: 1,
};

const careGifts: CareGift[] = [
  {
    id: 'sunshine',
    emoji: '☀️',
    label: 'Sunshine',
    actionLabel: 'Share Sunshine',
    trait: 'persistence',
    selectionDialogue: "You brought back a little sunshine from today's adventure. Would you like to share it with me?",
    reflection: 'Thank you for sharing your sunshine. You kept going today, and that helped both of us grow.',
    positionClass: 'top-[5%] left-[10%]',
    animationClass: 'animate-float-medium',
    animationDelay: '0s',
    hoverTransform: 'scale(1.08) translateY(-4px)',
  },
  {
    id: 'kindness',
    emoji: '💚',
    label: 'Kindness',
    actionLabel: 'Give Kindness',
    trait: 'self-care and empathy',
    selectionDialogue: 'You made space for kindness today. Would you like to share some with me?',
    reflection: 'Thank you. Caring for me is also practice for caring for yourself.',
    positionClass: 'top-[5%] right-[10%]',
    animationClass: 'animate-float-slow',
    animationDelay: '1s',
    hoverTransform: 'scale(1.08) translateY(-4px)',
  },
  {
    id: 'courage',
    emoji: '✨',
    label: 'Courage',
    actionLabel: 'Share Courage',
    trait: 'bravery',
    selectionDialogue: "You found courage in today's adventure. Would you like to share it with me?",
    reflection: 'I felt that courage. You did something difficult today, and we grew together.',
    positionClass: 'bottom-0 left-1/2 -translate-x-1/2',
    animationClass: 'animate-float-medium',
    animationDelay: '0.5s',
    hoverTransform: 'translateX(-50%) scale(1.08) translateY(-4px)',
  },
];

const ambientParticles: AmbientParticle[] = [
  { id: 1, x: 8, y: 22, size: 3, duration: 19, delay: 0.2 },
  { id: 2, x: 17, y: 68, size: 5, duration: 23, delay: 1.4 },
  { id: 3, x: 31, y: 14, size: 2, duration: 17, delay: 3.1 },
  { id: 4, x: 42, y: 76, size: 4, duration: 21, delay: 2.3 },
  { id: 5, x: 56, y: 20, size: 3, duration: 24, delay: 0.8 },
  { id: 6, x: 64, y: 62, size: 5, duration: 18, delay: 4.2 },
  { id: 7, x: 73, y: 36, size: 2, duration: 20, delay: 1.1 },
  { id: 8, x: 82, y: 80, size: 4, duration: 25, delay: 3.8 },
  { id: 9, x: 91, y: 18, size: 3, duration: 22, delay: 2.7 },
  { id: 10, x: 24, y: 47, size: 4, duration: 16, delay: 0.5 },
  { id: 11, x: 49, y: 90, size: 2, duration: 19, delay: 4.7 },
  { id: 12, x: 88, y: 52, size: 5, duration: 23, delay: 1.9 },
];

const initialMessage = 'You brought something back from today\'s adventure. Choose a gift to share with Sprout.';
const calmMessage = 'Small moments of growth can help both of you bloom.';
const celebrationIcons = ['💚', '✨', '🌸', '☀️'];

function buildInitialInventory(availableGifts?: Partial<Record<CareGiftId, number>>): Record<CareGiftId, number> {
  return careGifts.reduce<Record<CareGiftId, number>>(
    (inventory, gift) => ({
      ...inventory,
      [gift.id]: Math.max(0, availableGifts?.[gift.id] ?? availableGiftsDefault[gift.id]),
    }),
    { ...availableGiftsDefault }
  );
}

function buildCelebrationParticles(): CelebrationParticle[] {
  return Array.from({ length: 6 }).map((_, index) => ({
    id: index,
    icon: celebrationIcons[index % celebrationIcons.length],
    x: (index - 2.5) * 28,
    y: index % 2 === 0 ? -55 : -25,
    duration: 2.1 + index * 0.12,
    delay: index * 0.05,
  }));
}

export default function CareScene({
  availableGifts,
  growthReflection,
  onGiftShared,
}: CareSceneProps = {}) {
  const router = useRouter();

  const [selectedGiftId, setSelectedGiftId] = useState<CareGiftId | null>(null);
  const [sharedGiftId, setSharedGiftId] = useState<CareGiftId | null>(null);
  const [localInventory, setLocalInventory] = useState<Record<CareGiftId, number>>(() => buildInitialInventory(availableGifts));
  const [emotion, setEmotion] = useState<SproutEmotion>('idle');
  const [speech, setSpeech] = useState<{ text: string; visible: boolean }>({ text: '', visible: false });
  const [isLeaving, setIsLeaving] = useState(false);
  const [showHearts, setShowHearts] = useState(false);
  const [celebrationParticles, setCelebrationParticles] = useState<CelebrationParticle[]>([]);

  const selectedGift = useMemo(
    () => careGifts.find((gift) => gift.id === selectedGiftId) ?? null,
    [selectedGiftId]
  );
  const inventory = useMemo(
    () => availableGifts ? buildInitialInventory(availableGifts) : localInventory,
    [availableGifts, localInventory]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setSpeech({ text: initialMessage, visible: true });
    }, 700);

    return () => clearTimeout(timer);
  }, []);

  const handleBack = () => {
    setIsLeaving(true);
    setTimeout(() => router.push('/'), 1200);
  };

  const triggerDialogue = (text: string) => {
    setSpeech({ text, visible: true });
  };

  const handleGiftSelect = (gift: CareGift) => {
    if (inventory[gift.id] <= 0) return;

    setSelectedGiftId(gift.id);
    setEmotion('curious');
    setShowHearts(false);
    triggerDialogue(gift.selectionDialogue);
  };

  const handleShareGift = () => {
    if (!selectedGift || inventory[selectedGift.id] <= 0) return;

    const reflection = growthReflection
      ? `${selectedGift.reflection} ${growthReflection}`
      : selectedGift.reflection;

    if (!availableGifts) {
      setLocalInventory((current) => ({
        ...current,
        [selectedGift.id]: Math.max(0, current[selectedGift.id] - 1),
      }));
    }
    setSharedGiftId(selectedGift.id);
    setSelectedGiftId(null);
    setEmotion('excited');
    setShowHearts(true);
    setCelebrationParticles(buildCelebrationParticles());
    triggerDialogue(reflection);
    onGiftShared?.({
      giftId: selectedGift.id,
      giftLabel: selectedGift.label,
      trait: selectedGift.trait,
      reflection,
    });

    setTimeout(() => {
      setShowHearts(false);
      setEmotion('grateful');
      triggerDialogue(reflection);
    }, 6000);
  };

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
          @keyframes ambient-drift {
            0% { transform: translateY(0) translateX(0) scale(0.8); opacity: 0; }
            30% { opacity: 0.6; }
            70% { opacity: 0.6; }
            100% { transform: translateY(-15vh) translateX(3vw) scale(1.2); opacity: 0; }
          }
          @keyframes gentle-breathe {
            0%, 100% { transform: translateY(0) scale(1); }
            50% { transform: translateY(-6px) scale(1.02); }
          }
          @keyframes float-slow {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-12px); }
          }
          @keyframes float-medium {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-8px); }
          }
          @keyframes sprout-happy {
            0%, 100% { transform: translateY(0) scale(1); }
            30% { transform: translateY(-25px) scale(1.05) rotate(3deg); }
            70% { transform: translateY(-5px) scale(0.98) rotate(-2deg); }
          }
          @keyframes sprout-curious {
            0%, 100% { transform: translateY(0) rotate(0deg); }
            50% { transform: translateY(2px) rotate(2deg); }
          }
          @keyframes pop-in {
            0% { opacity: 0; transform: scale(0.9) translateY(10px); }
            100% { opacity: 1; transform: scale(1) translateY(0); }
          }
          @keyframes story-exit {
            0% { opacity: 1; filter: blur(0px); transform: scale(1); }
            100% { opacity: 0; filter: blur(8px); transform: scale(0.98); }
          }
          @keyframes heart-float {
            0% { opacity: 0; transform: translateY(0) scale(0.5); }
            20% { opacity: 1; transform: translateY(-20px) scale(1.2); }
            80% { opacity: 1; transform: translateY(-60px) scale(1); }
            100% { opacity: 0; transform: translateY(-80px) scale(0.8); }
          }

          .animate-drift { animation: ambient-drift linear infinite; }
          .animate-breathe { animation: gentle-breathe 8s ease-in-out infinite; }
          .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
          .animate-float-medium { animation: float-medium 4s ease-in-out infinite; }
          .animate-pop-in { animation: pop-in 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
          .animate-exit { animation: story-exit 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards; }

          .sprout-idle { animation: float-slow 5s ease-in-out infinite; }
          .sprout-curious { animation: sprout-curious 3s ease-in-out infinite; filter: brightness(0.98); }
          .sprout-excited { animation: sprout-happy 1s cubic-bezier(0.25, 1, 0.5, 1) infinite; }
          .sprout-grateful { animation: gentle-breathe 8s ease-in-out infinite; }

          .font-story { font-family: ui-serif, Georgia, Cambria, "Times New Roman", Times, serif; }

          /* Interactive Care Bubble styling */
          .care-bubble {
            box-shadow: 0 10px 25px -5px rgba(140, 179, 105, 0.2);
            transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
          }
          .care-bubble:hover {
            box-shadow: 0 15px 35px -5px rgba(140, 179, 105, 0.3);
            transform: var(--care-hover-transform);
          }
        `,
        }}
      />

      <div
        className={`min-h-screen bg-[#F8F6F0] text-[#2A3B22] font-sans flex flex-col relative overflow-hidden select-none ${
          isLeaving ? 'animate-exit' : 'animate-pop-in'
        }`}
      >
        {/* Soft Ambient Environment */}
        <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center">
          <div className="absolute w-[90vw] h-[90vw] max-w-[800px] max-h-[800px] bg-gradient-to-tr from-[#E3E9DD]/50 to-[#F1EAD7]/50 rounded-full blur-[120px] opacity-80 animate-breathe" />
        </div>

        {/* Floating Light Dust */}
        {ambientParticles.map((particle) => (
          <div
            key={particle.id}
            className="fixed rounded-full bg-[#D4C391]/30 pointer-events-none z-0 animate-drift"
            style={{
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animationDuration: `${particle.duration}s`,
              animationDelay: `${particle.delay}s`,
            }}
          />
        ))}

        {/* Ethereal Floating Hearts (Active during celebration) */}
        {showHearts && (
          <div className="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
            {celebrationParticles.map((particle) => (
              <div
                key={particle.id}
                className="absolute text-3xl sm:text-4xl drop-shadow-md"
                style={{
                  left: `calc(50% + ${particle.x}px)`,
                  top: `calc(50% + ${particle.y}px)`,
                  animation: `heart-float ${particle.duration}s ease-out forwards`,
                  animationDelay: `${particle.delay}s`,
                }}
              >
                {particle.icon}
              </div>
            ))}
          </div>
        )}

        {/* Elegant Back Button */}
        <button
          onClick={handleBack}
          className="absolute top-10 left-8 z-50 flex items-center gap-3 text-[#8A9A80] hover:text-[#2A3B22] transition-colors duration-500 focus:outline-none"
          aria-label="Return home"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span className="text-sm tracking-widest uppercase opacity-0 sm:opacity-100 font-light">Return</span>
        </button>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col items-center justify-center relative z-20 w-full px-4">
          <div className="text-center mb-8 animate-pop-in">
            <p className="text-[#8A9A80] text-xs tracking-widest uppercase font-light mb-2">Today&apos;s Gifts</p>
            <p className="font-story text-[#8A9A80] text-lg sm:text-xl font-light italic max-w-sm">
              {calmMessage}
            </p>
          </div>

          {/* Sprout & Orbiting Care Options */}
          <div className="relative flex items-center justify-center w-[340px] h-[340px] sm:w-[400px] sm:h-[400px]">
            {careGifts.map((gift) => {
              const quantity = inventory[gift.id];
              const isSelected = selectedGiftId === gift.id;
              const isUnavailable = quantity <= 0;
              const isQuiet = selectedGiftId !== null && !isSelected;

              return (
                <button
                  key={gift.id}
                  onClick={() => handleGiftSelect(gift)}
                  disabled={isUnavailable}
                  aria-label={`${gift.actionLabel}, ${quantity > 0 ? `${quantity} available` : 'already shared'}`}
                  className={`absolute care-bubble flex flex-col items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/90 backdrop-blur-md border border-white focus:outline-none ${gift.animationClass} z-30 transition-all duration-700 ${gift.positionClass}
                    ${isSelected ? 'scale-110 ring-4 ring-[#8CB369]/30' : isQuiet || isUnavailable ? 'opacity-40 scale-90' : 'opacity-100'}
                  `}
                  style={
                    {
                      animationDelay: gift.animationDelay,
                      '--care-hover-transform': gift.hoverTransform,
                    } as React.CSSProperties
                  }
                >
                  <span className="text-3xl sm:text-4xl mb-1 drop-shadow-sm">{gift.emoji}</span>
                  <span className="text-[#2A3B22] text-[10px] sm:text-xs font-bold tracking-wide uppercase">{gift.label}</span>
                  <span className="text-[#8A9A80] text-[9px] sm:text-[10px] font-bold tracking-wide uppercase mt-0.5">
                    {isUnavailable ? 'Shared' : `${quantity} available`}
                  </span>
                </button>
              );
            })}

            {/* Central Sprout */}
            <div className={`relative w-[220px] h-[220px] sm:w-[260px] sm:h-[260px] z-20 sprout-${emotion} transition-all duration-500`}>
              {/* Soft glow behind Sprout when a gift is active to draw focus */}
              <div className={`absolute inset-0 bg-white/30 blur-2xl rounded-full transition-opacity duration-700 ${selectedGiftId ? 'opacity-100' : 'opacity-0'}`} />

              <Image
                src="/sprout1.png"
                alt="Sprout"
                fill
                className="object-contain drop-shadow-2xl relative z-10"
                priority
              />
            </div>

            {/* Sprout's Speech Bubble */}
            {speech.visible && (
              <div className="absolute -top-16 sm:-top-20 left-1/2 -translate-x-1/2 z-40 animate-pop-in pointer-events-none w-max max-w-[280px]">
                <div className="bg-white/95 backdrop-blur-sm px-6 py-4 rounded-[2rem] shadow-[0_15px_35px_-10px_rgba(140,179,105,0.3)] border border-white/80 text-[#2A3B22] text-sm sm:text-base text-center leading-relaxed font-medium relative">
                  {speech.text}
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white/95 rotate-45 border-r border-b border-white/80" />
                </div>
              </div>
            )}
          </div>

          {/* Action Area (Shows choice when a gift is selected) */}
          <div className="h-32 mt-12 w-full max-w-md flex items-center justify-center relative z-30">
            {selectedGift ? (
              <div className="flex gap-4 animate-pop-in">
                <button
                  onClick={handleShareGift}
                  className="bg-white/90 backdrop-blur-xl px-8 py-4 rounded-full shadow-[0_10px_25px_-5px_rgba(140,179,105,0.2)] border border-white flex items-center gap-3 hover:scale-105 active:scale-95 transition-all text-[#2A3B22] font-bold text-lg"
                  aria-label={selectedGift.actionLabel}
                >
                  <span className="text-2xl">{selectedGift.emoji}</span> {selectedGift.actionLabel}
                </button>
              </div>
            ) : (
              !showHearts && (
                <p className="font-story text-[#8A9A80] text-lg sm:text-xl font-light italic opacity-80 animate-pop-in text-center">
                  Choose a gift to share with Sprout.
                  {sharedGiftId ? ' Thank you for helping both of you grow.' : ''}
                </p>
              )
            )}
          </div>
        </main>
      </div>
    </>
  );
}
