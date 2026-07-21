'use client';

import Image from 'next/image';

export type AvatarState =
  | 'idle'
  | 'waving'
  | 'cheering'
  | 'thinking'
  | 'sleeping';

interface AvatarProps {
  state: AvatarState;
  onClick?: () => void;
  onLongPress?: () => void;
}

const avatarImages: Record<AvatarState, string> = {
  idle: '/avatar_hugging.png',
  waving: '/avatar_waving.png',
  cheering: '/avatar_cheering.png',
  thinking: '/avatar_thinking.png',
  sleeping: '/avatar_sleeping.png',
};

export default function Avatar({
  state,
  onClick,
  onLongPress,
}: AvatarProps) {

  const animation = () => {
    switch (state) {
      case 'cheering':
        return 'animate-bounce';

      case 'thinking':
        return 'animate-pulse';

      case 'sleeping':
        return 'opacity-70';

      default:
        return 'animate-[float_3s_ease-in-out_infinite]';
    }
  };

  return (
    <div
      onClick={onClick}
      onContextMenu={(e) => {
        e.preventDefault();
        onLongPress?.();
      }}
      className={`
        cursor-pointer
        transition-all
        duration-300
        hover:scale-105
        active:scale-95
        ${animation()}
      `}
    >
      <div className="relative w-[220px] h-[220px]">

        <Image
          key={state}
          src={avatarImages[state]}
          alt={state}
          fill
          priority
          className="object-contain"
        />

      </div>
    </div>
  );
}