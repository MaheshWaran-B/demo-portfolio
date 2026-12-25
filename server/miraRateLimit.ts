type RateLimitEntry = { timestamps: number[] };

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 12;
const clients = new Map<string, RateLimitEntry>();

function prune(now: number) {
  clients.forEach((entry, key) => {
    entry.timestamps = entry.timestamps.filter((timestamp: number) => now - timestamp < WINDOW_MS);
    if (entry.timestamps.length === 0) clients.delete(key);
  });
}

export function getClientKey(headers: Record<string, unknown>, fallback = "unknown") {
  const forwarded = headers["x-forwarded-for"];
  const forwardedValue = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  const firstAddress = typeof forwardedValue === "string" ? forwardedValue.split(",")[0]?.trim() : "";
  return firstAddress || (typeof headers["x-real-ip"] === "string" ? headers["x-real-ip"] : fallback);
}

export function consumeMiraRateLimit(key: string, now = Date.now()) {
  if (clients.size > 1000) prune(now);

  const entry = clients.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((timestamp: number) => now - timestamp < WINDOW_MS);

  if (entry.timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = entry.timestamps[0] ?? now;
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000)),
    };
  }

  entry.timestamps.push(now);
  clients.set(key, entry);
  return { allowed: true, retryAfterSeconds: 0 };
}

export const miraRateLimitPolicy = {
  windowMs: WINDOW_MS,
  maxRequests: MAX_REQUESTS_PER_WINDOW,
};
