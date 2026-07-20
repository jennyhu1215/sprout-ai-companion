// components/AICompanionCard.tsx
import { mockAIMemory } from '@/data/mockData';

export default function AICompanionCard() {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E8E0D5] space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <span className="text-2xl">🌿</span>
        <span className="font-bold text-[#2D4A22] text-base">Sprout</span>
        <span className="ml-auto text-xs bg-[#F0F7ED] px-3 py-1 rounded-full text-[#2D4A22]">
          {mockAIMemory.badge}
        </span>
      </div>

      {/* Chat bubble */}
      <div className="bg-[#F0F7ED] rounded-2xl rounded-tl-none p-5 space-y-3">
        <p className="text-[#2D4A22] text-base leading-relaxed">
          {mockAIMemory.greeting}
          <br />
          <span className="font-medium">{mockAIMemory.memoryMessage}</span>
        </p>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 pt-2">
          <button className="bg-[#2D4A22] text-white text-sm px-5 py-2 rounded-full hover:opacity-90 transition shadow-sm">
            Yes! Let's do it first 🌟
          </button>
          <button className="bg-white border border-[#D4D0C8] text-[#2D4A22] text-sm px-5 py-2 rounded-full hover:bg-[#F0F7ED] transition">
            Let's plan together 🌱
          </button>
        </div>
      </div>
    </div>
  );
}