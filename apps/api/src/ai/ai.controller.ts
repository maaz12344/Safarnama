import {
  Body,
  Controller,
  HttpCode,
  HttpException,
  Inject,
  Post,
  Req,
  Res,
  Version,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AssistantChatRequestSchema, AssistantRetrieveSchema } from '@safarnama/validation';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { z } from 'zod';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { AiOrchestratorService } from './ai-orchestrator.service.js';
import { GeminiAiProvider } from './gemini-ai.provider.js';

type AssistantChatDto = z.infer<typeof AssistantChatRequestSchema>;
type AssistantRetrieveDto = z.infer<typeof AssistantRetrieveSchema>;

@ApiTags('Assistant')
@Controller('assistant')
export class AiController {
  constructor(
    @Inject(AiOrchestratorService)
    private readonly orchestrator: AiOrchestratorService,
    @Inject(GeminiAiProvider)
    private readonly geminiProvider: GeminiAiProvider,
  ) {}

  @Post('retrieve')
  @Version('1')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Execute deterministic RAG retrieval over verified editorial tourism records',
  })
  async retrieve(
    @Body(new ZodValidationPipe(AssistantRetrieveSchema)) body: AssistantRetrieveDto,
    @Req() req: FastifyRequest,
  ) {
    return this.orchestrator.handleRetrieveOnly(
      body.query,
      body.locale,
      body.limit,
      req.ip || 'local',
    );
  }

  @Post('chat')
  @Version('1')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Grounded conversational AI discovery and itinerary assistant (requires server GEMINI_API_KEY)',
  })
  async chat(
    @Body(new ZodValidationPipe(AssistantChatRequestSchema)) body: AssistantChatDto,
    @Req() req: FastifyRequest,
  ) {
    return this.orchestrator.chat(body, req.ip || 'local');
  }

  @Post('chat/stream')
  @Version('1')
  @ApiOperation({
    summary: 'Server-Sent Events streaming grounded AI assistant response',
  })
  async chatStream(
    @Body(new ZodValidationPipe(AssistantChatRequestSchema)) body: AssistantChatDto,
    @Req() req: FastifyRequest,
    @Res() reply: FastifyReply,
  ) {
    const startMs = performance.now();
    const { sanitizedMessage, piiRedacted, retrieval, proposedItinerary, historyText } =
      await this.orchestrator.prepareContextAndItinerary(body, req.ip || 'local');

    reply.hijack();
    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    });

    const writeEvent = (event: string, data: unknown) => {
      reply.raw.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    writeEvent('metadata', {
      citations: retrieval.citations,
      referencedDestinations: retrieval.referencedDestinations,
      proposedItinerary,
      distinctionSummary: this.orchestrator.buildDistinctionSummary(body.locale, retrieval),
      isGrounded: retrieval.snippets.length > 0,
      isUncertain:
        retrieval.snippets.length === 0 ||
        retrieval.asksUnverifiedOperations ||
        retrieval.asksDraftExcludedTopic,
    });

    try {
      const streamed = await this.geminiProvider.streamGroundedQuery(
        {
          question: sanitizedMessage,
          locale: body.locale,
          historyText,
          contextSnippets: retrieval.snippets.map((s) => ({
            sourceId: s.sourceId,
            title: `${s.destinationName} (${s.stateName})`,
            excerpt: s.excerpt,
          })),
        },
        {
          onDelta: (text) => writeEvent('delta', { text }),
        },
      );

      const latencyMs = Math.max(1, Math.round(performance.now() - startMs));
      const estimatedCostInr = Number(
        (
          (streamed.inputTokensEstimated / 1_000_000) * 8.5 +
          (streamed.outputTokensEstimated / 1_000_000) * 34.0
        ).toFixed(4),
      );

      writeEvent('done', {
        metrics: {
          latencyMs,
          retrievalLatencyMs: retrieval.retrievalLatencyMs,
          provider: this.geminiProvider.providerName,
          model: this.geminiProvider.modelName,
          inputTokensEstimated: streamed.inputTokensEstimated,
          outputTokensEstimated: streamed.outputTokensEstimated,
          estimatedCostInr,
          promptInjectionBlocked: retrieval.blockedInjectionCount > 0,
          piiRedacted,
        },
      });
    } catch (err) {
      const message =
        err instanceof HttpException
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Streaming AI synthesis failed.';
      writeEvent('error', { message });
    } finally {
      reply.raw.end();
    }
  }
}
