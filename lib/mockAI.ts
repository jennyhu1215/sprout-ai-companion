export function getMockReply(message: string): string {
  const input = message.toLowerCase();

  const responses: string[] = [];

  if (input.includes("math")) {
    responses.push(
      "🌱 I remember math took longer last Tuesday."
    );
  }

  if (input.includes("homework")) {
    responses.push(
      "📚 Homework feels easier when we finish it one step at a time."
    );
  }

  if (input.includes("piano")) {
    responses.push(
      "🎹 Piano could be a fun reward after your homework!"
    );
  }

  if (input.includes("reading")) {
    responses.push(
      "📖 Reading is a relaxing way to end your day."
    );
  }

  if (input.includes("presentation")) {
    responses.push(
      "🌟 You were nervous about presentations before, but you've become much braver!"
    );
  }

  if (input.includes("soccer")) {
    responses.push(
      "⚽ Let's finish today's missions so you can enjoy soccer without worries."
    );
  }

  if (responses.length === 0) {
    return "🌱 Thanks for sharing your day with me! Which task feels the hardest? Let's figure it out together.";
  }

  return (
    responses.join("\n\n") +
    "\n\n💚 How about starting with the task that needs the most focus?"
  );
}