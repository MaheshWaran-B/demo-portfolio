import { z } from "zod";
import knowledgeBase from "../client/src/data/portfolioKnowledge.json";

const requestSchema = z.object({
  question: z.string().trim().min(1).max(1200),
  conversation: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).max(12).optional(),
  context: z.object({ activeProjectId: z.string().nullable().optional(), activeSection: z.string().nullable().optional() }).optional(),
}).strict();

const responseSchema = z.object({
  answer: z.string().min(1).max(1800),
  confidence: z.enum(["high", "medium", "low"]),
  grounding: z.object({
    status: z.enum(["grounded", "partially_grounded", "not_found"]),
    sources: z.array(z.object({ type: z.enum(["resume", "portfolio", "user-provided project detail"]), id: z.string(), claim: z.string() })),
    unknowns: z.array(z.string()),
  }),
  actions: z.array(z.object({
    type: z.enum(["open_section", "download_resume", "external_link", "contact"]),
    label: z.string(),
    sectionId: z.string().nullable().optional(),
    url: z.string().nullable().optional(),
  })).max(4),
  audio: z.object({ mode: z.enum(["pre_recorded", "dynamic_tts", "none"]), text: z.string().max(1800), audioUrl: z.string().nullable().optional() }),
}).strict();

type MiraRequest = z.infer<typeof requestSchema>;
export type MiraGroundedResponse = z.infer<typeof responseSchema>;

const systemPrompt = `You are Mira, a concise and warm recruiter-facing portfolio assistant for Maheshwaran B, an AI/ML Engineer.

Answer only from the supplied KNOWLEDGE_BASE. It contains verified portfolio and resume facts. Do not use general world knowledge to add facts about Maheshwaran, his projects, employers, metrics, models, links, or responsibilities.

Rules:
1. Ground every factual claim in one or more knowledge-base entries.
2. Never invent a metric, benchmark, model comparison, URL, deployment status, employer claim, or personal contribution.
3. Distinguish recorded facts from suggestions. A future improvement is not a shipped feature.
4. If a detail is absent, say the portfolio does not specify it and list it in grounding.unknowns.
5. If only part of the answer is supported, use grounding.status partially_grounded.
6. If no useful answer is supported, use the exact unknown response from KNOWLEDGE_BASE.responsePolicy.unknownResponse.
7. If a public GitHub or demo URL is null, do not create a button or placeholder URL.
8. Keep the answer recruiter-friendly: direct first sentence, then 2–4 concise supporting sentences.
9. When asked about a project, offer open_section. For experience/background questions, offer download_resume.
10. Return JSON only matching the response schema.

KNOWLEDGE_BASE:
{{KNOWLEDGE_BASE_JSON}}

CONVERSATION:
{{CONVERSATION_JSON}}

CURRENT_CONTEXT:
{{CONTEXT_JSON}}`;

function buildPrompt(request: MiraRequest) {
  return systemPrompt
    .replace("{{KNOWLEDGE_BASE_JSON}}", JSON.stringify(knowledgeBase))
    .replace("{{CONVERSATION_JSON}}", JSON.stringify(request.conversation ?? []))
    .replace("{{CONTEXT_JSON}}", JSON.stringify(request.context ?? {}));
}

function fallbackResponse(reason: string): MiraGroundedResponse {
  const answer = knowledgeBase.responsePolicy.unknownResponse;
  return {
    answer,
    confidence: "low",
    grounding: { status: "not_found", sources: [], unknowns: [reason] },
    actions: [
      { type: "open_section", label: "Open related work", sectionId: "work", url: null },
      { type: "contact", label: "Ask Maheshwaran", sectionId: "contact", url: null },
    ],
    audio: { mode: "none", text: answer, audioUrl: null },
  };
}

function extractJson(text: string): unknown {
  const trimmed = text.trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    return JSON.parse(trimmed.replace(/,\s*([}\]])/g, "$1"));
  }
}

function normalizeProviderResponse(value: unknown): MiraGroundedResponse {
  const candidate = value as Record<string, unknown>;
  if (candidate && typeof candidate === "object" && "confidence" in candidate) {
    return responseSchema.parse(candidate);
  }

  const answer = typeof candidate?.answer === "string" ? candidate.answer : "";
  const status = candidate?.grounding && typeof candidate.grounding === "object"
    ? (candidate.grounding as Record<string, unknown>).status
    : candidate?.status;
  const groundingStatus = status === "grounded" || status === "partially_grounded" || status === "not_found"
    ? status
    : "not_found";
  const entries = candidate?.grounding && typeof candidate.grounding === "object"
    ? (candidate.grounding as Record<string, unknown>).entries
    : [];
  const unknowns = candidate?.grounding && typeof candidate.grounding === "object"
    ? (candidate.grounding as Record<string, unknown>).unknowns
    : [];
  const sources = Array.isArray(entries)
    ? entries.flatMap((entry) => {
        if (!entry || typeof entry !== "object") return [];
        const item = entry as Record<string, unknown>;
        return typeof item.id === "string" && typeof item.aspect === "string"
          ? [{ type: "portfolio" as const, id: item.id, claim: item.aspect }]
          : [];
      })
    : [];
  const actions: MiraGroundedResponse["actions"] = [];
  if (typeof candidate?.open_section === "string") {
    actions.push({ type: "open_section", label: "Open related work", sectionId: candidate.open_section, url: null });
  }
  if (candidate?.download_resume) {
    actions.push({ type: "download_resume", label: "Download Resume", sectionId: null, url: null });
  }

  return responseSchema.parse({
    answer,
    confidence: groundingStatus === "grounded" ? "high" : groundingStatus === "partially_grounded" ? "medium" : "low",
    grounding: {
      status: groundingStatus,
      sources,
      unknowns: Array.isArray(unknowns) ? unknowns.filter((item): item is string => typeof item === "string") : [],
    },
    actions,
    audio: { mode: "none", text: answer, audioUrl: null },
  });
}

async function askCompatibleProvider(request: MiraRequest): Promise<MiraGroundedResponse> {
  const apiKey = process.env.MIRA_AI_API_KEY || process.env.BUILT_IN_FORGE_API_KEY;
  const configuredBaseUrl = process.env.MIRA_AI_BASE_URL || process.env.BUILT_IN_FORGE_API_URL;
  const model = process.env.MIRA_AI_MODEL || "gemini-3.5-flash-lite";
  if (!apiKey || !configuredBaseUrl || !model) {
    throw new Error("Mira AI provider is not configured");
  }
  const baseUrl = configuredBaseUrl.replace(/\/$/, "").endsWith("/v1") ? configuredBaseUrl.replace(/\/$/, "") : `${configuredBaseUrl.replace(/\/$/, "")}/v1`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        max_tokens: 1400,
        messages: [
          { role: "system", content: buildPrompt(request) },
          ...(request.conversation ?? []).map((message) => ({ role: message.role, content: message.content })),
          { role: "user", content: request.question },
        ],
      }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Provider returned ${response.status}`);
    const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error("Provider returned no answer");
    return normalizeProviderResponse(extractJson(content));
  } finally {
    clearTimeout(timeout);
  }
}

export async function handleMiraAnswer(body: unknown): Promise<{ status: number; body: MiraGroundedResponse | { error: string } }> {
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return { status: 400, body: { error: "Invalid Mira request: question must be 1–1200 characters and conversation must be bounded." } };
  try {
    return { status: 200, body: await askCompatibleProvider(parsed.data) };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown provider error";
    console.error(`[mira] grounded provider failure: ${message}`);
    const status = message === "Mira AI provider is not configured" ? 503 : 502;
    return { status, body: fallbackResponse(status === 503 ? "The grounded AI provider is not configured yet." : "The grounded AI provider did not return a validated answer.") };
  }
}
