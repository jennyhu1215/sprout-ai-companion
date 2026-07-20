// app/components/TodayAdventureCard.tsx
import { mockAdventure } from '@/data/mockData';

export default function TodayAdventureCard() {
  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5] space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-[#2D4A22] text-lg">
          {mockAdventure.title}
        </h2>
        <span className="bg-[#2D4A22] text-white text-xs px-3 py-1 rounded-full">
          {mockAdventure.badge}
        </span>
      </div>
      <div className="space-y-2">
        {mockAdventure.activities.map((activity, index) => (
          <div
            key={index}
            className="bg-[#FAF7F0] rounded-xl px-4 py-3 flex items-center gap-3"
          >
            <span className="text-sm text-[#2D4A22]">{activity}</span>
          </div>
        ))}
      </div>
    </div>
  );
}