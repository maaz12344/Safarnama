import { Module } from '@nestjs/common';
import { TripsModule } from '../trips/trips.module.js';
import { AiController } from './ai.controller.js';
import { AiOrchestratorService } from './ai-orchestrator.service.js';
import { GeminiAiProvider } from './gemini-ai.provider.js';
import { RagRetrieverService } from './rag-retriever.service.js';
import { SafetyGuardService } from './safety-guard.service.js';

@Module({
  imports: [TripsModule],
  controllers: [AiController],
  providers: [
    SafetyGuardService,
    RagRetrieverService,
    GeminiAiProvider,
    AiOrchestratorService,
  ],
  exports: [SafetyGuardService, RagRetrieverService, AiOrchestratorService],
})
export class AiModule {}
