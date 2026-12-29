'use client';

import type { HealthPayload, Locale, ReadinessPayload } from '@safarnama/shared-types';
import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { createBrowserApiClient } from '@/lib/api';
import { WEB_COPY } from '@/lib/i18n';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ErrorState, LoadingState } from '../ui/StateFeedback';

interface ApiReadinessPanelProps {
  locale: Locale;
}

interface ProbeSnapshot {
  health: HealthPayload | null;
  readiness: ReadinessPayload | null;
  readinessDegradedNote?: string;
  requestId?: string;
}

export function ApiReadinessPanel({ locale }: ApiReadinessPanelProps) {
  const [snapshot, setSnapshot] = useState<ProbeSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const copy = WEB_COPY[locale];

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    const client = createBrowserApiClient();

    try {
      const healthRes = await client.getHealth();
      if (!healthRes.success) {
        setErrorMessage(healthRes.error.message);
        setLoading(false);
        return;
      }

      let readiness: ReadinessPayload | null = null;
      let readinessDegradedNote: string | undefined;
      try {
        const readyRes = await client.getReadiness();
        if (readyRes.success) {
          readiness = readyRes.data;
        }
      } catch (err) {
        readinessDegradedNote =
          err instanceof Error ? err.message : 'Database readiness probe returned 503';
      }

      setSnapshot({
        health: healthRes.data,
        readiness,
        readinessDegradedNote,
        requestId: healthRes.meta.requestId,
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to reach NestJS API');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  if (loading && !snapshot) {
    return <LoadingState title={copy.states.loadingTitle} body={copy.states.loadingBody} />;
  }

  if (errorMessage) {
    return (
      <ErrorState
        title={copy.states.errorTitle}
        body={errorMessage}
        retryLabel={copy.states.errorRetry}
        onRetry={() => void loadStatus()}
      />
    );
  }

  return (
    <Card surface="limestone" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D6CEBE] pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1C1917]">
            {copy.statusPage.title}
          </h2>
          <p className="mt-1 text-xs text-[#57534E]">{copy.statusPage.subtitle}</p>
        </div>

        <Button variant="secondary" onClick={() => void loadStatus()} disabled={loading}>
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{copy.statusPage.refreshBtn}</span>
        </Button>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-md border border-[#E4DDD0] bg-[#FBF9F5] p-4">
          <dt className="text-xs text-[#57534E]">{copy.statusPage.livenessLabel}</dt>
          <dd className="mt-1 font-mono text-lg font-medium text-[#1C1917] tabular-nums">
            {snapshot?.health?.status.toUpperCase() ?? 'UNKNOWN'}
          </dd>
        </div>

        <div className="rounded-md border border-[#E4DDD0] bg-[#FBF9F5] p-4">
          <dt className="text-xs text-[#57534E]">{copy.statusPage.readinessLabel}</dt>
          <dd className="mt-1 font-mono text-lg font-medium text-[#1C1917] tabular-nums">
            {snapshot?.readiness ? 'READY' : 'DEGRADED'}
          </dd>
        </div>

        <div className="rounded-md border border-[#E4DDD0] bg-[#FBF9F5] p-4">
          <dt className="text-xs text-[#57534E]">{copy.statusPage.databaseLabel}</dt>
          <dd className="mt-1 font-mono text-sm font-medium text-[#1C1917]">
            {snapshot?.readiness
              ? `up (${snapshot.readiness.checks.database.latencyMs ?? 0} ms)`
              : 'offline (start Docker Postgres)'}
          </dd>
        </div>

        <div className="rounded-md border border-[#E4DDD0] bg-[#FBF9F5] p-4">
          <dt className="text-xs text-[#57534E]">{copy.statusPage.postgisLabel}</dt>
          <dd className="mt-1 font-mono text-sm font-medium text-[#1C1917]">
            {snapshot?.readiness?.checks.database.postgisVersion ?? 'pending DB connection'}
          </dd>
        </div>
      </dl>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
        <span className="font-mono tabular-nums">
          x-request-id: {snapshot?.requestId ?? 'n/a'}
        </span>
        {snapshot?.readinessDegradedNote ? (
          <span>{snapshot.readinessDegradedNote}</span>
        ) : null}
        <a
          href="/api/docs"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-[#9A3412] underline underline-offset-4"
        >
          {copy.statusPage.openapiLink}
        </a>
      </div>
    </Card>
  );
}
