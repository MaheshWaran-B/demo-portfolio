# Product requirements

## Portfolio and assistant

- Deliver a liveable React/Vite portfolio for Maheshwaran B, an AI/ML Engineer, while preserving the existing signal-lab visual identity.
- Include Mira as a warm recruiter-facing guide with a female voice experience using the existing pre-recorded clips and safe text fallback.
- Mira must support natural recruiter follow-up questions through a server-side LLM while answering only from the verified portfolio knowledge base.
- Mira must never invent metrics, benchmark scores, model comparisons, employer claims, deployment status, URLs, or individual ownership beyond the recorded role.
- When the knowledge base does not support a detail, Mira must say so clearly, expose the unknown in the grounded response, and offer a relevant section or contact action.
- Recruiters must be able to open relevant portfolio sections, download the resume, use verified external links only, and contact Maheshwaran from assistant responses.

## Security and operations

- Do not use Manus OAuth, browser authentication, WebLLM, or a client-side provider key.
- Keep the LLM credential and model selection on the server. The client may receive only validated answer fields and safe actions.
- Use the current built-in catalog's free text model `gemini-3.8-flash` as the default, with `MIRA_AI_MODEL` available for an explicit server-side override.
- Apply bounded request validation, a lightweight server-side per-client rate limit, provider timeouts, strict response normalization, and a safe fallback when the provider is unavailable.
- The `/api/mira/answer` route must be reachable during managed Vite Preview and from the production Express server.
- Preserve the existing Git history, project identity, visual design, resume, and knowledge-base facts.
