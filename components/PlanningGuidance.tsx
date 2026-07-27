'use client';

import { useState } from 'react';

interface PlanningGuidanceProps {
  onSubmit: (text: string) => void;
}

export default function PlanningGuidance({
  onSubmit,
}: PlanningGuidanceProps) {
  const [input, setInput] = useState('');

  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5] space-y-4">

      <div>
        <h2 className="text-lg font-bold text-[#2D4A22]">
          Plan Together
        </h2>

        <p className="text-sm text-[#5A7D4A] mt-1">
          Tell Sprout what you have today.
        </p>
      </div>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Math homework, piano practice..."
        className="w-full rounded-2xl border border-[#E8E0D5] p-4 outline-none resize-none h-24"
      />

      <button
        onClick={() => {
          if (!input.trim()) return;
          onSubmit(input);
          setInput('');
        }}
        className="w-full bg-[#2D4A22] text-white py-3 rounded-full font-semibold hover:opacity-90 transition"
      >
        ✨ Plan Together
      </button>

    </div>
  );
}