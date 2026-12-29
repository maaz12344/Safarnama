# Safarnama AI Travel Assistant Architecture (Phase 6)

> **Scope invariant:** Discovery, cultural interpretation, and itinerary/INR planning assistance only. Bookings, reservations, ticket purchases, and payment processing are strictly excluded.

## 1. Modular Service Boundaries

All AI functionality lives behind server-side domain boundaries in `apps/api/src/ai/`:

1. **`SafetyGuardService` (`safety-guard.service.ts`)**
   - Per-client sliding-window rate limiter (`25 req / 60s` returning HTTP `429`).
   - Regex-based PII redaction (`scrubPii`) masking email addresses, Indian `+91` mobile numbers, Aadhaar patterns, and PAN numbers before context retrieval or LLM dispatch.
   - Prompt-injection screening (`assertSafeUserQuery`) rejecting system-prompt override or credential-exfiltration attempts (`400 Bad Request`), plus `sanitizeRetrievedText` neutralizing untrusted directives inside source snippets.
2. **`RagRetrieverService` (`rag-retriever.service.ts`)**
   - Retrieves exclusively over **published** bilingual (`en`/`hi`) editorial dossiers (`cmsStatus === 'published'`), explicitly excluding in-review/draft entities such as `kaziranga`.
   - Emits scored editorial excerpts (`sourceId`, `destinationSlug`, provenance citations), plus deterministic intent flags (`asksUnverifiedOperations`, `asksBookingAction`, `asksDraftExcludedTopic`, `asksItinerary`, `isTooVagueToPlan`).
   - Reuses `RoutePlannerService` and `BudgetEstimatorService` directly so every proposed multi-day itinerary and INR breakdown obeys geographic ordering, altitude warnings, and planning caveats without hallucinated numbers.
3. **`GeminiAiProvider` (`gemini-ai.provider.ts`, implements `IAiProvider`)**
   - Uses `@google/genai` SDK (`ai.interactions.create` with `model: 'gemini-helium'`, `store: false`, `thinking_level: 'low'`).
   - Supports both structured JSON (`response_format` schema verified via Zod) on `POST /api/v1/assistant/chat` and Server-Sent Events streaming (`stream: true`) on `POST /api/v1/assistant/chat/stream`.
   - Strictly filters returned `citedSourceIds` against the retrieved context allowlist.
   - **No fake fallback replies:** When `GEMINI_API_KEY` is missing on the server, throws `503 AI_PROVIDER_NOT_CONFIGURED` transparently while `POST /api/v1/assistant/retrieve` continues serving deterministic RAG snippets and validated itineraries.
4. **`AiOrchestratorService` (`ai-orchestrator.service.ts`)**
   - Coordinates guardrails -> RAG retrieval -> itinerary validation -> LLM synthesis -> epistemic distinction summary (`verifiedFactsNote`, `recommendationsNote`, `unavailableFieldsNote`) -> latency, token, and INR cost telemetry (`inputTokensEstimated`, `outputTokensEstimated`, `estimatedCostInr`).

## 2. Evaluation Rubric (`apps/api/src/ai/ai-assistant.spec.ts`)

Automated unit and Fastify HTTP tests verify 9 evaluation pillars:
- Factual accuracy and ASI/UNESCO citation linkage.
- Draft isolation (`kaziranga` excluded) and unverified ticket/hours disclosure.
- Devanagari Hindi retrieval & itinerary generation.
- Validated multi-day INR trip plan synthesis from natural language.
- Direct & indirect prompt-injection rejection (`400` / sanitization).
- PII redaction (`[REDACTED_EMAIL]`, `[REDACTED_PHONE]`, Aadhaar/PAN).
- Per-IP rate limiting (`429`).
- Honest `503 AI_PROVIDER_NOT_CONFIGURED` handling without simulated replies.
- Per-turn latency (`latencyMs`, `retrievalLatencyMs`), token counts, and estimated INR cost telemetry.
