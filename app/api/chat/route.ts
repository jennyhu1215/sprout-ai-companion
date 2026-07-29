import OpenAI from "openai";
import type { ResponseInputItem } from "openai/resources/responses/responses";
import { systemPrompt } from "@/prompts/systemPrompt";
import type { CareGiftId, GrowthTrait, PlanningGrowth, PlanningPlanAction, PlanningStage } from "@/features/growth/types";

type SproutChatRole = "user" | "assistant";
type DailyAdventureStatus = "coaching" | "active" | "completed";
type TaskStatus = "idle" | "completed" | "skipped";

interface SproutChatMessage {
  role: SproutChatRole;
  content: string;
}

interface SproutChatTask {
  title: string;
  estimatedMinutes: number;
}

interface CurrentPlanTask extends SproutChatTask {
  id: string;
  status: TaskStatus;
}

interface CurrentPlanContext {
  dateKey: string;
  adventureId: string;
  planTitle: string;
  status: DailyAdventureStatus;
  revision: number;
  rewardAwarded: boolean;
  adventureCompleted: boolean;
  tasks: CurrentPlanTask[];
  growth: PlanningGrowth | null;
}

interface SproutChatResponse {
  reply: string;
  stage: PlanningStage;
  planAction: PlanningPlanAction;
  tasks: SproutChatTask[];
  growth: PlanningGrowth | null;
}

const planningStages: PlanningStage[] = ["welcome", "discover-goal", "clarify", "shape-plan", "plan-active", "revising"];
const planActions: PlanningPlanAction[] = ["none", "create", "revise"];
const dailyStatuses: DailyAdventureStatus[] = ["coaching", "active", "completed"];
const taskStatuses: TaskStatus[] = ["idle", "completed", "skipped"];
const growthTraits: GrowthTrait[] = [
  "persistence",
  "kindness",
  "courage",
  "independence",
  "self-care",
  "emotional-awareness",
  "planning",
];
const careGifts: CareGiftId[] = ["sunshine", "kindness", "courage"];

const responseSchema = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "stage", "planAction", "tasks", "growth"],
  properties: {
    reply: {
      type: "string",
      description: "A concise, warm Sprout reply. Unfinished replies ask at most one question.",
    },
    stage: {
      type: "string",
      enum: planningStages,
    },
    planAction: {
      type: "string",
      enum: planActions,
      description: "none for conversation, create for the first plan, revise for updating an existing plan.",
    },
    tasks: {
      type: "array",
      description: "Empty for planAction none. For create or revise, 2-5 ordered child-friendly action steps.",
      minItems: 0,
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "estimatedMinutes"],
        properties: {
          title: {
            type: "string",
          },
          estimatedMinutes: {
            type: "integer",
            minimum: 1,
            maximum: 90,
          },
        },
      },
    },
    growth: {
      anyOf: [
        {
          type: "object",
          additionalProperties: false,
          required: ["trait", "careGift", "childReflection", "journalTitle", "journalStory", "parentInsight"],
          properties: {
            trait: {
              type: "string",
              enum: growthTraits,
            },
            careGift: {
              type: "string",
              enum: careGifts,
            },
            childReflection: {
              type: "string",
            },
            journalTitle: {
              type: "string",
            },
            journalStory: {
              type: "string",
            },
            parentInsight: {
              type: "string",
            },
          },
        },
        {
          type: "null",
        },
      ],
    },
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSproutChatRole(value: unknown): value is SproutChatRole {
  return value === "user" || value === "assistant";
}

function isPlanningStage(value: unknown): value is PlanningStage {
  return typeof value === "string" && planningStages.includes(value as PlanningStage);
}

function isGrowthTrait(value: unknown): value is GrowthTrait {
  return typeof value === "string" && growthTraits.includes(value as GrowthTrait);
}

function isCareGiftId(value: unknown): value is CareGiftId {
  return typeof value === "string" && careGifts.includes(value as CareGiftId);
}

function isPlanAction(value: unknown): value is PlanningPlanAction {
  return typeof value === "string" && planActions.includes(value as PlanningPlanAction);
}

function isDailyAdventureStatus(value: unknown): value is DailyAdventureStatus {
  return typeof value === "string" && dailyStatuses.includes(value as DailyAdventureStatus);
}

function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === "string" && taskStatuses.includes(value as TaskStatus);
}

function sanitizeMessages(value: unknown): SproutChatMessage[] {
  const rawMessages = Array.isArray(value) ? value : [];
  const messages = rawMessages
    .map((item): SproutChatMessage | null => {
      if (!isRecord(item) || !isSproutChatRole(item.role) || typeof item.content !== "string") return null;

      const content = item.content.trim().slice(0, 700);
      if (!content) return null;

      return {
        role: item.role,
        content,
      };
    })
    .filter((item): item is SproutChatMessage => item !== null);

  return messages.slice(-12);
}

function sanitizeRequestBody(body: unknown): SproutChatMessage[] {
  if (!isRecord(body)) return [];

  const history = sanitizeMessages(body.messages);
  if (history.length > 0) return history;

  const message = typeof body.message === "string" ? body.message.trim().slice(0, 700) : "";
  return message ? [{ role: "user", content: message }] : [];
}

function sanitizeCurrentPlanTask(value: unknown): CurrentPlanTask | null {
  if (!isRecord(value) || typeof value.id !== "string" || !isTaskStatus(value.status) || !isSproutChatTask(value)) {
    return null;
  }

  return {
    id: value.id.slice(0, 120),
    title: value.title.trim().slice(0, 160),
    estimatedMinutes: Math.max(1, Math.floor(value.estimatedMinutes)),
    status: value.status,
  };
}

function sanitizeCurrentPlan(value: unknown): CurrentPlanContext | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.dateKey !== "string" ||
    typeof value.adventureId !== "string" ||
    typeof value.planTitle !== "string" ||
    !isDailyAdventureStatus(value.status) ||
    typeof value.revision !== "number" ||
    typeof value.rewardAwarded !== "boolean" ||
    typeof value.adventureCompleted !== "boolean"
  ) {
    return null;
  }

  const tasks = Array.isArray(value.tasks)
    ? value.tasks.map(sanitizeCurrentPlanTask).filter((task): task is CurrentPlanTask => task !== null).slice(0, 8)
    : [];

  return {
    dateKey: value.dateKey.slice(0, 20),
    adventureId: value.adventureId.slice(0, 120),
    planTitle: value.planTitle.slice(0, 120),
    status: value.status,
    revision: Math.max(0, Math.floor(value.revision)),
    rewardAwarded: value.rewardAwarded,
    adventureCompleted: value.adventureCompleted,
    tasks,
    growth: value.growth === null ? null : isPlanningGrowth(value.growth) ? value.growth : null,
  };
}

function isSproutChatTask(value: unknown): value is SproutChatTask {
  if (!isRecord(value)) return false;

  return (
    typeof value.title === "string" &&
    value.title.trim().length > 0 &&
    typeof value.estimatedMinutes === "number" &&
    Number.isInteger(value.estimatedMinutes) &&
    value.estimatedMinutes >= 1
  );
}

function isPlanningGrowth(value: unknown): value is PlanningGrowth {
  if (!isRecord(value)) return false;

  return (
    isGrowthTrait(value.trait) &&
    isCareGiftId(value.careGift) &&
    typeof value.childReflection === "string" &&
    value.childReflection.trim().length > 0 &&
    typeof value.journalTitle === "string" &&
    value.journalTitle.trim().length > 0 &&
    typeof value.journalStory === "string" &&
    value.journalStory.trim().length > 0 &&
    typeof value.parentInsight === "string" &&
    value.parentInsight.trim().length > 0
  );
}

function isSproutChatResponse(value: unknown): value is SproutChatResponse {
  if (!isRecord(value)) return false;

  const tasks = Array.isArray(value.tasks) ? value.tasks : null;
  if (!tasks || !tasks.every(isSproutChatTask)) return false;

  if (
    typeof value.reply !== "string" ||
    value.reply.trim().length === 0 ||
    !isPlanningStage(value.stage) ||
    !isPlanAction(value.planAction)
  ) {
    return false;
  }

  const questionCount = value.reply.split("?").length - 1;

  if (value.planAction === "none") {
    return questionCount <= 1 && tasks.length === 0 && value.growth === null;
  }

  if (value.planAction === "create") {
    return value.stage === "plan-active" && tasks.length >= 2 && tasks.length <= 5 && isPlanningGrowth(value.growth);
  }

  return (
    (value.stage === "revising" || value.stage === "plan-active") &&
    tasks.length >= 2 &&
    tasks.length <= 5 &&
    (value.growth === null || isPlanningGrowth(value.growth))
  );
}

export const runtime = "nodejs";

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return Response.json({ error: "OPENAI_API_KEY is not configured." }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  const messages = sanitizeRequestBody(body);
  const currentPlan = isRecord(body) ? sanitizeCurrentPlan(body.currentPlan) : null;

  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return Response.json({ error: "A user planning message is required." }, { status: 400 });
  }

  try {
    const openai = new OpenAI({ apiKey });
    const response = await openai.responses.create({
      model: "gpt-5.5",
      instructions: systemPrompt,
      input: [
        ...(currentPlan
          ? [
              {
                role: "developer" as const,
                content: `Current local daily adventure context: ${JSON.stringify(currentPlan)}. Preserve completed task status and never award rewards.`,
              },
            ]
          : []),
        ...messages.map<ResponseInputItem>((message) => ({
          role: message.role,
          content: message.content,
        })),
      ],
      max_output_tokens: 1200,
      store: false,
      text: {
        format: {
          type: "json_schema",
          name: "sprout_planning_coach_response",
          strict: true,
          schema: responseSchema,
        },
      },
    });

    if (!response.output_text) {
      return Response.json({ error: "AI response did not include output text." }, { status: 502 });
    }

    const parsed: unknown = JSON.parse(response.output_text);

    if (!isSproutChatResponse(parsed)) {
      return Response.json({ error: "Invalid AI response." }, { status: 502 });
    }

    if (
      (parsed.planAction === "create" && currentPlan && currentPlan.tasks.length > 0) ||
      (parsed.planAction === "revise" && !currentPlan)
    ) {
      return Response.json({ error: "AI response does not match planning state." }, { status: 502 });
    }

    return Response.json(parsed);
  } catch (error) {
    console.error("OpenAI planning coach request failed:", error instanceof Error ? error.message : "Unknown error");
    return Response.json({ error: "Unable to create a Sprout response." }, { status: 500 });
  }
}
