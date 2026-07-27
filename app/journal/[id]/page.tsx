import Link from "next/link";
import { notFound } from "next/navigation";
import { memoryCards } from "@/data/memoryCards";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function JournalDetail({ params }: PageProps) {
  const { id } = await params;

  const card = memoryCards.find((item) => item.id === id);

  if (!card) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#F8F5EF] px-6 py-8">
      <div className="max-w-md mx-auto space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#2D4A22]">
            🌱 Growth Moment
          </h1>

          <p className="text-[#7C9A6D] mt-2">
            Captured by Sprout
          </p>
        </div>

        {/* Story Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E8E0D5] space-y-5">
          <p className="text-sm text-[#8B8B8B]">
            📅 {card.date}
          </p>

          <h2 className="text-2xl font-bold text-[#2D4A22]">
            ⭐ {card.title}
          </h2>

          <span className="inline-block rounded-full bg-[#EAF5E2] px-4 py-2 text-sm text-[#4F6F3C]">
            {card.category}
          </span>

          <div className="border-t border-[#EFE8DC]" />

          <p className="leading-8 text-[#2D4A22]">
            {card.reflection}
          </p>

          <div className="rounded-2xl bg-[#F5FAF1] p-5">
            <p className="italic text-[#5A7D4A] leading-7">
              "Every little step helps you grow into someone even stronger.
              I'm proud of you."
            </p>

            <p className="mt-4 font-semibold text-[#2D4A22]">
              — Sprout 🌱
            </p>
          </div>
        </div>

        <Link
          href="/journal"
          className="block rounded-full bg-[#2D4A22] py-3 text-center font-semibold text-white hover:bg-[#3A5B2C] transition"
        >
          Back to Memory Garden
        </Link>
      </div>
    </main>
  );
}