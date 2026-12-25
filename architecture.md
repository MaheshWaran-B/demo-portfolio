# Architecture and design

## Existing design direction

The portfolio uses a dark signal-lab / editorial-tech aesthetic: deep charcoal surfaces, electric cyan and warm coral accents, oversized typographic hierarchy, thin technical dividers, and restrained motion. Its signature interaction is the floating Mira recruiter concierge, which turns the portfolio into a guided conversation rather than a passive résumé page.

Core principles are clarity before decoration, evidence over hype, calm technical confidence, and useful motion. The existing visual language, responsive layout, profile-photo placeholder, project case studies, resume actions, and female audio clips remain the source of truth for UI changes.

## Runtime architecture

- React 19 and Vite serve the client from `client/`.
- `server/miraGrounded.ts` owns the request schema, verified knowledge-base prompt, provider adapter, JSON extraction, response normalization, and safe fallback.
- `server/miraRateLimit.ts` owns bounded in-memory request throttling for the public answer endpoint.
- The Express server exposes `/api/mira/answer` in production.
- A small Vite middleware adapter exposes the same route during managed Preview, so Preview and production exercise the same grounded handler.
- The provider is the built-in OpenAI-compatible platform endpoint, addressed through server environment variables. The default selected catalog entry is the currently available free model `gemini-3.8-flash`; `MIRA_AI_MODEL` is an explicit server-only override.
- `client/src/data/portfolioKnowledge.json` is the verified source of truth. The browser does not send an alternate knowledge base and cannot select a provider URL or credential.
- `client/src/data/miraContract.ts` mirrors the validated public response shape for the UI.

## Safety flow

1. The client sends a bounded question, a short conversation window, and optional section context.
2. The transport applies a per-client rate limit before invoking the grounded handler.
3. The handler validates the request, injects only the server-owned knowledge base into the system prompt, and calls the selected provider with a timeout.
4. Provider text is treated as untrusted JSON: code fences and harmless trailing commas are removed, the outer object is extracted when possible, and Zod validates the final contract.
5. Only validated claims and safe, allow-listed action types reach the browser. Provider failures return a non-sensitive fallback that does not expose credentials or raw upstream data.
6. The browser renders text/actions and preserves the existing female pre-recorded audio behavior; dynamic provider answers remain text-only unless a trusted audio URL is supplied by a future server feature.
