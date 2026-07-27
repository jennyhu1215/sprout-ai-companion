export interface MemoryCard {
  id: string;
  date: string;
  title: string;
  category: string;
  summary: string;
  reflection: string;
}

export const memoryCards: MemoryCard[] = [
  {
    id: "1",
    date: "July 22, 2026",
    title: "Independence",
    category: "Responsibility",
    summary: "Completed homework without reminders.",
    reflection:
      "Today you completed your homework without anyone reminding you. This shows you're becoming more independent and taking responsibility for your own learning. Keep believing in yourself. 🌱",
  },

  {
    id: "2",
    date: "July 20, 2026",
    title: "Courage",
    category: "Confidence",
    summary: "Started math even though it felt difficult.",
    reflection:
      "You chose to begin the hardest task first. Courage isn't about not feeling afraid—it's about trying anyway. I'm proud of you. 💚",
  },

  {
    id: "3",
    date: "July 18, 2026",
    title: "Responsibility",
    category: "Routine",
    summary: "Finished piano practice before dinner.",
    reflection:
      "You stayed committed to your routine today. Small habits like this help build confidence over time. 🎵",
  },
];