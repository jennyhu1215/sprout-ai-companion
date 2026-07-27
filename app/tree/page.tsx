'use client';

import Link from 'next/link';

export default function TreePage() {
  return (
    <main className="min-h-screen bg-[#FAF7F0] px-5 py-6">

      <div className="max-w-md mx-auto space-y-5">

        <h1 className="text-3xl font-bold text-[#2D4A22]">
          🌳 My Growth
        </h1>

        {/* Tree */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E8E0D5] text-center">

          <div className="text-7xl">
            🌱
          </div>

          <h2 className="mt-4 text-xl font-bold text-[#2D4A22]">
            Seedling
          </h2>

          <p className="text-[#6F8A63] mt-1">
            3 / 5 Seeds Collected
          </p>

        </div>

        {/* Today's Progress */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5]">

          <h2 className="text-lg font-semibold text-[#2D4A22]">
            Today's Progress
          </h2>

          <p className="text-3xl mt-3">
            🌰🌰🌰○○
          </p>

        </div>

        {/* Milestones */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5]">

          <h2 className="text-lg font-semibold text-[#2D4A22] mb-3">
            Recent Milestones
          </h2>

          <div className="space-y-3 text-[#4F6946]">

            <p>⭐ Finished homework independently</p>

            <p>⭐ Planned my afternoon</p>

            <p>⭐ Practiced piano without reminders</p>

          </div>

        </div>

        {/* Next Goal */}

        <div className="bg-[#EAF5E2] rounded-3xl p-5">

          <h2 className="font-semibold text-[#2D4A22]">
            🌱 Next Goal
          </h2>

          <p className="text-[#5A7D4A] mt-2">
            Collect 2 more seeds to grow your next leaf!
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