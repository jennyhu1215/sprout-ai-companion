// app/components/GrowthTree.tsx
import { mockGrowth } from '@/data/mockData';

export default function GrowthTree() {
  const seedsDisplay = Array.from({ length: mockGrowth.totalSeeds }, (_, i) =>
    i < mockGrowth.seedsCollected ? '🌰' : '○'
  );

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E8E0D5] text-center space-y-4">
      <div className="text-8xl py-4">🌳</div>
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
    </div>
  );
}