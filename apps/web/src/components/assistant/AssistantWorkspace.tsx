'use client';

import {
  formatInr,
  type AssistantCitationDto,
  type AssistantMetricsDto,
  type AssistantReferencedDestinationDto,
  type AssistantTurnInput,
  type BudgetTier,
  type Locale,
  type TripPlanDto,
} from '@safarnama/shared-types';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Compass,
  Loader2,
  Route,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { createBrowserApiClient } from '@/lib/api';
import { WEB_COPY } from '@/lib/i18n';

interface AssistantWorkspaceProps {
  locale: Locale;
}

interface RetrievedSnippetView {
  sourceId: string;
  destinationSlug: string;
  destinationName: string;
  stateName: string;
  score: number;
  excerpt: string;
}

interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
  providerUnavailableNote?: string | null;
  errorMessage?: string | null;
  isGrounded?: boolean;
  isUncertain?: boolean;
  citations?: AssistantCitationDto[];
  referencedDestinations?: AssistantReferencedDestinationDto[];
  snippets?: RetrievedSnippetView[];
  proposedItinerary?: TripPlanDto | null;
  distinctionSummary?: {
    verifiedFactsNote: string;
    recommendationsNote: string;
    unavailableFieldsNote: string;
  };
  metrics?: AssistantMetricsDto;
}

const ORIGIN_HUBS = [
  'New Delhi',
  'Bengaluru',
  'Mumbai',
  'Kolkata',
  'Chennai',
  'Hyderabad',
];

const SUGGESTED_PROMPTS: Record<Locale, Array<{ label: string; prompt: string }>> = {
  en: [
    {
      label: '4-Day Hampi Heritage Route',
      prompt:
        'Plan a 4-day balanced heritage journey from Bengaluru covering Hampi on a midrange budget.',
    },
    {
      label: 'Konark & Cherrapunji Architecture',
      prompt:
        'Explain the architectural significance and best season to visit Konark Sun Temple and Cherrapunji living root bridges.',
    },
    {
      label: 'Fee & Draft Honesty Check',
      prompt:
        'What are the exact ASI entry ticket prices and 6am opening timings for Hampi and Kaziranga National Park?',
    },
    {
      label: 'Ladakh High-Altitude Guide',
      prompt:
        'What safety acclimatization and local etiquette should solo travellers follow in Leh-Ladakh?',
    },
  ],
  hi: [
    {
      label: '4-दिवसीय हम्पी धरोहर यात्रा',
      prompt:
        'बेंगलुरु से हम्पी के लिए 4 दिन की संतुलित और मध्यम बजट विरासत यात्रा योजना बनाएं।',
    },
    {
      label: 'लद्दाख मौसम और अनुकूलन',
      prompt:
        'लद्दाख यात्रा के लिए सही मौसम, ऊँचाई अनुकूलन सावधानियाँ और प्रमुख आकर्षण बताएं।',
    },
    {
      label: 'कोणार्क एवं काजीरंगा सत्यापन जांच',
      prompt:
        'कोणार्क सूर्य मंदिर का सटीक टिकट मूल्य, खुलने का समय और काजीरंगा राष्ट्रीय उद्यान की स्थिति बताएं।',
    },
    {
      label: 'जयपुर एवं वाराणसी परिपथ',
      prompt:
        'नई दिल्ली से जयपुर और वाराणसी के लिए सांस्कृतिक व पाक अनुभवों सहित सुझाव दें।',
    },
  ],
};

function parseSseChunk(
  rawEventBlock: string,
): { event: string; data: unknown } | null {
  const lines = rawEventBlock.split('\n');
  let eventName = 'message';
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('event:')) {
      eventName = line.slice(6).trim();
    } else if (line.startsWith('data:')) {
      dataLines.push(line.slice(5).trim());
    }
  }

  if (dataLines.length === 0) return null;
  const joined = dataLines.join('\n');
  try {
    return { event: eventName, data: JSON.parse(joined) };
  } catch {
    return { event: eventName, data: { text: joined } };
  }
}

export function AssistantWorkspace({ locale }: AssistantWorkspaceProps) {
  const copy = WEB_COPY[locale].assistantPage;
  const router = useRouter();

  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [input, setInput] = useState('');
  const [originLabel, setOriginLabel] = useState('New Delhi');
  const [budgetTier, setBudgetTier] = useState<BudgetTier>('midrange');
  const [preferredDays, setPreferredDays] = useState(4);
  const [busy, setBusy] = useState(false);

  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  function updateMessage(id: string, updater: (prev: ConversationMessage) => ConversationMessage) {
    setMessages((current) => current.map((m) => (m.id === id ? updater(m) : m)));
  }

  function handleOpenInPlanner(plan: TripPlanDto) {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('safarnama:trip-draft:v1', JSON.stringify(plan));
      } catch {
        // Fall back to query params below if storage quota blocks write
      }
    }
    const primarySlug = plan.orderedDestinationSlugs[0];
    router.push(
      primarySlug
        ? `/${locale}/planner?dest=${encodeURIComponent(primarySlug)}`
        : `/${locale}/planner`,
    );
  }

  async function handleSend(overrideText?: string) {
    const queryText = (overrideText ?? input).trim();
    if (!queryText || busy) return;

    const userMsgId = `u-${Date.now()}`;
    const assistantMsgId = `a-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;

    const historyPayload: AssistantTurnInput[] = messages
      .filter((m) => m.content.trim().length > 0 && !m.errorMessage)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', content: queryText },
      { id: assistantMsgId, role: 'assistant', content: '', isStreaming: true },
    ]);

    if (!overrideText) {
      setInput('');
    }
    setBusy(true);

    setTimeout(() => {
      bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);

    try {
      const api = createBrowserApiClient();
      const retrievePromise = api
        .retrieveGroundedContext({ query: queryText, locale, limit: 4 })
        .catch(() => null);

      const streamRes = await fetch('/api/v1/assistant/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({
          message: queryText,
          locale,
          history: historyPayload,
          preferredOriginLabel: originLabel,
          preferredBudgetTier: budgetTier,
          preferredDays,
          includeItineraryPreview: true,
        }),
      });

      const retrieveResult = await retrievePromise;
      const retrievedSnippets: RetrievedSnippetView[] =
        retrieveResult && retrieveResult.success ? retrieveResult.data.snippets : [];

      if (retrievedSnippets.length > 0) {
        updateMessage(assistantMsgId, (m) => ({ ...m, snippets: retrievedSnippets }));
      }

      const contentType = streamRes.headers.get('content-type') || '';
      if (!streamRes.ok || !contentType.includes('text/event-stream')) {
        let errorMessage = `Request failed (${streamRes.status})`;
        try {
          const errJson = (await streamRes.json()) as {
            error?: { message?: string; code?: string };
          };
          if (errJson?.error?.message) {
            errorMessage = errJson.error.message;
          }
        } catch {
          // Keep HTTP status fallback
        }
        updateMessage(assistantMsgId, (m) => ({
          ...m,
          isStreaming: false,
          errorMessage,
        }));
        return;
      }

      const reader = streamRes.body?.getReader();
      if (!reader) {
        updateMessage(assistantMsgId, (m) => ({
          ...m,
          isStreaming: false,
          errorMessage: 'Browser stream reader unavailable.',
        }));
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split('\n\n');
        buffer = blocks.pop() ?? '';

        for (const block of blocks) {
          const parsed = parseSseChunk(block);
          if (!parsed) continue;

          if (parsed.event === 'metadata') {
            const meta = parsed.data as {
              citations?: AssistantCitationDto[];
              referencedDestinations?: AssistantReferencedDestinationDto[];
              proposedItinerary?: TripPlanDto | null;
              distinctionSummary?: ConversationMessage['distinctionSummary'];
              isGrounded?: boolean;
              isUncertain?: boolean;
            };
            updateMessage(assistantMsgId, (m) => ({
              ...m,
              citations: meta.citations ?? [],
              referencedDestinations: meta.referencedDestinations ?? [],
              proposedItinerary: meta.proposedItinerary ?? null,
              distinctionSummary: meta.distinctionSummary,
              isGrounded: Boolean(meta.isGrounded),
              isUncertain: Boolean(meta.isUncertain),
            }));
          } else if (parsed.event === 'delta') {
            const chunk = parsed.data as { text?: string };
            if (chunk.text) {
              updateMessage(assistantMsgId, (m) => ({
                ...m,
                content: `${m.content}${chunk.text}`,
              }));
            }
          } else if (parsed.event === 'done') {
            const donePayload = parsed.data as { metrics?: AssistantMetricsDto };
            updateMessage(assistantMsgId, (m) => ({
              ...m,
              isStreaming: false,
              metrics: donePayload.metrics,
            }));
          } else if (parsed.event === 'error') {
            const errPayload = parsed.data as { message?: string };
            updateMessage(assistantMsgId, (m) => ({
              ...m,
              isStreaming: false,
              providerUnavailableNote:
                errPayload.message || 'Generative AI synthesis unavailable right now.',
            }));
          }
        }
      }

      updateMessage(assistantMsgId, (m) => (m.isStreaming ? { ...m, isStreaming: false } : m));
    } catch (err) {
      updateMessage(assistantMsgId, (m) => ({
        ...m,
        isStreaming: false,
        errorMessage:
          err instanceof Error ? err.message : 'Unable to reach Safarnama AI Assistant.',
      }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header & Planning Context Bar */}
      <header className="space-y-4 border-b border-[#E4DDD0] pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#9A3412]">
          {copy.kicker}
        </p>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-2">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#1C1917]">
              {copy.title}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#57534E]">{copy.subtitle}</p>
          </div>

          <div className="grid grid-cols-3 gap-3 rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-3 text-xs shrink-0">
            <label className="space-y-1">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                {copy.originLabel}
              </span>
              <select
                value={originLabel}
                onChange={(e) => setOriginLabel(e.target.value)}
                className="w-full rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2 py-1.5 text-xs font-medium text-[#1C1917]"
              >
                {ORIGIN_HUBS.map((hub) => (
                  <option key={hub} value={hub}>
                    {hub}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                {copy.tierLabel}
              </span>
              <select
                value={budgetTier}
                onChange={(e) => setBudgetTier(e.target.value as BudgetTier)}
                className="w-full rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2 py-1.5 text-xs font-medium text-[#1C1917]"
              >
                <option value="budget">{locale === 'hi' ? 'किफ़ायती' : 'Budget'}</option>
                <option value="midrange">{locale === 'hi' ? 'मध्यम' : 'Midrange'}</option>
                <option value="comfort">{locale === 'hi' ? 'आरामदायक' : 'Comfort'}</option>
              </select>
            </label>

            <label className="space-y-1">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                {copy.daysLabel}
              </span>
              <select
                value={preferredDays}
                onChange={(e) => setPreferredDays(Number(e.target.value))}
                className="w-full rounded border border-[#D6CEBE] bg-[#FBF9F5] px-2 py-1.5 text-xs font-medium tabular-nums text-[#1C1917]"
              >
                {[2, 3, 4, 5, 6, 7, 8, 10].map((d) => (
                  <option key={d} value={d}>
                    {d} {locale === 'hi' ? 'दिन' : 'Days'}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Conversation Pane */}
        <section className="lg:col-span-8 space-y-5" aria-label="AI conversation workspace">
          <div className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-5 sm:p-6 min-h-[420px] space-y-6">
            {messages.length === 0 ? (
              <div className="py-10 text-center max-w-xl mx-auto space-y-3">
                <Sparkles className="mx-auto h-7 w-7 text-[#9A3412]" />
                <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
                  {copy.emptyConversationTitle}
                </h2>
                <p className="text-sm leading-relaxed text-[#57534E]">
                  {copy.emptyConversationBody}
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                if (msg.role === 'user') {
                  return (
                    <div
                      key={msg.id}
                      className="ml-auto max-w-2xl rounded-lg border border-[#D6CEBE] bg-[#F3EFE7] px-4 py-3 text-sm text-[#1C1917]"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[#9A3412] mb-1">
                        {locale === 'hi' ? 'यात्री प्रश्न' : 'Traveller Inquiry'}
                      </p>
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  );
                }

                return (
                  <article
                    key={msg.id}
                    className="space-y-4 rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DDD0] pb-2.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#1E3A8A] font-semibold">
                        {locale === 'hi' ? 'सफ़रनामा संश्लेषण' : 'Safarnama Grounded Synthesis'}
                      </span>
                      {msg.isStreaming ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#9A3412]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          {copy.sendingLabel}
                        </span>
                      ) : null}
                    </div>

                    {msg.errorMessage ? (
                      <div
                        role="alert"
                        className="rounded-md border border-[#9A3412]/40 bg-[#9A3412]/10 p-3.5 text-xs text-[#9A3412] flex items-start gap-2.5"
                      >
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{msg.errorMessage}</span>
                      </div>
                    ) : null}

                    {msg.providerUnavailableNote ? (
                      <div className="rounded-md border border-[#D6CEBE] bg-[#F3EFE7] p-3.5 text-xs text-[#57534E] space-y-1">
                        <p className="font-semibold text-[#9A3412]">{copy.ragFallbackBanner}</p>
                        <p className="font-mono text-[11px] text-[#57534E]">
                          {msg.providerUnavailableNote}
                        </p>
                      </div>
                    ) : null}

                    {msg.content ? (
                      <div className="text-sm sm:text-[15px] leading-relaxed text-[#1C1917] whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    ) : null}

                    {/* Grounded Editorial Snippets */}
                    {msg.snippets && msg.snippets.length > 0 ? (
                      <div className="pt-3 border-t border-[#E4DDD0] space-y-2.5">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#15803D] font-semibold">
                          {copy.verifiedLabel} · RAG Editorial Excerpts
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {msg.snippets.map((snippet) => (
                            <Link
                              key={`${msg.id}-${snippet.sourceId}`}
                              href={`/${locale}/destinations/${snippet.destinationSlug}`}
                              className="group rounded-md border border-[#E4DDD0] bg-[#F3EFE7]/70 p-3 hover:border-[#9A3412]/60 transition-colors"
                            >
                              <div className="flex items-center justify-between text-xs font-semibold text-[#1C1917] group-hover:text-[#9A3412]">
                                <span>
                                  {snippet.destinationName} · {snippet.stateName}
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#57534E] line-clamp-3">
                                {snippet.excerpt}
                              </p>
                            </Link>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {/* Validated Proposed Itinerary Preview */}
                    {msg.proposedItinerary ? (
                      <div className="pt-3 border-t border-[#E4DDD0] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-wider text-[#1E3A8A] font-semibold">
                              {copy.recommendationLabel}
                            </p>
                            <h3 className="font-display text-xl font-semibold text-[#1C1917]">
                              {msg.proposedItinerary.title}
                            </h3>
                          </div>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => handleOpenInPlanner(msg.proposedItinerary!)}
                            className="inline-flex items-center gap-1.5"
                          >
                            <Route className="h-3.5 w-3.5" />
                            {copy.openInPlanner}
                          </Button>
                        </div>

                        <div className="grid grid-cols-3 gap-3 rounded-md border border-[#E4DDD0] bg-[#F3EFE7] p-3 text-xs">
                          <div>
                            <span className="block font-mono text-[10px] uppercase text-[#57534E]">
                              {locale === 'hi' ? 'अवधि' : 'Duration'}
                            </span>
                            <span className="font-semibold tabular-nums text-[#1C1917]">
                              {msg.proposedItinerary.totalDays} {locale === 'hi' ? 'दिन' : 'Days'}
                            </span>
                          </div>
                          <div>
                            <span className="block font-mono text-[10px] uppercase text-[#57534E]">
                              {locale === 'hi' ? 'दूरी अनुमान' : 'Est. Distance'}
                            </span>
                            <span className="font-semibold tabular-nums text-[#1C1917]">
                              ~{msg.proposedItinerary.totalEstimatedDistanceKm} km
                            </span>
                          </div>
                          <div>
                            <span className="block font-mono text-[10px] uppercase text-[#57534E]">
                              {locale === 'hi' ? 'अनुमानित बजट' : 'Est. Budget'}
                            </span>
                            <span className="font-semibold tabular-nums text-[#9A3412]">
                              {formatInr(msg.proposedItinerary.budget.totalEstimatedInr, locale)}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1.5 text-xs text-[#57534E]">
                          {msg.proposedItinerary.days.map((day) => (
                            <p key={day.dayNumber} className="leading-relaxed">
                              <strong className="text-[#1C1917]">
                                {locale === 'hi' ? `दिन ${day.dayNumber}` : `Day ${day.dayNumber}`}:{' '}
                                {day.focusDestinationName}
                              </strong>{' '}
                              — {day.summary}
                            </p>
                          ))}
                        </div>
                      </div>
                    ) : null}

                    {/* Epistemic Distinction + Source Citations */}
                    {msg.distinctionSummary ? (
                      <div className="pt-3 border-t border-[#E4DDD0] space-y-2 text-xs text-[#57534E]">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E]">
                          {copy.distinctionHeading}
                        </p>
                        <ul className="space-y-1">
                          <li>
                            <strong className="text-[#15803D]">{copy.verifiedLabel}:</strong>{' '}
                            {msg.distinctionSummary.verifiedFactsNote}
                          </li>
                          <li>
                            <strong className="text-[#1E3A8A]">{copy.recommendationLabel}:</strong>{' '}
                            {msg.distinctionSummary.recommendationsNote}
                          </li>
                          <li>
                            <strong className="text-[#9A3412]">{copy.unavailableLabel}:</strong>{' '}
                            {msg.distinctionSummary.unavailableFieldsNote}
                          </li>
                        </ul>
                      </div>
                    ) : null}

                    {msg.citations && msg.citations.length > 0 ? (
                      <div className="pt-2 border-t border-[#E4DDD0] text-xs space-y-1.5">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E] flex items-center gap-1.5">
                          <BookOpen className="h-3 w-3 text-[#9A3412]" />
                          {copy.citationsHeading}
                        </p>
                        <ul className="space-y-1 text-[#57534E]">
                          {msg.citations.map((c) => (
                            <li key={`${msg.id}-${c.sourceId}`}>
                              <Link
                                href={`/${locale}/destinations/${c.destinationSlug}`}
                                className="font-medium text-[#1C1917] hover:text-[#9A3412] underline underline-offset-2"
                              >
                                {c.destinationName}
                              </Link>{' '}
                              — {c.title} ({c.publisher} · {c.reliabilityTier})
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {msg.metrics ? (
                      <div className="pt-2 border-t border-[#E4DDD0] flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums text-[#57534E]">
                        <span>
                          {copy.metricsLabel}: {msg.metrics.latencyMs}ms (RAG{' '}
                          {msg.metrics.retrievalLatencyMs}ms)
                        </span>
                        <span>Model: {msg.metrics.model}</span>
                        <span>
                          Tokens ~{msg.metrics.inputTokensEstimated} in /{' '}
                          {msg.metrics.outputTokensEstimated} out
                        </span>
                        <span>Est. ₹{msg.metrics.estimatedCostInr.toFixed(4)}</span>
                        {msg.metrics.piiRedacted ? (
                          <span className="text-[#9A3412]">PII scrubbed</span>
                        ) : null}
                      </div>
                    ) : null}
                  </article>
                );
              })
            )}
            <div ref={bottomAnchorRef} />
          </div>

          {/* Prompt Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="rounded-lg border border-[#D6CEBE] bg-[#F3EFE7] p-3 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={copy.inputPlaceholder}
              disabled={busy}
              aria-label={copy.inputPlaceholder}
              className="flex-1 rounded-md border border-[#D6CEBE] bg-[#FBF9F5] px-4 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:ring-2 focus:ring-[#9A3412]"
            />
            <Button type="submit" disabled={busy || input.trim().length < 2}>
              {busy ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {copy.sendingLabel}
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  {copy.sendButton}
                </>
              )}
            </Button>
          </form>
        </section>

        {/* Right Guidance & Safety Rail */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-5 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#1C1917]">
              {copy.suggestionsHeading}
            </h2>
            <div className="space-y-2.5">
              {SUGGESTED_PROMPTS[locale].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSend(item.prompt)}
                  className="w-full text-left rounded-md border border-[#D6CEBE] bg-[#FBF9F5] p-3 hover:border-[#9A3412] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#9A3412]">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#1C1917]">{item.prompt}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-[#E4DDD0] bg-[#FBF9F5] p-5 space-y-3 text-xs text-[#57534E]">
            <div className="flex items-center gap-2 font-semibold text-[#1C1917]">
              <ShieldCheck className="h-4 w-4 text-[#15803D]" />
              <span>{locale === 'hi' ? 'सुरक्षा एवं गोपनीयता सीमाएँ' : 'Safeguards & Grounding'}</span>
            </div>
            <p className="leading-relaxed">{copy.safetyNotice}</p>
            <div className="pt-2 border-t border-[#E4DDD0] flex flex-wrap gap-3">
              <Link
                href={`/${locale}/planner`}
                className="inline-flex items-center gap-1 font-semibold text-[#9A3412] hover:underline"
              >
                <Route className="h-3.5 w-3.5" />
                {WEB_COPY[locale].nav.planner}
              </Link>
              <Link
                href={`/${locale}/map`}
                className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:underline"
              >
                <Compass className="h-3.5 w-3.5" />
                {WEB_COPY[locale].nav.map}
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
