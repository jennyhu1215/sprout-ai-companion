// components/AIBubble.tsx
'use client';

type AvatarState =
  | 'idle'
  | 'waving'
  | 'cheering'
  | 'thinking'
  | 'sleeping';

interface Props {
  text: string;
  state: AvatarState;
}

export default function AIBubble({
  text,
  state,
}: Props) {
  const bubbleColor = () => {
    switch (state) {
      case 'cheering':
        return 'bg-[#FFF8D6] border-[#F5D76E]';

      case 'thinking':
        return 'bg-[#EEF8EA] border-[#A8D5BA]';

      case 'sleeping':
        return 'bg-[#F3F3F3] border-[#D9D9D9]';

      default:
        return 'bg-white border-[#E8E0D5]';
    }
  };

  return (
    <div className="relative flex-1">

      {/* Bubble */}

      <div
        className={`
          rounded-3xl
          border
          shadow-sm
          p-5
          transition-all
          duration-300
          ${bubbleColor()}
        `}
      >

        <p className="text-[#2D4A22] leading-7 text-[16px] font-medium animate-pulse">

          {text}

        </p>

      </div>

      {/* Bubble Tail */}

      <div
        className="
          absolute
          left-[-10px]
          top-8
          w-5
          h-5
          rotate-45
          bg-white
          border-l
          border-b
          border-[#E8E0D5]
        "
      />

    </div>
  );
}