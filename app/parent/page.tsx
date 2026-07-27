'use client';

import Link from 'next/link';

export default function ParentPage() {
  return (
    <main className="min-h-screen bg-[#FAF7F0] px-5 py-6">

      <div className="max-w-md mx-auto space-y-5">

        <h1 className="text-3xl font-bold text-[#2D4A22]">
          👨‍👩‍👧 Parent Insights
        </h1>

        {/* Weekly Story */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E8E0D5]">

          <h2 className="text-xl font-bold text-[#2D4A22]">
            This Week's Growth Story
          </h2>

          <div className="mt-4 space-y-3 text-[#4F6946] leading-7">

            <p>
              Emma became more confident planning her after-school activities.
            </p>

            <p>
              She independently completed homework three times this week.
            </p>

            <p>
              When math felt difficult, she chose to start with it first instead of avoiding it.
            </p>

            <p className="font-medium">
              🌱 Small moments like these help build lifelong planning habits.
            </p>

          </div>

        </div>

        {/* Highlights */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5]">

          <h2 className="text-lg font-semibold text-[#2D4A22] mb-4">
            Highlights
          </h2>

          <div className="space-y-3 text-[#4F6946]">

            <p>⭐ 3 Independent Plans</p>

            <p>🌰 8 Seeds Earned</p>

            <p>💪 Confidence Improved</p>

          </div>

        </div>

        {/* AI Reflection */}
        <div className="bg-[#EAF5E2] rounded-3xl p-5">

          <h2 className="font-semibold text-[#2D4A22]">
            🤖 AI Reflection
          </h2>

          <p className="mt-3 text-[#4F6946] leading-7">
            Emma is beginning to make thoughtful decisions without reminders.
            Keep celebrating the effort, not just the results.
          </p>

        </div>

        <Link
          href="/"
          className="block text-center rounded-full bg-[#2D4A22] text-white py-3 font-semibold"
        >
          Back Home
        </Link>

      </div>

    </main>
  );
}