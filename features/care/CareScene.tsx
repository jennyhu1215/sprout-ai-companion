'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

type CareNeed = 'water' | 'food' | 'clothes' | null;
type SproutEmotion = 'idle' | 'happy' | 'excited' | 'needs-help';

export default function CareScene() {
  const router = useRouter();

  const [activeNeed, setActiveNeed] = useState<CareNeed>(null);
  const [emotion, setEmotion] = useState<SproutEmotion>('idle');
  const [speech, setSpeech] = useState<{ text: string; visible: boolean }>({ text: '', visible: false });
  const [isLeaving, setIsLeaving] = useState(false);
  const [showHearts, setShowHearts] = useState(false);

  // Floating ambient particles
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; duration: number; delay: number }[]>([]);

  useEffect(() => {
    const generated = Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: Math.random() * 10 + 15,
      delay: Math.random() * 5,
    }));
    setParticles(generated);
  }, []);

  const handleBack = () => {
    setIsLeaving(true);
    setTimeout(() => router.push('/'), 1200);
  };

  const triggerDialogue = (text: string) => {
    setSpeech({ text, visible: true });
  };

  const handleNeedClick = (need: CareNeed) => {
    if (activeNeed === need) return;
    setActiveNeed(need);
    setEmotion('needs-help');

    if (need === 'water') {
      triggerDialogue("I'm feeling a little thirsty. Could you help me?");
    } else if (need === 'food') {
      triggerDialogue("I'm getting hungry. What should we eat today?");
    } else if (need === 'clothes') {
      triggerDialogue("It's a little chilly. Can you help me pick something comfortable?");
    }
  };

  const completeCareAction = (actionText: string) => {
    // Hide choices, show happy reaction
    setActiveNeed(null);
    setEmotion('excited');
    setShowHearts(true);

    // Sprout's grateful response
    const responses = [
      "Thank you! That feels much better.",
      "You're the best friend!",
      "I feel so taken care of.",
      "Yum! That was perfect."
    ];
    triggerDialogue(responses[Math.floor(Math.random() * responses.length)]);

    // Reset after celebration
    setTimeout(() => {
      setShowHearts(false);
      setEmotion('idle');
      setSpeech({ text: '', visible: false });
    }, 4000);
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
          @keyframes sprout-needs-help {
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
          .sprout-excited { animation: sprout-happy 1s cubic-bezier(0.25, 1, 0.5, 1) infinite; }
          .sprout-needs-help { animation: sprout-needs-help 3s ease-in-out infinite; filter: brightness(0.95); }

          .font-story { font-family: ui-serif, Georgia, Cambria, "Times New Roman", Times, serif; }

          /* Interactive Care Bubble styling */
          .care-bubble {
            box-shadow: 0 10px 25px -5px rgba(140, 179, 105, 0.2);
            transition: all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
          }
          .care-bubble:hover {
            box-shadow: 0 15px 35px -5px rgba(140, 179, 105, 0.3);
            transform: scale(1.08) translateY(-4px);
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
        {particles.map((p) => (
          <div
            key={p.id}
            className="fixed rounded-full bg-[#D4C391]/30 pointer-events-none z-0 animate-drift"
            style={{
              width: `${Math.random() * 4 + 2}px`,
              height: `${Math.random() * 4 + 2}px`,
              left: `${p.x}%`,
              top: `${p.y}%`,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}

        {/* Ethereal Floating Hearts (Active during celebration) */}
        {showHearts && (
          <div className="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="absolute text-3xl sm:text-4xl drop-shadow-md"
                style={{
                  left: `calc(50% + ${(Math.random() - 0.5) * 150}px)`,
                  top: `calc(50% + ${(Math.random() - 0.5) * 50 - 50}px)`,
                  animation: `heart-float ${2 + Math.random()}s ease-out forwards`,
                  animationDelay: `${Math.random() * 0.3}s`
                }}
              >
                {['💖', '✨', '💚', '🌸'][Math.floor(Math.random() * 4)]}
              </div>
            ))}
          </div>
        )}

        {/* Elegant Back Button */}
        <button
          onClick={handleBack}
          className="absolute top-10 left-8 z-50 flex items-center gap-3 text-[#8A9A80] hover:text-[#2A3B22] transition-colors duration-500 focus:outline-none"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span className="text-sm tracking-widest uppercase opacity-0 sm:opacity-100 font-light">Return</span>
        </button>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col items-center justify-center relative z-20 w-full px-4">

          {/* Sprout & Orbiting Care Options */}
          <div className="relative flex items-center justify-center w-[340px] h-[340px] sm:w-[400px] sm:h-[400px]">

            {/* Water */}
            <button
              onClick={() => handleNeedClick('water')}
              className={`absolute care-bubble flex flex-col items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/90 backdrop-blur-md border border-white focus:outline-none animate-float-medium z-30 transition-all duration-700
                ${activeNeed === 'water' ? 'scale-110 ring-4 ring-[#8CB369]/30' : activeNeed ? 'opacity-30 scale-90' : 'opacity-100'}
              `}
              style={{ top: '5%', left: '10%', animationDelay: '0s' }}
            >
              <span className="text-3xl sm:text-4xl mb-1 drop-shadow-sm">💧</span>
              <span className="text-[#2A3B22] text-[10px] sm:text-xs font-bold tracking-wide uppercase">Water</span>
            </button>

            {/* Food */}
            <button
              onClick={() => handleNeedClick('food')}
              className={`absolute care-bubble flex flex-col items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/90 backdrop-blur-md border border-white focus:outline-none animate-float-slow z-30 transition-all duration-700
                ${activeNeed === 'food' ? 'scale-110 ring-4 ring-[#8CB369]/30' : activeNeed ? 'opacity-30 scale-90' : 'opacity-100'}
              `}
              style={{ top: '5%', right: '10%', animationDelay: '1s' }}
            >
              <span className="text-3xl sm:text-4xl mb-1 drop-shadow-sm">🍎</span>
              <span className="text-[#2A3B22] text-[10px] sm:text-xs font-bold tracking-wide uppercase">Food</span>
            </button>

            {/* Clothes */}
            <button
              onClick={() => handleNeedClick('clothes')}
              className={`absolute care-bubble flex flex-col items-center justify-center w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/90 backdrop-blur-md border border-white focus:outline-none animate-float-medium z-30 transition-all duration-700
                ${activeNeed === 'clothes' ? 'scale-110 ring-4 ring-[#8CB369]/30' : activeNeed ? 'opacity-30 scale-90' : 'opacity-100'}
              `}
              style={{ bottom: '0%', left: '50%', transform: 'translateX(-50%)', animationDelay: '0.5s' }}
            >
              <span className="text-3xl sm:text-4xl mb-1 drop-shadow-sm">🧣</span>
              <span className="text-[#2A3B22] text-[10px] sm:text-xs font-bold tracking-wide uppercase">Clothes</span>
            </button>

            {/* Central Sprout */}
            <div className={`relative w-[220px] h-[220px] sm:w-[260px] sm:h-[260px] z-20 sprout-${emotion} transition-all duration-500`}>
              {/* Soft glow behind Sprout when a need is active to draw focus */}
              <div className={`absolute inset-0 bg-white/30 blur-2xl rounded-full transition-opacity duration-700 ${activeNeed ? 'opacity-100' : 'opacity-0'}`} />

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

          {/* Action Area (Shows choices when a need is clicked) */}
          <div className="h-32 mt-12 w-full max-w-md flex items-center justify-center relative z-30">
            {activeNeed === 'water' && (
              <div className="flex gap-4 animate-pop-in">
                <button
                  onClick={() => completeCareAction('water')}
                  className="bg-white/90 backdrop-blur-xl px-8 py-4 rounded-full shadow-[0_10px_25px_-5px_rgba(140,179,105,0.2)] border border-white flex items-center gap-3 hover:scale-105 active:scale-95 transition-all text-[#2A3B22] font-bold text-lg"
                >
                  <span className="text-2xl">💧</span> Give Water
                </button>
              </div>
            )}

            {activeNeed === 'food' && (
              <div className="flex gap-4 animate-pop-in">
                <button
                  onClick={() => completeCareAction('apple')}
                  className="bg-white/90 backdrop-blur-xl px-6 py-4 rounded-full shadow-[0_10px_25px_-5px_rgba(140,179,105,0.2)] border border-white flex items-center gap-2 hover:scale-105 active:scale-95 transition-all text-[#2A3B22] font-bold"
                >
                  <span className="text-2xl">🍎</span> Crisp Apple
                </button>
                <button
                  onClick={() => completeCareAction('berries')}
                  className="bg-white/90 backdrop-blur-xl px-6 py-4 rounded-full shadow-[0_10px_25px_-5px_rgba(140,179,105,0.2)] border border-white flex items-center gap-2 hover:scale-105 active:scale-95 transition-all text-[#2A3B22] font-bold"
                >
                  <span className="text-2xl">🫐</span> Sweet Berries
                </button>
              </div>
            )}

            {activeNeed === 'clothes' && (
              <div className="flex gap-4 animate-pop-in">
                <button
                  onClick={() => completeCareAction('scarf')}
                  className="bg-white/90 backdrop-blur-xl px-6 py-4 rounded-full shadow-[0_10px_25px_-5px_rgba(140,179,105,0.2)] border border-white flex items-center gap-2 hover:scale-105 active:scale-95 transition-all text-[#2A3B22] font-bold"
                >
                  <span className="text-2xl">🧣</span> Warm Scarf
                </button>
                <button
                  onClick={() => completeCareAction('hat')}
                  className="bg-white/90 backdrop-blur-xl px-6 py-4 rounded-full shadow-[0_10px_25px_-5px_rgba(140,179,105,0.2)] border border-white flex items-center gap-2 hover:scale-105 active:scale-95 transition-all text-[#2A3B22] font-bold"
                >
                  <span className="text-2xl">👒</span> Cozy Hat
                </button>
              </div>
            )}

            {/* Default calm message when no need is selected */}
            {!activeNeed && !showHearts && (
              <p className="font-story text-[#8A9A80] text-lg sm:text-xl font-light italic opacity-80 animate-pop-in text-center">
                Sprout is feeling peaceful.
              </p>
            )}
          </div>

        </main>
      </div>
    </>
  );
}