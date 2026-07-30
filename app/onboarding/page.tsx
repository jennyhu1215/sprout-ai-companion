// app/onboarding/page.tsx
'use client';

import { useState } from 'react';

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [childName, setChildName] = useState('');
  const [childAge, setChildAge] = useState('');
  const [interests, setInterests] = useState('');
  const [goals, setGoals] = useState('');
  const [challenges, setChallenges] = useState('');

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = () => {
    // Mock submit - navigate to home
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] flex flex-col items-center justify-center px-6 py-8">
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-sm border border-[#E8E0D5]">
        {/* Progress Indicator */}
        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all ${
                i === step ? 'w-8 bg-[#2D4A22]' : 'w-2 bg-[#E8E0D5]'
              }`}
            />
          ))}
        </div>

        {/* Step 1: Child Info */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="text-center">
              <span className="text-4xl">🌱</span>
              <h2 className="text-xl font-bold text-[#2D4A22] mt-2">
                Meet Your Child
              </h2>
              <p className="text-sm text-[#5A7D4A]">
                Let&apos;s get to know who Sprout will grow with.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-[#2D4A22] block mb-1">
                  Child&apos;s Name
                </label>
                <input
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="e.g., Emma"
                  className="w-full bg-[#FAF7F0] border border-[#E8E0D5] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2D4A22] transition"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-[#2D4A22] block mb-1">
                  Age
                </label>
                <input
                  type="number"
                  value={childAge}
                  onChange={(e) => setChildAge(e.target.value)}
                  placeholder="e.g., 8"
                  className="w-full bg-[#FAF7F0] border border-[#E8E0D5] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2D4A22] transition"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Interests & Goals */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="text-center">
              <span className="text-4xl">🎯</span>
              <h2 className="text-xl font-bold text-[#2D4A22] mt-2">
                What Does Your Child Love?
              </h2>
              <p className="text-sm text-[#5A7D4A]">
                This helps Sprout personalize daily adventures.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-[#2D4A22] block mb-1">
                  Interests
                </label>
                <input
                  type="text"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  placeholder="e.g., Piano, Art, Sports"
                  className="w-full bg-[#FAF7F0] border border-[#E8E0D5] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2D4A22] transition"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-[#2D4A22] block mb-1">
                  Goals
                </label>
                <input
                  type="text"
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  placeholder="e.g., Finish homework on time"
                  className="w-full bg-[#FAF7F0] border border-[#E8E0D5] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2D4A22] transition"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Challenges */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="text-center">
              <span className="text-4xl">💪</span>
              <h2 className="text-xl font-bold text-[#2D4A22] mt-2">
                Any Challenges?
              </h2>
              <p className="text-sm text-[#5A7D4A]">
                Sprout will offer extra support where it&apos;s needed.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-[#2D4A22] block mb-1">
                  Challenges
                </label>
                <input
                  type="text"
                  value={challenges}
                  onChange={(e) => setChallenges(e.target.value)}
                  placeholder="e.g., Math, Focus, Organizing"
                  className="w-full bg-[#FAF7F0] border border-[#E8E0D5] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#2D4A22] transition"
                />
              </div>
              <div className="bg-[#F0F7ED] rounded-xl p-3">
                <p className="text-xs text-[#5A7D4A]">
                  🌱 Optional: You can skip this and adjust later.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3 mt-6">
          {step > 1 && (
            <button
              onClick={handleBack}
              className="flex-1 border border-[#E8E0D5] text-[#2D4A22] rounded-full py-3 font-medium hover:bg-[#F0F7ED] transition"
            >
              Back
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={handleNext}
              className="flex-1 bg-[#2D4A22] text-white rounded-full py-3 font-medium hover:opacity-90 transition shadow-sm"
            >
              Continue →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="flex-1 bg-[#2D4A22] text-white rounded-full py-3 font-medium hover:opacity-90 transition shadow-sm"
            >
              🌱 Start Growing
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <p className="text-xs text-gray-400 mt-6">Step {step} of 3</p>
    </div>
  );
}
