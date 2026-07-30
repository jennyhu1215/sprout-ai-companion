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
  coveredCommitments: string[];
  growth: PlanningGrowth | null;
}

interface SproutChatResponse {
  reply: string;
  stage: PlanningStage;
  planAction: PlanningPlanAction;
  tasks: SproutChatTask[];
  coveredCommitments: string[];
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
const MAX_CHAT_ATTEMPTS = 2;
const RETRY_DELAY_MS = 600;
const OPENAI_TIMEOUT_MS = 30_000;
const TRANSIENT_HTTP_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
const TRANSIENT_ERROR_CODES = new Set([
  "ECONNRESET",
  "ETIMEDOUT",
  "ECONNABORTED",
  "EAI_AGAIN",
  "ENOTFOUND",
  "rate_limit_exceeded",
  "server_error",
]);

type ChatFailureStage =
  | "upstream request"
  | "structured-output extraction"
  | "JSON parsing"
  | "schema validation"
  | "application processing";

type ChatErrorDetails = {
  stage: ChatFailureStage;
  attempt: number;
  status?: number;
  code?: string;
  type?: string;
  retryable: boolean;
};

class ChatRouteError extends Error {
  readonly stage: ChatFailureStage;
  readonly status?: number;
  readonly code?: string;
  readonly type?: string;
  readonly retryable: boolean;

  constructor(message: string, details: Omit<ChatErrorDetails, "attempt">) {
    super(message);
    this.name = "ChatRouteError";
    this.stage = details.stage;
    this.status = details.status;
    this.code = details.code;
    this.type = details.type;
    this.retryable = details.retryable;
  }
}

const responseSchema = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "stage", "planAction", "tasks", "coveredCommitments", "growth"],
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
    coveredCommitments: {
      type: "array",
      description: "Empty for planAction none. For create or revise, list each still-relevant child commitment represented in the returned plan.",
      maxItems: 8,
      items: {
        type: "string",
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

function readStringProperty(value: unknown, key: string): string | undefined {
  if (!isRecord(value)) return undefined;
  const property = value[key];
  return typeof property === "string" ? property : undefined;
}

function readNumberProperty(value: unknown, key: string): number | undefined {
  if (!isRecord(value)) return undefined;
  const property = value[key];
  return typeof property === "number" && Number.isFinite(property) ? property : undefined;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function getErrorName(error: unknown) {
  return error instanceof Error ? error.name : typeof error;
}

function getErrorStatus(error: unknown) {
  return readNumberProperty(error, "status");
}

function getErrorCode(error: unknown) {
  return readStringProperty(error, "code");
}

function getErrorType(error: unknown) {
  return readStringProperty(error, "type");
}

function isTransientError(error: unknown) {
  const status = getErrorStatus(error);
  if (status !== undefined) return TRANSIENT_HTTP_STATUSES.has(status);

  const code = getErrorCode(error);
  if (code && TRANSIENT_ERROR_CODES.has(code)) return true;

  const name = getErrorName(error).toLowerCase();
  const message = getErrorMessage(error).toLowerCase();
  return (
    name.includes("connection") ||
    name.includes("timeout") ||
    message.includes("network") ||
    message.includes("socket") ||
    message.includes("connection reset") ||
    message.includes("timed out")
  );
}

function toChatRouteError(error: unknown, stage: ChatFailureStage): ChatRouteError {
  if (error instanceof ChatRouteError) return error;

  return new ChatRouteError(getErrorMessage(error), {
    stage,
    status: getErrorStatus(error),
    code: getErrorCode(error),
    type: getErrorType(error),
    retryable: stage === "upstream request" ? isTransientError(error) : false,
  });
}

function logChatError(error: ChatRouteError, attempt: number, willRetry: boolean) {
  const details = [
    `attempt=${attempt}`,
    `stage="${error.stage}"`,
    `retry=${willRetry}`,
    `name=${error.name}`,
    `message="${error.message}"`,
    error.status !== undefined ? `status=${error.status}` : null,
    error.type ? `type=${error.type}` : null,
    error.code ? `code=${error.code}` : null,
  ].filter((item): item is string => item !== null);

  console.error(`[api/chat] ${details.join(" ")}`);
}

function delay(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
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

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function removePlanningPreamble(value: string): string {
  return value
    .replace(/\b(i have to|i have|i need to|i need|i gotta|i got to|i must|today i have|today i need to|today)\b/gi, " ")
    .replace(/\b(homework and|tasks are|things are|stuff is)\b/gi, " ")
    .trim();
}

function extractCommitmentsFromText(value: string): string[] {
  const cleaned = removePlanningPreamble(value.replace(/[.!?]/g, " "));
  const parts = cleaned
    .split(/,|;|\band\b|\bthen\b/gi)
    .map((part) => part.trim())
    .filter((part) => part.length >= 3 && part.length <= 80)
    .filter((part) => !/\b(tired|hard|hardest|difficult|confusing|overwhelmed|don't want|do not want|feel|feels)\b/i.test(part));

  return Array.from(new Set(parts)).slice(0, 8);
}

function commitmentAppearsInText(commitment: string, text: string) {
  const normalizedCommitment = normalizeText(commitment);
  const normalizedText = normalizeText(text);
  if (!normalizedCommitment || !normalizedText) return false;

  return normalizedCommitment
    .split(" ")
    .filter((word) => word.length > 2)
    .some((word) => normalizedText.includes(word));
}

function commitmentWasExplicitlyRemoved(commitment: string, latestUserMessage: string) {
  return (
    commitmentAppearsInText(commitment, latestUserMessage) &&
    /\b(already did|already done|done at|not needed|not need|don't need|do not need|isn't due|is not due|not due|remove|skip|move|tomorrow|another day|can wait)\b/i.test(latestUserMessage)
  );
}

function inferStatedCommitments(messages: SproutChatMessage[], currentPlan: CurrentPlanContext | null): string[] {
  const latestUserMessage = [...messages].reverse().find((message) => message.role === "user")?.content ?? "";

  if (currentPlan?.coveredCommitments.length) {
    return currentPlan.coveredCommitments.filter((commitment) => !commitmentWasExplicitlyRemoved(commitment, latestUserMessage));
  }

  const userMessages = messages.filter((message) => message.role === "user");
  const commitmentMessage = userMessages.find((message) => /,|;|\band\b/i.test(message.content));
  if (!commitmentMessage) return [];

  return extractCommitmentsFromText(commitmentMessage.content);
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
    coveredCommitments: Array.isArray(value.coveredCommitments)
      ? value.coveredCommitments
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim().slice(0, 80))
          .filter(Boolean)
          .slice(0, 8)
      : [],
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
  const coveredCommitments = Array.isArray(value.coveredCommitments) ? value.coveredCommitments : null;
  if (
    !coveredCommitments ||
    !coveredCommitments.every((item) => typeof item === "string" && item.trim().length > 0)
  ) {
    return false;
  }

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
    return questionCount <= 1 && tasks.length === 0 && coveredCommitments.length === 0 && value.growth === null;
  }

  if (value.planAction === "create") {
    return (
      value.stage === "plan-active" &&
      tasks.length >= 2 &&
      tasks.length <= 5 &&
      coveredCommitments.length > 0 &&
      isPlanningGrowth(value.growth)
    );
  }

  return (
    (value.stage === "revising" || value.stage === "plan-active") &&
    tasks.length >= 2 &&
    tasks.length <= 5 &&
    coveredCommitments.length > 0 &&
    (value.growth === null || isPlanningGrowth(value.growth))
  );
}

function hasReasonableCoverage(response: SproutChatResponse, expectedCommitments: string[]) {
  if (response.planAction === "none" || expectedCommitments.length < 2) return true;

  const normalizedCovered = response.coveredCommitments.map(normalizeText).filter(Boolean);
  const hasEnoughCoverage = normalizedCovered.length >= expectedCommitments.length;
  const hasEnoughTasksForThreeCommitments = expectedCommitments.length < 3 || response.tasks.length >= 3;

  return hasEnoughCoverage && hasEnoughTasksForThreeCommitments;
}

export const runtime = "nodejs";

async function createSproutChatResponse(
  openai: OpenAI,
  input: ResponseInputItem[],
  expectedCommitments: string[],
  currentPlan: CurrentPlanContext | null
): Promise<SproutChatResponse> {
  let responseOutputText = "";

  try {
    const response = await openai.responses.create({
      model: "gpt-5.5",
      instructions: systemPrompt,
      input,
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

    responseOutputText = response.output_text;
  } catch (error) {
    throw toChatRouteError(error, "upstream request");
  }

  if (!responseOutputText.trim()) {
    throw new ChatRouteError("AI response did not include output text.", {
      stage: "structured-output extraction",
      retryable: true,
    });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(responseOutputText);
  } catch {
    throw new ChatRouteError("AI response output text was not valid JSON.", {
      stage: "JSON parsing",
      retryable: true,
    });
  }

  if (!isSproutChatResponse(parsed)) {
    throw new ChatRouteError("AI response did not match the expected Sprout chat schema.", {
      stage: "schema validation",
      retryable: true,
    });
  }

  if (!hasReasonableCoverage(parsed, expectedCommitments)) {
    throw new ChatRouteError("AI response did not preserve the child's stated commitments.", {
      stage: "schema validation",
      retryable: true,
    });
  }

  if (
    (parsed.planAction === "create" && currentPlan && currentPlan.tasks.length > 0) ||
    (parsed.planAction === "revise" && !currentPlan)
  ) {
    throw new ChatRouteError("AI response does not match planning state.", {
      stage: "application processing",
      retryable: false,
    });
  }

  return parsed;
}

async function createSproutChatResponseWithRetry(
  openai: OpenAI,
  input: ResponseInputItem[],
  expectedCommitments: string[],
  currentPlan: CurrentPlanContext | null
) {
  let lastError: ChatRouteError | null = null;

  for (let attempt = 1; attempt <= MAX_CHAT_ATTEMPTS; attempt += 1) {
    try {
      return await createSproutChatResponse(openai, input, expectedCommitments, currentPlan);
    } catch (error) {
      const chatError = toChatRouteError(error, "application processing");
      const willRetry = chatError.retryable && attempt < MAX_CHAT_ATTEMPTS;
      logChatError(chatError, attempt, willRetry);
      lastError = chatError;

      if (!willRetry) break;
      await delay(RETRY_DELAY_MS);
    }
  }

  throw lastError ?? new ChatRouteError("Sprout chat response failed.", {
    stage: "application processing",
    retryable: false,
  });
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    console.error('[api/chat] attempt=0 stage="application processing" retry=false name=ConfigurationError message="OPENAI_API_KEY is not configured."');
    return Response.json({ error: "OPENAI_API_KEY is not configured." }, { status: 500 });
  }

  const body = await request.json().catch(() => null);
  const messages = sanitizeRequestBody(body);
  const currentPlan = isRecord(body) ? sanitizeCurrentPlan(body.currentPlan) : null;
  const expectedCommitments = inferStatedCommitments(messages, currentPlan);

  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return Response.json({ error: "A user planning message is required." }, { status: 400 });
  }

  try {
    const openai = new OpenAI({ apiKey, maxRetries: 0, timeout: OPENAI_TIMEOUT_MS });
    const input: ResponseInputItem[] = [
      ...(currentPlan
        ? [
            {
              role: "developer" as const,
              content: `Current local daily adventure context: ${JSON.stringify(currentPlan)}. Preserve completed task status, preserve unrelated commitments, and never award rewards.`,
            },
          ]
        : []),
      ...(expectedCommitments.length > 0
        ? [
            {
              role: "developer" as const,
              content: `Still-relevant full-day commitments inferred from the child: ${JSON.stringify(expectedCommitments)}. The focus task may get extra support, but it does not replace the other commitments. For create or revise, coveredCommitments must include these unless the child explicitly removed or deferred one.`,
            },
          ]
        : []),
      ...messages.map<ResponseInputItem>((message) => ({
        role: message.role,
        content: message.content,
      })),
    ];
    const parsed = await createSproutChatResponseWithRetry(openai, input, expectedCommitments, currentPlan);

    return Response.json(parsed);
  } catch (error) {
    const chatError = toChatRouteError(error, "application processing");
    if (!(error instanceof ChatRouteError)) {
      logChatError(chatError, 0, false);
    }

    const status = chatError.stage === "application processing" && !chatError.retryable ? 500 : 502;
    return Response.json({ error: "Unable to create a Sprout response." }, { status });
  }
}
