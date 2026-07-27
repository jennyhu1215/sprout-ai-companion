'use client';

import { Mission } from '@/lib/mockPlanner';

interface MissionCardProps {
  missions: Mission[];
}

export default function MissionCard({
  missions,
}: MissionCardProps) {
  if (missions.length === 0) return null;

  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5]">

      <div className="mb-4">
        <h2 className="text-xl font-bold text-[#2D4A22]">
          ✨ Today's Plan
        </h2>

        <p className="text-sm text-[#5A7D4A] mt-1">
          Let's take one small step at a time.
        </p>
      </div>

      <div className="space-y-3">

        {missions.map((mission, index) => (

          <div
            key={index}
            className="rounded-2xl border border-[#E8E0D5] bg-[#FAF7F0] p-4"
          >

            <div className="flex justify-between items-start">

              <div>

                <h3 className="font-semibold text-[#2D4A22]">
                  {index + 1}. {mission.title}
                </h3>

                <p className="text-sm text-[#7A8B6F] mt-1">
                  {mission.difficulty}
                </p>

              </div>

              <span className="text-sm font-medium text-[#5A7D4A]">
                {mission.duration}
              </span>

            </div>

          </div>

        ))}

      </div>

      <button
        className="w-full mt-5 rounded-full bg-[#2D4A22] text-white py-3 font-semibold hover:opacity-90 transition"
      >
        🌱 Start First Mission
      </button>

    </div>
  );
}