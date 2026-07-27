"use client";

import Link from "next/link";
import { memoryCards } from "@/data/memoryCards";

export default function MemoryGarden() {
  return (
    <main className="min-h-screen bg-[#F8F5EF] px-6 py-8">
      <div className="max-w-md mx-auto space-y-6">

        {/* Header */}

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-[#2D4A22]">
            🌼 Memory Garden
          </h1>

          <p className="text-[#5A7D4A]">
            Captured by Sprout
          </p>

          <p className="text-sm text-[#8B8B8B] italic">
            Every flower tells a story.
          </p>
        </div>

        {/* Memory Cards */}

        {memoryCards.map((card) => (
          <Link
            key={card.id}
            href={`/journal/${card.id}`}
            className="block bg-white rounded-3xl p-5 shadow-sm border border-[#E8E0D5] hover:shadow-md transition"
          >
            <p className="text-sm text-[#8B8B8B]">
              📅 {card.date}
            </p>

            <h2 className="text-xl font-semibold text-[#2D4A22] mt-2">
              ⭐ {card.title}
            </h2>

            <p className="text-[#5A7D4A] mt-3 leading-7">
              {card.summary}
            </p>

            <p className="mt-5 text-sm text-[#7C9A6D]">
              🌱 Tap to revisit this moment →
            </p>
          </Link>
        ))}

        <Link
          href="/"
          className="block text-center rounded-full bg-[#2D4A22] text-white py-3 font-semibold hover:bg-[#3A5B2C] transition"
        >
          Back Home
        </Link>

      </div>
    </main>
  );
}