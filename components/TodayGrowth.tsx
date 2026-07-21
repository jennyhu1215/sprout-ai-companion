// components/TodayGrowth.tsx
import Link from 'next/link';
import { mockGrowth } from '@/data/mockData';

export default function TodayGrowth() {
  return (
    <Link href="/tree">
      <div className="bg-white rounded-3xl px-5 py-3 shadow-sm border border-[#E8E0D5] flex items-center justify-between hover:bg-[#F0F7ED] transition cursor-pointer">
        <div className="flex items-center gap-2">
          <span className="text-lg">🌱</span>
          <span className="text-sm font-medium text-[#2D4A22]">Today's Growth</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm">🌰 {mockGrowth.seedsCollected} Seeds</span>
          <span className="text-xs text-gray-400">→</span>
        </div>
      </div>
    </Link>
  );
}