"use client";

import CareScene from "@/features/care/CareScene";
import { useGrowth } from "@/features/growth/GrowthProvider";

export default function CarePage() {
  const { currentAdventure, shareCareGift, state } = useGrowth();

  return (
    <CareScene
      availableGifts={state.giftInventory}
      growthReflection={currentAdventure?.childReflection}
      onGiftShared={shareCareGift}
    />
  );
}
