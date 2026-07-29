export type CareGiftId = 'sunshine' | 'kindness' | 'courage';

export type GrowthTrait =
  | 'persistence'
  | 'kindness'
  | 'courage'
  | 'independence'
  | 'self-care'
  | 'emotional-awareness'
  | 'planning';

export type CareCompletion = {
  giftId: CareGiftId;
  giftLabel: string;
  trait: string;
  reflection: string;
};

export type AdventureCompletion = {
  id: string;
  adventureTitle: string;
  completedTaskTitles: string[];
  completedAt: string;
  primaryGrowthTrait: GrowthTrait;
  earnedCareGift: CareGiftId;
  childReflection: string;
  journalMilestoneTitle: string;
  journalMilestoneStory: string;
  parentInsight: string;
  giftShared: boolean;
};

export type GrowthMilestone = {
  id: string;
  createdAt: string;
  title: string;
  story: string;
  growthTrait: GrowthTrait;
  careGift: CareGiftId;
  parentInsight: string;
  originalAdventureTitle?: string;
};

export type GrowthState = {
  giftInventory: Record<CareGiftId, number>;
  adventures: AdventureCompletion[];
  milestones: GrowthMilestone[];
  currentAdventureId: string | null;
};
