import { clientAddress, createRateLimiter, type RateLimitRule } from "./rate-limit";

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

const NAMESPACE = "light-intelligence";
const DAY = 86_400;

const readLimit = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

// Budgets stay inside free tiers: Gemini free quota (adjust with
// CHAT_DAILY_LIMIT) and Vercel Blob Hobby operations
// (10K simple / 2K advanced per month).
const RULES = {
  chat: () => [
    { id: "chat-ip-minute", scope: "client", limit: 12, windowSeconds: 60 },
    {
      id: "chat-day",
      scope: "global",
      limit: readLimit(process.env.CHAT_DAILY_LIMIT, 1_000),
      windowSeconds: DAY,
      fallbackLimit: 150,
    },
  ],
  "persona-read": () => [
    { id: "persona-read-ip-minute", scope: "client", limit: 30, windowSeconds: 60 },
    { id: "persona-read-day", scope: "global", limit: 300, windowSeconds: DAY, fallbackLimit: 60 },
  ],
  "persona-write": () => [
    { id: "persona-write-ip-minute", scope: "client", limit: 10, windowSeconds: 60 },
    { id: "persona-write-day", scope: "global", limit: 60, windowSeconds: DAY, fallbackLimit: 15 },
  ],
} satisfies Record<string, () => RateLimitRule[]>;

type Scope = keyof typeof RULES;
const limiters = new Map<Scope, ReturnType<typeof createRateLimiter>>();

/** Returns a 429 response when the caller or the whole service is over budget. */
export async function rateLimitResponse(
  request: Request,
  scope: Scope,
  headers: Record<string, string>,
  body: Record<string, unknown> = { code: "RATE_LIMITED", message: "Please wait before trying again." },
) {
  let limiter = limiters.get(scope);
  if (!limiter) {
    limiter = createRateLimiter({ namespace: NAMESPACE, env: process.env, rules: RULES[scope]() });
    limiters.set(scope, limiter);
  }
  const decision = await limiter.check(clientAddress((name) => request.headers.get(name)));
  if (decision.allowed) return null;
  return Response.json(body, {
    status: 429,
    headers: { ...headers, "Retry-After": String(decision.retryAfter) },
  });
}
