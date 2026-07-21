'use client';

import { useState } from 'react';
import { useEffect } from 'react';

import Greeting from '@/components/Greeting';
import Avatar from '@/components/Avatar';
import AIBubble from '@/components/AIBubble';
import TodayAdventureCard from '@/components/TodayAdventureCard';
import TodayGrowth from '@/components/TodayGrowth';
import BottomNavigation from '@/components/BottomNavigation';
import PlanningGuidance from "@/components/PlanningGuidance";

type AvatarState =
  | 'idle'
  | 'waving'
  | 'cheering'
  | 'thinking'
  | 'sleeping';

const idleMessages = [
  "Hi Emma! 🌱",
  "I'm happy you're back!",
  "Let's grow together today!",
  "Ready for another adventure?",
  "I believe in you!",
];

export default function Home() {
  const [avatarState, setAvatarState] =
    useState<AvatarState>('idle');
    useEffect(() => {

  const animations: AvatarState[] = [
    'idle',
    'thinking',
    'waving',
  ];

  const timer = setInterval(() => {

    if (avatarState !== 'idle') return;

    const random =
      animations[Math.floor(Math.random() * animations.length)];

    setAvatarState(random);

    setTimeout(() => {
      setAvatarState('idle');
    }, 1500);

  }, 9000);

  return () => clearInterval(timer);

}, [avatarState]);

  const [bubbleText, setBubbleText] = useState(
    "Hi Emma! Ready to grow together today?"
  );

  const randomGreeting = () => {
    const random =
      idleMessages[Math.floor(Math.random() * idleMessages.length)];

    setBubbleText(random);
  };

  const handleAvatarClick = () => {
    setAvatarState('waving');

    randomGreeting();

    setTimeout(() => {
      setAvatarState('idle');
    }, 1200);
  };

  const handleAvatarLongPress = () => {
    setAvatarState('cheering');

    setBubbleText(
      "You're doing amazing! I'm proud of you! 🌟"
    );

    setTimeout(() => {
      setAvatarState('idle');
    }, 1800);
  };

  const handleStartAdventure = () => {
    setAvatarState('thinking');

    setBubbleText(
      "Let's make a plan together!"
    );

    setTimeout(() => {
      setAvatarState('idle');
    }, 1200);
  };

  const handleTaskComplete = () => {
    setAvatarState('cheering');

    setBubbleText(
      "You earned a seed! 🌰 Every small step helps you grow."
    );

    setTimeout(() => {
      setAvatarState('idle');

      setBubbleText(
        "I'm so proud of your progress!"
      );
    }, 2200);
  };

  return (
    <main className="min-h-screen bg-[#FAF7F0] pb-28">

      <div className="max-w-md mx-auto px-5 py-5 space-y-5">

        <Greeting />

        <div className="flex items-center justify-center gap-5">

          <Avatar
            state={avatarState}
            onClick={handleAvatarClick}
            onLongPress={handleAvatarLongPress}
          />

          <AIBubble
            text={bubbleText}
            state={avatarState}
          />

        </div>

        <TodayAdventureCard
          onTaskComplete={handleTaskComplete}
          onStartAdventure={handleStartAdventure}
        />

        <TodayGrowth />

      </div>

      <BottomNavigation />

    </main>
  );
}