interface Props {
  onStart?: () => void;
}

export default function PlanningGuidance({
  onStart,
}: Props) {
  return (
    <div className="bg-[#F5FAF2] border border-[#D8EBCF] rounded-3xl p-5 shadow-sm">

      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">🌱</span>

        <div>
          <h3 className="font-bold text-[#2D4A22]">
            Sprout's Suggestion
          </h3>

          <p className="text-xs text-[#6A8A63]">
            Personalized Planning Guidance
          </p>
        </div>
      </div>

      <p className="text-[#2D4A22] leading-7">
        Last Tuesday math took longer than expected.
      </p>

      <p className="text-[#2D4A22] leading-7 mt-3">
        If we finish it before piano,
        you'll have more time to relax later.
      </p>

      <button
        onClick={onStart}
        className="
        mt-5
        w-full
        rounded-2xl
        bg-[#2D4A22]
        text-white
        py-3
        font-bold
        hover:scale-[1.02]
        transition
        "
      >
        🌱 Let's Try This Plan
      </button>

    </div>
  );
}