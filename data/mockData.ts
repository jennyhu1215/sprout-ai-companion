// data/mockData.ts
export const mockUser = {
  name: 'Emma',
  greetingSubText: 'Ready to grow together today?',
};

export const mockAIMemory = {
  greeting: 'Hey! I remembered something... 🌱',
  memoryMessage:
    'Last Tuesday math took longer than expected. Shall we do it first today?',
  badge: 'Growing Together',
};

export const mockAdventure = {
  title: "Today's Adventure",
  aiPlanningNote: {
    thought: "I noticed math took longer last week. Let's get it out of the way while you're feeling fresh!",
    recommendation: 'Let\'s try math first today. You\'ve got this! 💪',
  },
  tasks: [
    {
      id: 1,
      name: 'Math Homework',
      time: '20 min',
      reward: '🌰',
      reason: 'You told me it took longer last week.',
      whyFirst: 'I think doing this first will make the rest of your day feel easier. 💡',
      recommended: true,
    },
    {
      id: 2,
      name: 'Piano Practice',
      time: '30 min',
      reward: '🌰',
      timeOfDay: 'Starts at 5:00 PM',
      reason: "Let's practice before dinner.",
      recommended: false,
    },
  ],
  footerMessage: "Complete today's journey to earn another seed.",
  ctaLabel: "Let's Grow Together 🌱",
};

export const mockGrowth = {
  seedsCollected: 2,
  totalSeeds: 5,
  message: '2 seeds planted today. Keep going!',
};