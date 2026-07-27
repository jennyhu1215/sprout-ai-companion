// lib/openai.ts

import { systemPrompt } from "@/prompts/systemPrompt";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/**
 * Build the messages array for OpenAI.
 * (No API call yet.)
 */
export function buildMessages(userMessage: string): ChatMessage[] {
  return [
    {
      role: "system",
      content: systemPrompt,
    },
    {
      role: "user",
      content: userMessage,
    },
  ];
}