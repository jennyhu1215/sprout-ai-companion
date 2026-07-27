export interface Mission {
  title: string;
  duration: string;
  difficulty: string;
  priority: number;
}

export function generatePlan(input: string): Mission[] {
  const text = input.toLowerCase();

  const missions: Mission[] = [];

  if (text.includes("math")) {
    missions.push({
      title: "📚 Math Homework",
      duration: "40 min",
      difficulty: "⭐⭐⭐ High Focus",
      priority: 1,
    });
  }

  if (text.includes("homework")) {
    missions.push({
      title: "📝 Homework",
      duration: "30 min",
      difficulty: "⭐⭐ Medium",
      priority: 2,
    });
  }

  if (text.includes("piano")) {
    missions.push({
      title: "🎹 Piano Practice",
      duration: "30 min",
      difficulty: "⭐⭐ Easy",
      priority: 3,
    });
  }

  if (text.includes("reading")) {
    missions.push({
      title: "📖 Reading",
      duration: "20 min",
      difficulty: "⭐ Relax",
      priority: 4,
    });
  }

  return missions.sort((a, b) => a.priority - b.priority);
}