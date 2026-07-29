import type { AdventureCompletion, CareGiftId, GrowthMilestone, GrowthTrait } from './types';

export const emptyGiftInventory: Record<CareGiftId, number> = {
  sunshine: 0,
  kindness: 0,
  courage: 0,
};

export const careGiftLabels: Record<CareGiftId, string> = {
  sunshine: 'Sunshine',
  kindness: 'Kindness',
  courage: 'Courage',
};

export const careGiftEmoji: Record<CareGiftId, string> = {
  sunshine: '☀️',
  kindness: '💚',
  courage: '✨',
};

export const traitLabels: Record<GrowthTrait, string> = {
  persistence: 'Persistence',
  kindness: 'Kindness',
  courage: 'Courage',
  independence: 'Independence',
  'self-care': 'Self-care',
  'emotional-awareness': 'Emotional awareness',
  planning: 'Planning',
};

export function giftForTrait(trait: GrowthTrait): CareGiftId {
  if (trait === 'kindness' || trait === 'self-care') return 'kindness';
  if (trait === 'courage' || trait === 'emotional-awareness') return 'courage';
  return 'sunshine';
}

export function inferGrowthTrait(taskTitles: string[], aiReply?: string): GrowthTrait {
  const text = `${taskTitles.join(' ')} ${aiReply ?? ''}`.toLowerCase();

  if (text.includes('kind') || text.includes('help') || text.includes('care')) return 'kindness';
  if (text.includes('brave') || text.includes('courage') || text.includes('presentation') || text.includes('nervous')) return 'courage';
  if (text.includes('calm') || text.includes('rest') || text.includes('break') || text.includes('breathe')) return 'self-care';
  if (text.includes('feeling') || text.includes('emotion') || text.includes('frustrated')) return 'emotional-awareness';
  if (text.includes('organize') || text.includes('plan') || text.includes('schedule')) return 'planning';
  if (text.includes('clean') || text.includes('room') || text.includes('alone') || text.includes('own')) return 'independence';

  return 'persistence';
}

export function reflectionForTrait(trait: GrowthTrait): string {
  switch (trait) {
    case 'kindness':
      return 'You made space for kindness today. Caring for Sprout is also practice for caring for yourself.';
    case 'self-care':
      return 'You noticed what helped you feel steady today. That self-care made room for both of you to grow.';
    case 'courage':
      return 'You did something difficult even when it felt uncomfortable. That courage helped both of you grow.';
    case 'emotional-awareness':
      return 'You paid attention to how the day felt inside. That awareness helped Sprout understand your growth too.';
    case 'independence':
      return 'You took one more step on your own today. That growing independence helped a new light appear.';
    case 'planning':
      return 'You turned a busy day into small, manageable steps. That is a real planning skill, and it helped both of you grow.';
    case 'persistence':
    default:
      return 'You stayed with something difficult today. That persistence brought back a little sunshine for both of you.';
  }
}

export function milestoneTitleForTrait(trait: GrowthTrait): string {
  switch (trait) {
    case 'independence':
      return 'A Small Step Toward Independence';
    case 'kindness':
      return 'A Moment of Kindness';
    case 'self-care':
      return 'Learning to Care Gently';
    case 'courage':
      return 'A Brave Step Forward';
    case 'emotional-awareness':
      return 'Noticing Big Feelings';
    case 'planning':
      return 'Turning a Busy Day Into Small Steps';
    case 'persistence':
    default:
      return 'Sunshine From Persistence';
  }
}

export function parentInsightForTrait(trait: GrowthTrait): string {
  switch (trait) {
    case 'kindness':
      return 'Emma practiced empathy in a way that also supported her own self-care.';
    case 'self-care':
      return 'Emma is beginning to notice what helps her feel steady and supported.';
    case 'courage':
      return 'Emma approached something difficult instead of avoiding it, which is a meaningful confidence signal.';
    case 'emotional-awareness':
      return 'Emma showed growing awareness of her internal experience, an important foundation for self-regulation.';
    case 'independence':
      return 'Emma took a step toward handling responsibilities with less support.';
    case 'planning':
      return 'Emma practiced breaking a busy day into manageable steps, a key executive-function skill.';
    case 'persistence':
    default:
      return 'Emma stayed with a task long enough to experience progress, which builds confidence over time.';
  }
}

type BuildAdventureCompletionInput = {
  id: string;
  adventureTitle: string;
  completedTaskTitles: string[];
  aiReply?: string;
  completedAt?: string;
};

export function buildAdventureCompletion({
  id,
  adventureTitle,
  completedTaskTitles,
  aiReply,
  completedAt = new Date().toISOString(),
}: BuildAdventureCompletionInput): AdventureCompletion {
  const primaryGrowthTrait = inferGrowthTrait(completedTaskTitles, aiReply);
  const earnedCareGift = giftForTrait(primaryGrowthTrait);
  const childReflection = reflectionForTrait(primaryGrowthTrait);
  const giftLabel = careGiftLabels[earnedCareGift];

  return {
    id,
    adventureTitle,
    completedTaskTitles,
    completedAt,
    primaryGrowthTrait,
    earnedCareGift,
    childReflection,
    journalMilestoneTitle: milestoneTitleForTrait(primaryGrowthTrait),
    journalMilestoneStory: `Today, Emma completed ${adventureTitle.toLowerCase()} and brought ${giftLabel} back to Sprout. ${childReflection}`,
    parentInsight: parentInsightForTrait(primaryGrowthTrait),
    giftShared: false,
  };
}

export function buildMilestoneFromAdventure(adventure: AdventureCompletion, reflection: string): GrowthMilestone {
  return {
    id: `milestone-${adventure.id}-${adventure.earnedCareGift}`,
    createdAt: new Date().toISOString(),
    title: adventure.journalMilestoneTitle,
    story: `${adventure.journalMilestoneStory} When she shared ${careGiftLabels[adventure.earnedCareGift]} with Sprout, the moment became something they grew through together.`,
    growthTrait: adventure.primaryGrowthTrait,
    careGift: adventure.earnedCareGift,
    parentInsight: `${adventure.parentInsight} ${reflection}`,
    originalAdventureTitle: adventure.adventureTitle,
  };
}

export function getLatestMilestone(milestones: GrowthMilestone[]): GrowthMilestone | null {
  return [...milestones].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
}

export function formatGrowthDate(isoDate: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(isoDate));
}
