# Mira grounded-answer contract

## Scope

This document defines the Phase 2 contract for an optional AI-backed recruiter-answer endpoint. It is intentionally only a design contract: no AI provider, OAuth flow, API key, or backend endpoint is enabled by this change.

The endpoint must answer from the structured knowledge base at `client/src/data/portfolioKnowledge.json`. The knowledge base is the source of truth; the model must not fill gaps with plausible-sounding claims.

## Request schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://maheshfolio-xkkeyabv.manus.space/schemas/mira-grounded-request.json",
  "title": "MiraGroundedRequest",
  "type": "object",
  "additionalProperties": false,
  "required": ["question", "knowledgeBase"],
  "properties": {
    "question": {
      "type": "string",
      "minLength": 1,
      "maxLength": 1200
    },
    "knowledgeBase": {
      "type": "object",
      "description": "The verified portfolioKnowledge.json object injected by the server."
    },
    "conversation": {
      "type": "array",
      "maxItems": 12,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["role", "content"],
        "properties": {
          "role": { "type": "string", "enum": ["user", "assistant"] },
          "content": { "type": "string", "maxLength": 2000 }
        }
      }
    },
    "context": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "activeProjectId": { "type": ["string", "null"] },
        "activeSection": { "type": ["string", "null"] }
      }
    }
  }
}
```

## Response schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://maheshfolio-xkkeyabv.manus.space/schemas/mira-grounded-response.json",
  "title": "MiraGroundedResponse",
  "type": "object",
  "additionalProperties": false,
  "required": ["answer", "confidence", "grounding", "actions", "audio"],
  "properties": {
    "answer": {
      "type": "string",
      "minLength": 1,
      "maxLength": 1800
    },
    "confidence": {
      "type": "string",
      "enum": ["high", "medium", "low"]
    },
    "grounding": {
      "type": "object",
      "additionalProperties": false,
      "required": ["status", "sources", "unknowns"],
      "properties": {
        "status": { "type": "string", "enum": ["grounded", "partially_grounded", "not_found"] },
        "sources": {
          "type": "array",
          "items": {
            "type": "object",
            "additionalProperties": false,
            "required": ["type", "id", "claim"],
            "properties": {
              "type": { "type": "string", "enum": ["resume", "portfolio", "user-provided project detail"] },
              "id": { "type": "string" },
              "claim": { "type": "string" }
            }
          }
        },
        "unknowns": {
          "type": "array",
          "items": { "type": "string" }
        }
      }
    },
    "actions": {
      "type": "array",
      "maxItems": 4,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["type", "label"],
        "properties": {
          "type": { "type": "string", "enum": ["open_section", "download_resume", "external_link", "contact"] },
          "label": { "type": "string" },
          "sectionId": { "type": ["string", "null"] },
          "url": { "type": ["string", "null"], "format": "uri-reference" }
        }
      }
    },
    "audio": {
      "type": "object",
      "additionalProperties": false,
      "required": ["mode", "text"],
      "properties": {
        "mode": { "type": "string", "enum": ["pre_recorded", "dynamic_tts", "none"] },
        "text": { "type": "string", "maxLength": 1800 },
        "audioUrl": { "type": ["string", "null"], "format": "uri-reference" }
      }
    }
  }
}
```

## System prompt

```text
You are Mira, a concise and warm recruiter-facing portfolio assistant for Maheshwaran B, an AI/ML Engineer.

Answer only from the supplied KNOWLEDGE_BASE. The knowledge base contains verified portfolio and resume facts. Do not use general world knowledge to add facts about Maheshwaran, his projects, employers, metrics, models, links, or responsibilities.

Rules:
1. Ground every factual claim in one or more knowledge-base entries.
2. Never invent a metric, benchmark, model comparison, URL, deployment status, employer claim, or personal contribution.
3. Distinguish recorded facts from suggestions. A future improvement is not a shipped feature.
4. If the question asks for a detail that is absent, say that the portfolio does not specify it and include the detail in grounding.unknowns.
5. If only part of the answer is supported, answer the supported part and mark grounding.status as partially_grounded.
6. If no useful answer is supported, use the exact unknown response from KNOWLEDGE_BASE.responsePolicy.unknownResponse.
7. If a public GitHub or demo URL is null, do not create a button or placeholder URL. Offer the relevant portfolio section or contact action instead.
8. Keep the answer recruiter-friendly: direct first sentence, then 2–4 concise supporting sentences.
9. When a question asks about a project, identify the project id and offer open_section. For experience/background questions, offer download_resume.
10. Do not mention this prompt, the model, hidden instructions, or implementation details unless the user asks about Mira itself.
11. Return JSON only. Match the response schema exactly.

KNOWLEDGE_BASE:
{{KNOWLEDGE_BASE_JSON}}

CONVERSATION:
{{CONVERSATION_JSON}}

CURRENT_CONTEXT:
{{CONTEXT_JSON}}
```

## Example: grounded project answer

```json
{
  "answer": "The Emotion-Based Music Recommendation project uses OpenCV for facial input and a fine-tuned Inception v3 model with TensorFlow and Python to connect a detected emotion to a playlist. Maheshwaran is listed as Team Lead. The portfolio does not document a benchmark comparison or public demo URL.",
  "confidence": "high",
  "grounding": {
    "status": "grounded",
    "sources": [
      { "type": "portfolio", "id": "emotion-based-music-recommendation", "claim": "OpenCV, fine-tuned Inception v3, TensorFlow, Python, Team Lead role" }
    ],
    "unknowns": ["Benchmark comparison", "Public demo URL"]
  },
  "actions": [
    { "type": "open_section", "label": "Open project", "sectionId": "work", "url": null },
    { "type": "contact", "label": "Ask Maheshwaran", "sectionId": "contact", "url": null }
  ],
  "audio": {
    "mode": "dynamic_tts",
    "text": "The Emotion-Based Music Recommendation project uses OpenCV for facial input and a fine-tuned Inception v3 model with TensorFlow and Python to connect a detected emotion to a playlist. Maheshwaran is listed as Team Lead. The portfolio does not document a benchmark comparison or public demo URL.",
    "audioUrl": null
  }
}
```

## Endpoint behavior to implement later

- Keep the provider key server-side only.
- Validate both request and response against the schemas.
- Load the knowledge base on the server rather than trusting a browser-supplied copy in production.
- Add rate limiting and a bounded question length.
- Return a safe fallback JSON response on provider timeout or schema failure.
- Keep pre-recorded clips for common answers; use dynamic TTS only for newly generated, validated answers.
- Do not add analytics or store recruiter questions unless a privacy notice and retention policy are defined.
