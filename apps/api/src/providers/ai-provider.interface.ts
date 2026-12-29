import type { Locale } from '@safarnama/shared-types';

export interface GroundedDiscoveryQuery {
  question: string;
  locale: Locale;
  contextSnippets: Array<{ sourceId: string; title: string; excerpt: string }>;
}

export interface GroundedDiscoveryResponse {
  answer: string;
  citedSourceIds: string[];
  isUncertain: boolean;
}

export interface IAiProvider {
  readonly providerName: string;
  answerGroundedQuery(input: GroundedDiscoveryQuery): Promise<GroundedDiscoveryResponse>;
}
