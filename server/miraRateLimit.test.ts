import { describe, expect, it } from "vitest";
import { consumeMiraRateLimit, getClientKey, miraRateLimitPolicy } from "./miraRateLimit";

describe("Mira rate limit", () => {
  it("allows the configured burst and blocks the next request", () => {
    const key = `test-burst-${Date.now()}`;
    const now = 1_000_000;

    for (let index = 0; index < miraRateLimitPolicy.maxRequests; index += 1) {
      expect(consumeMiraRateLimit(key, now + index).allowed).toBe(true);
    }

    const blocked = consumeMiraRateLimit(key, now + miraRateLimitPolicy.maxRequests);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("accepts the first forwarded address as the client key", () => {
    expect(getClientKey({ "x-forwarded-for": "198.51.100.4, 198.51.100.5" })).toBe("198.51.100.4");
    expect(getClientKey({ "x-real-ip": "198.51.100.6" })).toBe("198.51.100.6");
  });
});
