// lib/sprout.ts

export function generateGreeting(name: string) {
  const greetings = [
    `Hi ${name}! 🌱 Ready to grow together today?`,
    `Welcome back, ${name}! I missed you! ☀️`,
    `I'm so happy to see you again! 🌼`,
    `Let's make today another adventure! 🚀`,
    `Good morning! I wonder what we'll accomplish today. 🌰`,
  ];

  return greetings[Math.floor(Math.random() * greetings.length)];
}

export function generatePlanning(tasks: string[]) {
  if (tasks.length === 0) {
    return "What adventures do you have today?";
  }

  return `You have ${tasks.length} adventures today. Which one feels easiest to start with?`;
}

export function celebrateTask(taskName: string) {
  const celebrations = [
    `🌰 You finished ${taskName}!`,
    `Amazing job! Another seed earned!`,
    `I'm proud of you! 🌼`,
    `Look how much you're growing!`,
    `That took courage! 🎉`,
  ];

  return celebrations[
    Math.floor(Math.random() * celebrations.length)
  ];
}

export function encourageChild() {
  const messages = [
    "It's okay to start small. 💛",
    "Let's figure it out together.",
    "One tiny step is enough.",
    "I believe you can do this!",
    "We'll grow together.",
  ];

  return messages[
    Math.floor(Math.random() * messages.length)
  ];
}