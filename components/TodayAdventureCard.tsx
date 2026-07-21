'use client';

interface Props {
  onTaskComplete?: () => void;
  onStartAdventure?: () => void;
}

const tasks = [
  {
    title: "Math Homework",
    icon: "📐",
    duration: "20 min",
    reward: "🌰 +1 Seed",
    recommended: true,
    reason:
      "Last Tuesday this task took longer than expected.",
  },
  {
    title: "Piano Practice",
    icon: "🎹",
    duration: "30 min",
    reward: "🌰 +1 Seed",
    recommended: false,
    reason:
      "Your lesson starts at 5:00 PM.",
  },
];

export default function TodayAdventureCard({
  onTaskComplete,
  onStartAdventure,
}: Props) {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E8E0D5]">

      <div className="flex justify-between items-center mb-5">

        <h2 className="text-2xl font-bold text-[#2D4A22]">
          Today's Adventure
        </h2>

        <span className="bg-green-100 text-green-700 text-xs font-semibold px-3 py-1 rounded-full">
          AI Guided
        </span>

      </div>

      <div className="space-y-4">

        {tasks.map((task, index) => (
          <div
            key={index}
            className={`rounded-2xl p-4 border transition hover:shadow-md ${
              task.recommended
                ? "border-green-300 bg-green-50"
                : "border-[#E8E0D5] bg-[#FAF7F0]"
            }`}
          >
            <div className="flex justify-between items-start">

              <div>

                <h3 className="text-lg font-bold text-[#2D4A22]">

                  {task.icon} {task.title}

                </h3>

                <p className="text-sm text-gray-500 mt-1">

                  ⏱ {task.duration}

                </p>

                <p className="text-sm mt-1">

                  🎁 {task.reward}

                </p>

              </div>

              {task.recommended && (
                <span className="bg-yellow-100 text-yellow-700 text-xs px-3 py-1 rounded-full font-semibold">
                  ⭐ Recommended
                </span>
              )}

            </div>

            <div className="mt-3 bg-white rounded-xl p-3">

              <p className="text-xs uppercase tracking-wide text-green-600 font-bold mb-1">

                AI Reason

              </p>

              <p className="text-sm text-gray-600">

                {task.reason}

              </p>

            </div>

          </div>
        ))}

      </div>

      <button
        onClick={onStartAdventure}
        className="w-full mt-6 bg-[#2D4A22] hover:bg-[#395d2b] text-white rounded-2xl py-4 font-bold text-lg transition"
      >
        🌱 Start Adventure
      </button>

      <button
        onClick={onTaskComplete}
        className="w-full mt-3 border border-[#2D4A22] rounded-2xl py-3 font-semibold text-[#2D4A22] transition hover:bg-green-50"
      >
        ✅ Demo Complete Task
      </button>

    </div>
  );
}