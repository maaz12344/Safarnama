import { Inject, Injectable } from '@nestjs/common';
import type { AssistantResponseDto, Locale } from '@safarnama/shared-types';
import type { AssistantChatRequestSchema } from '@safarnama/validation';
import type { z } from 'zod';
import { GeminiAiProvider } from './gemini-ai.provider.js';
import { RagRetrieverService, type RetrievalOutput } from './rag-retriever.service.js';
import { SafetyGuardService } from './safety-guard.service.js';

type ChatInputDto = z.infer<typeof AssistantChatRequestSchema>;

const INR_PER_1M_INPUT_TOKENS = 8.5;
const INR_PER_1M_OUTPUT_TOKENS = 34.0;

@Injectable()
export class AiOrchestratorService {
  constructor(
    @Inject(SafetyGuardService)
    private readonly safetyGuard: SafetyGuardService,
    @Inject(RagRetrieverService)
    private readonly retriever: RagRetrieverService,
    @Inject(GeminiAiProvider)
    private readonly geminiProvider: GeminiAiProvider,
  ) {}

  async handleRetrieveOnly(query: string, locale: Locale, limit = 5, clientKey = 'local') {
    this.safetyGuard.checkRateLimit(clientKey);
    const { sanitized } = this.safetyGuard.scrubPii(query);
    this.safetyGuard.assertSafeUserQuery(sanitized);

    const retrieval = this.retriever.retrieve(sanitized, locale, limit);
    return {
      query: sanitized,
      retrievalLatencyMs: retrieval.retrievalLatencyMs,
      snippets: retrieval.snippets,
      citations: retrieval.citations,
      referencedDestinations: retrieval.referencedDestinations,
      blockedInjectionCount: retrieval.blockedInjectionCount,
    };
  }

  async prepareContextAndItinerary(input: ChatInputDto, clientKey: string) {
    this.safetyGuard.checkRateLimit(clientKey);
    const { sanitized, piiRedacted } = this.safetyGuard.scrubPii(input.message);
    this.safetyGuard.assertSafeUserQuery(sanitized);

    const retrieval = this.retriever.retrieve(sanitized, input.locale, 5);
    const proposedItinerary = input.includeItineraryPreview
      ? await this.retriever.buildValidatedItineraryIfApplicable({
          query: sanitized,
          locale: input.locale,
          retrieval,
          preferredOriginLabel: input.preferredOriginLabel,
          preferredBudgetTier: input.preferredBudgetTier,
          preferredDays: input.preferredDays,
        })
      : null;

    const historyText = input.history
      .map((turn) => `${turn.role === 'user' ? 'User' : 'Assistant'}: ${this.safetyGuard.scrubPii(turn.content).sanitized}`)
      .join('\n');

    return {
      sanitizedMessage: sanitized,
      piiRedacted,
      retrieval,
      proposedItinerary,
      historyText,
    };
  }

  async chat(input: ChatInputDto, clientKey: string): Promise<AssistantResponseDto> {
    const startMs = performance.now();
    const { sanitizedMessage, piiRedacted, retrieval, proposedItinerary, historyText } =
      await this.prepareContextAndItinerary(input, clientKey);

    const isHi = input.locale === 'hi';
    const response = await this.geminiProvider.answerGroundedQuery({
      question: sanitizedMessage,
      locale: input.locale,
      historyText,
      contextSnippets: retrieval.snippets.map((s) => ({
        sourceId: s.sourceId,
        title: `${s.destinationName} (${s.stateName})`,
        excerpt: s.excerpt,
      })),
    });

    const totalLatencyMs = Math.max(1, Math.round(performance.now() - startMs));
    const estimatedCostInr = Number(
      (
        (response.inputTokensEstimated / 1_000_000) * INR_PER_1M_INPUT_TOKENS +
        (response.outputTokensEstimated / 1_000_000) * INR_PER_1M_OUTPUT_TOKENS
      ).toFixed(4),
    );

    const defaultFollowUps =
      response.followUpSuggestions && response.followUpSuggestions.length > 0
        ? response.followUpSuggestions
        : isHi
          ? [
              'इस यात्रा में बजट अनुमान और कम करने के विकल्प बताएं',
              'नज़दीकी अनछुए पर्यटन स्थल कौन से हैं?',
              'यहाँ स्थानीय भोजन और मौसम की सलाह क्या है?',
            ]
          : [
              'Show a 4-day balanced itinerary from New Delhi or Bengaluru',
              'Compare winter vs monsoon suitability for these regions',
              'What local heritage etiquette should visitors follow?',
            ];

    return {
      answer: response.answer,
      locale: input.locale,
      isGrounded: retrieval.snippets.length > 0,
      isUncertain:
        response.isUncertain ||
        retrieval.snippets.length === 0 ||
        retrieval.asksUnverifiedOperations ||
        retrieval.asksDraftExcludedTopic,
      clarificationQuestion:
        response.clarificationQuestion ??
        (retrieval.isTooVagueToPlan
          ? isHi
            ? 'कृपया अपनी पसंदीदा अवधि (दिन), प्रस्थान नगर और रुचि (विरासत, प्रकृति, आध्यात्मिक) बताएं।'
            : 'Which Indian regions, duration in days, and starting hub would you like me to plan around?'
          : null),
      followUpSuggestions: defaultFollowUps,
      citations: retrieval.citations,
      referencedDestinations: retrieval.referencedDestinations,
      proposedItinerary,
      distinctionSummary: this.buildDistinctionSummary(input.locale, retrieval),
      metrics: {
        latencyMs: totalLatencyMs,
        retrievalLatencyMs: retrieval.retrievalLatencyMs,
        provider: this.geminiProvider.providerName,
        model: this.geminiProvider.modelName,
        inputTokensEstimated: response.inputTokensEstimated,
        outputTokensEstimated: response.outputTokensEstimated,
        estimatedCostInr,
        promptInjectionBlocked: retrieval.blockedInjectionCount > 0,
        piiRedacted,
      },
    };
  }

  buildDistinctionSummary(locale: Locale, retrieval: RetrievalOutput) {
    const isHi = locale === 'hi';
    return {
      verifiedFactsNote: isHi
        ? `सत्यापित संपादकीय स्रोत (${retrieval.citations.length} उद्धरण) और भूगोल आधारित विवरण।`
        : `Grounded against ${retrieval.citations.length} verified editorial source citation(s).`,
      recommendationsNote: isHi
        ? 'यात्रा क्रम और बजट मानक केवल नियोजन सुझाव हैं, कोई बुकिंग या आरक्षण नहीं।'
        : 'Itineraries and INR figures are planning recommendations only (bookings excluded).',
      unavailableFieldsNote:
        retrieval.asksUnverifiedOperations || retrieval.asksDraftExcludedTopic
          ? isHi
            ? 'प्रवेश शुल्क, खुलने का समय या निर्माणाधीन (Draft) उद्यानों की जानकारी आधिकारिक पोर्टल से सत्यापित करें।'
            : 'Monument entry fees, live timings, or draft destinations require confirmation on official ASI/State portals.'
          : isHi
            ? 'टिकट मूल्य और समय यहाँ पूर्व-निर्धारित नहीं किए गए हैं।'
            : 'Exact entry tariffs and daily timings remain unverified and are not fabricated.',
    };
  }
}
