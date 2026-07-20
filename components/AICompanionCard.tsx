// app/components/AICompanionCard.tsx
import { mockAIMemory } from '@/data/mockData';

export default function AICompanionCard() {
  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5] space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl">🌿</span>
        <span className="font-bold text-[#2D4A22] text-sm">Sprout</span>
        <span className="ml-auto text-xs bg-[#F0F7ED] px-3 py-1 rounded-full text-[#2D4A22]">
          {mockAIMemory.badge}
        </span>
      </div>
      <div className="bg-[#F0F7ED] rounded-2xl rounded-tl-none p-4">
        <p className="text-[#2D4A22] text-sm leading-relaxed">
          {mockAIMemory.greeting}
          <br />
          {mockAIMemory.memoryMessage}
        </p>
      </div>
    </div>
  );
}