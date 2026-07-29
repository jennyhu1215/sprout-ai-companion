'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from "next/navigation";

export default function ParentScene() {
    const router = useRouter();
  return (
    <>
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-15px); }
          }
          @keyframes pulse-glow {
            0%, 100% { opacity: 0.2; transform: scale(0.95); }
            50% { opacity: 0.5; transform: scale(1.05); }
          }
          @keyframes slide-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-float { animation: float 6s ease-in-out infinite; }
          .animate-glow { animation: pulse-glow 5s ease-in-out infinite; }
          .animate-slide-up { animation: slide-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

          .delay-100 { animation-delay: 100ms; }
          .delay-200 { animation-delay: 200ms; }
          .delay-300 { animation-delay: 300ms; }
        `
      }} />

      <div className="min-h-screen bg-[#F8F4EC] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#F8F4EC] via-[#F8F4EC] to-[#DDEBCF]/30 text-[#3D5A2B] font-sans flex flex-col relative overflow-hidden selection:bg-[#8CB369] selection:text-white pb-20">

        {/* Ambient Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[#8CB369]/10 rounded-full blur-[120px] pointer-events-none z-0" />

        {/* Header */}
        <header className="px-6 py-6 flex items-center justify-between z-20 sticky top-0 bg-white/30 backdrop-blur-xl border-b border-white/40 shadow-[0_4px_30px_rgba(0,0,0,0.02)]">
          <button
  className="group flex items-center gap-2 text-[#8CB369] font-medium transition-all hover:opacity-80 bg-white/80 backdrop-blur-md px-4 py-2.5 rounded-[1.25rem] shadow-[0_8px_20px_-10px_rgba(140,179,105,0.2)] hover:shadow-[0_8px_20px_-8px_rgba(140,179,105,0.3)] border border-white"
  onClick={() => router.push("/")}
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

  <span>Back Home</span>
</button>

          <h1 className="text-xl font-bold text-[#3D5A2B] absolute left-1/2 -translate-x-1/2 tracking-tight">
            Parent
          </h1>

          <div className="w-[125px]" />
        </header>

        <div className="max-w-2xl mx-auto w-full px-4 sm:px-8 mt-6 z-10 flex flex-col gap-8">

          {/* Hero Section: Sprout Summary */}
          <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8 pt-4 pb-2 animate-slide-up">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 shrink-0 animate-float drop-shadow-2xl">
              <div className="absolute inset-0 bg-[#8CB369] rounded-full blur-[50px] animate-glow -z-10" />
              <Image
                src="/sprout1.png"
                alt="Sprout"
                fill
                className="object-contain"
                priority
              />
            </div>

            <div className="bg-white/90 backdrop-blur-xl rounded-[2rem] rounded-tl-sm sm:rounded-tl-[2rem] sm:rounded-bl-sm p-6 sm:p-8 shadow-[0_15px_40px_-15px_rgba(140,179,105,0.25)] border border-white relative w-full">
              <h2 className="text-2xl font-bold text-[#3D5A2B] mb-4 tracking-tight flex items-center gap-2">
                <span className="text-3xl">✨</span> Emma had a wonderful day!
              </h2>
              <div className="space-y-3 text-[1.05rem] font-medium text-[#3D5A2B]/80">
                <p className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8CB369]" />
                  She completed two important tasks.
                </p>
                <p className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8CB369]" />
                  She stayed hydrated.
                </p>
                <p className="flex items-center gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8CB369]" />
                  She reflected in her journal.
                </p>
              </div>
            </div>
          </div>

          <h3 className="text-xl font-bold text-[#3D5A2B] mt-2 mb-[-1rem] px-2 opacity-0 animate-slide-up delay-100">
            Today's Highlights
          </h3>

          {/* Highlights Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 opacity-0 animate-slide-up delay-200">

            {/* Completed Tasks */}
            <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-6 shadow-[0_10px_30px_-15px_rgba(140,179,105,0.15)] border border-white hover:-translate-y-1 transition-transform duration-300">
              <div className="flex items-center justify-between mb-5">
                <div className="w-12 h-12 rounded-[1.25rem] bg-[#DDEBCF]/50 flex items-center justify-center text-xl text-[#8CB369]">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                </div>
                <span className="bg-[#DDEBCF] text-[#3D5A2B] text-xs font-bold px-3 py-1 rounded-full">
                  2/3 Done
                </span>
              </div>
              <h4 className="font-bold text-lg mb-3">Completed Tasks</h4>
              <div className="space-y-2.5 text-sm font-medium text-[#3D5A2B]/70">
                <div className="flex items-center gap-3 bg-[#F8F4EC] p-3 rounded-2xl">
                  <div className="w-5 h-5 rounded-full bg-[#8CB369] flex items-center justify-center text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                  </div>
                  Math Homework
                </div>
                <div className="flex items-center gap-3 bg-[#F8F4EC] p-3 rounded-2xl">
                  <div className="w-5 h-5 rounded-full bg-[#8CB369] flex items-center justify-center text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                  </div>
                  Clean Room
                </div>
              </div>
            </div>

            {/* Mood & Energy */}
            <div className="flex flex-col gap-5">
              <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-6 shadow-[0_10px_30px_-15px_rgba(140,179,105,0.15)] border border-white hover:-translate-y-1 transition-transform duration-300 flex-1">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-lg">Mood</h4>
                  <span className="text-2xl">😊</span>
                </div>
                <div className="w-full bg-[#F8F4EC] rounded-full h-3.5 mb-1 overflow-hidden shadow-inner p-0.5">
                  <div className="bg-gradient-to-r from-[#8CB369] to-[#9DC877] h-full rounded-full w-[85%] relative">
                    <div className="absolute inset-0 bg-white/20 skew-x-12 animate-[shimmer_2s_infinite]" />
                  </div>
                </div>
                <div className="text-right text-xs font-bold text-[#8CB369]">Calm & Happy</div>
              </div>

              <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-6 shadow-[0_10px_30px_-15px_rgba(140,179,105,0.15)] border border-white hover:-translate-y-1 transition-transform duration-300 flex-1">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-lg">Energy</h4>
                  <span className="text-2xl">⚡</span>
                </div>
                <div className="w-full bg-[#F8F4EC] rounded-full h-3.5 mb-1 overflow-hidden shadow-inner p-0.5">
                  <div className="bg-gradient-to-r from-amber-400 to-amber-300 h-full rounded-full w-[60%] relative" />
                </div>
                <div className="text-right text-xs font-bold text-amber-500">Steady</div>
              </div>
            </div>

            {/* Hydration & Learning (Bottom Row) */}
            <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-6 shadow-[0_10px_30px_-15px_rgba(140,179,105,0.15)] border border-white hover:-translate-y-1 transition-transform duration-300 col-span-1 sm:col-span-2 flex flex-col sm:flex-row gap-6">

              <div className="flex-1 flex items-center gap-4 bg-[#F8F4EC] p-4 rounded-3xl">
                <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center text-3xl shadow-inner">
                  💧
                </div>
                <div>
                  <h4 className="font-bold text-lg text-[#3D5A2B]">Hydration</h4>
                  <div className="flex gap-1.5 mt-1.5">
                    {[1, 2, 3, 4].map((cup) => (
                      <div key={cup} className="w-3 h-8 rounded-full bg-blue-400 shadow-sm" />
                    ))}
                    <div className="w-3 h-8 rounded-full bg-blue-100 shadow-inner" />
                  </div>
                </div>
              </div>

              <div className="flex-1 flex items-center gap-4 bg-[#F8F4EC] p-4 rounded-3xl">
                <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center text-3xl shadow-inner">
                  📚
                </div>
                <div>
                  <h4 className="font-bold text-lg text-[#3D5A2B]">Learning</h4>
                  <p className="text-sm font-semibold text-[#3D5A2B]/70 mt-1 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    Read for 20 mins
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Encouragement Card */}
          <div className="mt-2 opacity-0 animate-slide-up delay-300">
            <div className="bg-gradient-to-br from-[#8CB369] to-[#7aa056] rounded-[2rem] p-8 text-center shadow-[0_15px_40px_-10px_rgba(140,179,105,0.4)] relative overflow-hidden group hover:scale-[1.02] transition-transform duration-500">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />

              <h3 className="text-white text-xl sm:text-2xl font-bold relative z-10 tracking-tight leading-snug">
                Celebrate today's progress <br className="hidden sm:block" /> instead of perfection. 🌱
              </h3>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}