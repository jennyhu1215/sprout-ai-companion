// components/GrowthTree.tsx
import { mockGrowth } from '@/data/mockData';

export default function GrowthTree() {
  const seedsDisplay = Array.from({ length: mockGrowth.totalSeeds }, (_, i) =>
    i < mockGrowth.seedsCollected ? '🌰' : '○'
  );

  return (
    <div className="bg-gradient-to-b from-[#F0F7ED] to-white rounded-3xl p-6 shadow-sm border border-[#E8E0D5] text-center space-y-4">
      {/* Tree Hero */}
      <div className="text-8xl py-2 relative inline-block">
        <span className="block">🌳</span>
        {/* Decorative elements */}
        <span className="absolute -top-2 -right-8 text-2xl">☀️</span>
        <span className="absolute -bottom-2 -left-6 text-xl">🦋</span>
      </div>

      {/* Stage badge */}
      <div className="text-xs text-[#5A7D4A] bg-white/60 inline-block px-3 py-1 rounded-full">
        🌱 Stage 2 · Growing
      </div>

      {/* Seed collector */}
      <div className="space-y-2">
        <div className="flex justify-center gap-2 text-2xl">
          {seedsDisplay.map((seed, index) => (
            <span key={index} className="transition-all">
              {seed}
            </span>
          ))}
        </div>
        <p className="text-sm text-[#5A7D4A] font-medium">
          {mockGrowth.message}
        </p>
      </div>

      {/* Status */}
      <p className="text-xs text-gray-400">Today's weather: ☀️</p>
    </div>
  );
}