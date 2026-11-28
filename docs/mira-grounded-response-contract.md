
## Phase 2 scaffold implemented

The project now includes a server-side `POST /api/mira/answer` route in `server/index.ts` and `server/miraGrounded.ts`.

- The server owns the imported knowledge base; the browser cannot replace it.
- Requests are bounded and validated with Zod.
- Provider responses are parsed as JSON and validated against the response contract before returning them.
- Provider credentials are read only from server environment variables. If custom Mira variables are present, the endpoint uses `MIRA_AI_API_KEY`, `MIRA_AI_BASE_URL`, and `MIRA_AI_MODEL`; otherwise it can use the existing server-side `BUILT_IN_FORGE_API_KEY` and `BUILT_IN_FORGE_API_URL` with the supported `gemini-3.5-flash-lite` default.
- The provider adapter is OpenAI-compatible and never sends credentials to the browser.
- If the provider is not configured, times out, fails, or returns invalid JSON, the route returns a safe grounded fallback rather than an invented answer.
- No OAuth, WebLLM, client-side API key, multilingual support, or recruiter-question storage was added.

Example request:

```bash
curl -X POST http://localhost:3000/api/mira/answer \
  -H 'content-type: application/json' \
  -d '{"question":"Why was Inception v3 used?","context":{"activeProjectId":"emotion-based-music-recommendation"}}'
```

The endpoint can be connected to a provider later by configuring the server-only variables. The React UI is not wired to call it yet; that should happen after choosing and configuring the AI provider.
