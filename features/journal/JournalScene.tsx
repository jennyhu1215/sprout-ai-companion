'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

/* ============================================================
   MOCK DATA
   ============================================================ */

type FlowerType = 'sunflower' | 'lavender' | 'tulip';

interface Memory {
  id: string;
  date: string;
  trait: string;
  description: string;
  flowerType: FlowerType;
  reflection: string[];
}

const MEMORIES: Memory[] = [
  {
    id: '1',
    date: 'July 22, 2026',
    trait: 'Independence',
    description: 'Completed homework without reminders, finding a quiet rhythm of your own.',
    flowerType: 'sunflower',
    reflection: [
      "I remember how independent you were today.",
      "You took charge of your time so gently.",
      "I was so proud watching you grow."
    ],
  },
  {
    id: '2',
    date: 'July 20, 2026',
    trait: 'Courage',
    description: 'Started math even though it felt difficult. You took a deep breath and tried anyway.',
    flowerType: 'lavender',
    reflection: [
      "I remember how brave you were today.",
      "Even when things felt hard, you didn't give up.",
      "I was so proud watching you try."
    ],
  },
  {
    id: '3',
    date: 'July 18, 2026',
    trait: 'Responsibility',
    description: 'Finished piano practice before dinner, showing beautiful dedication to your growth.',
    flowerType: 'tulip',
    reflection: [
      "I remember your focus and dedication today.",
      "Taking care of your promises makes our garden shine.",
      "Every step forward is a joy to share."
    ],
  },
];

/* ============================================================
   BOTANICAL ILLUSTRATIONS
   ============================================================ */

const BotanicalFlower = ({ type, className = '' }: { type: FlowerType; className?: string }) => {
  switch (type) {
    case 'sunflower':
      return (
        <svg viewBox="0 0 100 120" className={`w-full h-full overflow-visible ${className}`}>
          <defs>
            <linearGradient id="sunflower-stem" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8A9A80" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#8A9A80" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path d="M50,110 Q47,70 50,40" fill="none" stroke="url(#sunflower-stem)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M49,80 Q35,75 38,60 Q45,65 49,80" fill="#8A9A80" opacity="0.6" />
          <path d="M51,90 Q65,85 62,70 Q55,75 51,90" fill="#8A9A80" opacity="0.5" />
          <g transform="translate(50, 40)">
            {[...Array(14)].map((_, i) => (
              <path
                key={i}
                d="M0,0 Q-4,-15 0,-22 Q4,-15 0,0"
                fill={i % 2 === 0 ? "#D9C27E" : "#C5AE6A"}
                opacity="0.85"
                transform={`rotate(${i * (360 / 14)})`}
              />
            ))}
            <circle cx="0" cy="0" r="7" fill="#5A5043" opacity="0.9" />
            <circle cx="0" cy="0" r="5" fill="#4A433A" />
          </g>
        </svg>
      );
    case 'lavender':
      return (
        <svg viewBox="0 0 100 120" className={`w-full h-full overflow-visible ${className}`}>
          <defs>
            <linearGradient id="lavender-stem" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8A9A80" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#8A9A80" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <path d="M50,110 Q52,70 50,30" fill="none" stroke="url(#lavender-stem)" strokeWidth="1.5" />
          <path d="M51,95 Q42,75 44,50" fill="none" stroke="url(#lavender-stem)" strokeWidth="1" />
          <path d="M50,85 Q60,65 57,40" fill="none" stroke="url(#lavender-stem)" strokeWidth="1" />
          <g transform="translate(50, 35)">
            {[...Array(8)].map((_, i) => (
              <ellipse
                key={`main-${i}`}
                cx={Math.sin(i) * 3}
                cy={-i * 4 + 10}
                rx="2.5" ry="4"
                fill="#A59CB8"
                opacity="0.8"
                transform={`rotate(${i * 15})`}
              />
            ))}
          </g>
          <g transform="translate(45, 52)">
            {[...Array(5)].map((_, i) => (
              <ellipse key={`left-${i}`} cx={Math.sin(i) * 2} cy={-i * 4} rx="2" ry="3.5" fill="#8E82A5" opacity="0.7" />
            ))}
          </g>
          <g transform="translate(56, 44)">
            {[...Array(6)].map((_, i) => (
              <ellipse key={`right-${i}`} cx={Math.sin(i) * 2} cy={-i * 4} rx="2" ry="3.5" fill="#A59CB8" opacity="0.8" />
            ))}
          </g>
        </svg>
      );
    case 'tulip':
      return (
        <svg viewBox="0 0 100 120" className={`w-full h-full overflow-visible ${className}`}>
          <defs>
            <linearGradient id="tulip-stem" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8A9A80" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#8A9A80" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="tulip-petal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D4AEAE" />
              <stop offset="100%" stopColor="#B58D8D" />
            </linearGradient>
          </defs>
          <path d="M50,110 Q55,75 50,45" fill="none" stroke="url(#tulip-stem)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M49,95 Q35,70 42,45 Q47,70 49,95" fill="#8A9A80" opacity="0.5" />
          <path d="M51,105 Q70,80 60,55 Q55,80 51,105" fill="#8A9A80" opacity="0.4" />
          <g transform="translate(50, 45)">
            <path d="M-8,-15 C-12,-3 -6,0 0,0 C6,0 12,-3 8,-15 C4,-5 -4,-5 -8,-15 Z" fill="#A88282" opacity="0.6" />
            <path d="M-10,-5 C-12,-22 -3,-28 0,-28 C3,-28 12,-22 10,-5 C5,0 -5,0 -10,-5 Z" fill="url(#tulip-petal)" opacity="0.9" />
            <path d="M-4,0 C-7,-18 0,-25 0,-25 C0,-25 7,-18 4,0 C2,2 -2,2 -4,0 Z" fill="#E3C3C3" opacity="0.7" />
          </g>
        </svg>
      );
    default:
      return null;
  }
};

/* ============================================================
   MAIN COMPONENT
   ============================================================ */

export default function JournalScene() {
  const router = useRouter();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedMemory, setSelectedMemory] = useState<Memory | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  // Slow ambient particles / dust
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; duration: number; delay: number }[]>([]);

  useEffect(() => {
    const generated = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: Math.random() * 15 + 15,
      delay: Math.random() * 5,
    }));
    setParticles(generated);
  }, []);

  const handleBack = () => {
    if (selectedMemory) {
      setSelectedMemory(null);
      return;
    }
    setIsLeaving(true);
    setTimeout(() => router.push('/'), 1200);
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
            50% { transform: translateY(-6px) scale(1.01); }
          }
          @keyframes slow-sway {
            0%, 100% { transform: rotate(-1deg); }
            50% { transform: rotate(1deg); }
          }
          @keyframes fade-in-up {
            0% { opacity: 0; transform: translateY(30px); }
            100% { opacity: 1; transform: translateY(0); }
          }
          @keyframes cinematic-open {
            0% { opacity: 0; transform: scale(0.95) translateY(20px); filter: blur(4px); }
            100% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0px); }
          }
          @keyframes story-exit {
            0% { opacity: 1; filter: blur(0px); transform: scale(1); }
            100% { opacity: 0; filter: blur(8px); transform: scale(0.98); }
          }

          .animate-drift { animation: ambient-drift linear infinite; }
          .animate-breathe { animation: gentle-breathe 10s ease-in-out infinite; }
          .animate-sway { animation: slow-sway 8s ease-in-out infinite; transform-origin: bottom center; }
          .animate-enter { animation: fade-in-up 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
          .animate-cinematic { animation: cinematic-open 1s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
          .animate-exit { animation: story-exit 1.2s cubic-bezier(0.4, 0, 0.2, 1) forwards; }

          .font-story { font-family: ui-serif, Georgia, Cambria, "Times New Roman", Times, serif; }

          .no-scrollbar::-webkit-scrollbar { display: none; }
          .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        `,
        }}
      />

      <div
        className={`min-h-screen bg-[#F8F6F0] text-[#2A3B22] font-sans flex flex-col relative overflow-hidden select-none ${
          isLeaving ? 'animate-exit' : ''
        }`}
      >
        {/* Soft Ambient Environment / Lighting */}
        <div className="fixed inset-0 pointer-events-none z-0 flex items-center justify-center">
          <div className="absolute w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] bg-gradient-to-tr from-[#E3E9DD]/40 to-[#F1EAD7]/40 rounded-full blur-[100px] opacity-70 animate-breathe" />
        </div>

        {/* Floating Dust / Pollen */}
        {particles.map((p) => (
          <div
            key={p.id}
            className="fixed rounded-full bg-[#D4C391]/40 pointer-events-none z-0 animate-drift"
            style={{
              width: `${Math.random() * 3 + 2}px`,
              height: `${Math.random() * 3 + 2}px`,
              left: `${p.x}%`,
              top: `${p.y}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}

        {/* Delicate Foliage Framing */}
        <div className="fixed top-0 left-0 w-64 h-64 pointer-events-none opacity-30 mix-blend-multiply z-0">
          <svg viewBox="0 0 100 100" className="w-full h-full animate-sway">
            <path d="M0,0 Q30,10 50,40" fill="none" stroke="#8A9A80" strokeWidth="1" />
            <path d="M10,5 Q25,20 20,35 Q5,20 10,5" fill="#8A9A80" />
            <path d="M30,10 Q45,20 45,30 Q30,25 30,10" fill="#8A9A80" opacity="0.6" />
          </svg>
        </div>

        {/* Return / Back Button */}
        <button
          onClick={handleBack}
          className="absolute top-10 left-8 z-50 flex items-center gap-3 text-[#8A9A80] hover:text-[#2A3B22] transition-colors duration-500 focus:outline-none cursor-pointer"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span className="text-sm tracking-widest uppercase font-light">
            {selectedMemory ? 'Return to Garden' : 'Return'}
          </span>
        </button>

        {!selectedMemory ? (
          <>
            {/* Header / Sprout Area (Garden View) */}
            <header className="relative pt-24 pb-16 px-6 z-20 flex flex-col items-center justify-center shrink-0 animate-enter" style={{ animationDelay: '0.1s' }}>
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 mb-8 animate-breathe drop-shadow-sm pointer-events-none">
                 <Image
                    src="/sprout1.png"
                    alt="Sprout resting gently"
                    fill
                    className="object-contain"
                    priority
                  />
              </div>

              <div className="flex flex-col items-center gap-4 text-center max-w-lg">
                <h1 className="font-story text-4xl sm:text-5xl text-[#2A3B22] font-normal tracking-wide">
                  Memory Garden
                </h1>
                <p className="text-[#8A9A80] text-sm sm:text-base tracking-wider font-light uppercase">
                  A quiet place for moments we&apos;ve grown
                </p>
              </div>
            </header>

            {/* Editorial Story Flow (Garden List) */}
            <main className="flex-1 w-full max-w-3xl mx-auto px-6 pb-32 z-10 overflow-y-auto no-scrollbar relative">
              <div className="flex flex-col gap-0">
                {MEMORIES.map((memory, index) => {
                  const isHovered = hoveredId === memory.id;

                  return (
                    <div
                      key={memory.id}
                      onMouseEnter={() => setHoveredId(memory.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => setSelectedMemory(memory)}
                      className="group relative flex flex-col sm:flex-row items-center gap-10 py-16 sm:py-24 border-b border-[#8A9A80]/10 last:border-0 opacity-0 animate-enter cursor-pointer"
                      style={{ animationDelay: `${0.3 + index * 0.2}s` }}
                    >
                      {/* Flower Illustration */}
                      <div className="w-full sm:w-2/5 flex justify-center shrink-0 pointer-events-none">
                        <div className={`relative w-32 h-40 sm:w-40 sm:h-48 transition-transform duration-1000 origin-bottom ${
                          isHovered ? 'scale-105 rotate-1' : 'scale-100 rotate-0'
                        }`}>
                          <div className={`absolute inset-0 bg-white/40 blur-2xl rounded-full transition-opacity duration-1000 ${
                            isHovered ? 'opacity-100' : 'opacity-0'
                          }`} />
                          <BotanicalFlower type={memory.flowerType} className="relative z-10 animate-sway" />
                        </div>
                      </div>

                      {/* Editorial Text Content */}
                      <div className="w-full sm:w-3/5 flex flex-col text-center sm:text-left z-10">
                        <span className="text-[#8A9A80] tracking-widest uppercase text-xs mb-3 font-light">
                          {memory.date}
                        </span>

                        <h2 className="font-story text-3xl sm:text-4xl text-[#2A3B22] mb-4 transition-colors duration-500 group-hover:text-[#4A5542]">
                          {memory.trait}
                        </h2>

                        <p className="text-[#5C6656] text-sm sm:text-base leading-loose font-light max-w-sm mx-auto sm:mx-0">
                          {memory.description}
                        </p>

                        <div className={`mt-8 flex items-center justify-center sm:justify-start gap-3 text-[#8A9A80] transition-all duration-700 ${
                          isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
                        }`}>
                          <span className="text-xs tracking-widest uppercase">
                            Revisit moment
                          </span>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-70">
                            <path d="M5 12h14M12 5l7 7-7 7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </main>
          </>
        ) : (
          /* ============================================================
             IMMERSIVE STORYBOOK MEMORY VIEW ("Revisit Moment")
             ============================================================ */
          <div className="absolute inset-0 z-30 bg-[#F8F6F0]/95 backdrop-blur-md flex flex-col items-center justify-center px-6 overflow-y-auto no-scrollbar animate-cinematic">

            {/* Ambient soft glow behind immersive card */}
            <div className="absolute w-[600px] h-[600px] bg-gradient-to-tr from-[#E3E9DD]/60 to-[#F5EEDB]/60 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative w-full max-w-2xl mx-auto flex flex-col items-center text-center py-20 z-10">

              {/* Large Botanical Illustration */}
              <div className="relative w-40 h-48 sm:w-48 sm:h-56 mb-8 animate-sway">
                <div className="absolute inset-0 bg-white/60 blur-3xl rounded-full" />
                <BotanicalFlower type={selectedMemory.flowerType} className="relative z-10" />
              </div>

              {/* Date & Title */}
              <span className="text-[#8A9A80] tracking-widest uppercase text-xs mb-3 font-light">
                {selectedMemory.date}
              </span>
              <h1 className="font-story text-4xl sm:text-5xl text-[#2A3B22] mb-6 font-normal">
                {selectedMemory.trait}
              </h1>

              {/* Handwritten style paragraph */}
              <p className="font-story italic text-[#5C6656] text-lg sm:text-xl leading-relaxed max-w-lg mb-12">
                &ldquo;{selectedMemory.description}&rdquo;
              </p>

              {/* Divider element */}
              <div className="w-12 h-[1px] bg-[#8A9A80]/30 mb-12" />

              {/* Sprout's Reflection */}
              <div className="flex flex-col sm:flex-row items-center gap-6 bg-white/70 backdrop-blur-sm px-8 py-6 rounded-[2.5rem] border border-white/80 shadow-[0_10px_30px_-10px_rgba(140,179,105,0.15)] max-w-lg">
                <div className="relative w-20 h-20 shrink-0 animate-breathe">
                  <Image
                    src="/sprout1.png"
                    alt="Sprout"
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="flex flex-col text-center sm:text-left gap-1">
                  <span className="text-[#8A9A80] text-[10px] tracking-widest uppercase font-light">Sprout&apos;s Reflection</span>
                  {selectedMemory.reflection.map((line, idx) => (
                    <p key={idx} className="font-story text-[#2A3B22] text-sm sm:text-base font-normal">
                      {line}
                    </p>
                  ))}
                </div>
              </div>

              {/* Return to Garden Button at bottom */}
              <button
                onClick={() => setSelectedMemory(null)}
                className="mt-16 text-xs uppercase tracking-widest text-[#8A9A80] hover:text-[#2A3B22] transition-colors duration-300 py-2 px-6 rounded-full border border-[#8A9A80]/20 hover:border-[#2A3B22]/40"
              >
                ← Return to Garden
              </button>
            </div>
          </div>
        )}

        {/* Soft Fade at bottom */}
        <div className="fixed bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#F8F6F0] to-transparent pointer-events-none z-20" />
      </div>
    </>
  );
}