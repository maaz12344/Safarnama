'use client';

import { Container } from '@/components/ui/Container';
import { ErrorState } from '@/components/ui/StateFeedback';

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function LocaleError({ error, reset }: ErrorBoundaryProps) {
  return (
    <Container className="py-16">
      <ErrorState
        title="Unexpected page error"
        body={error.message || 'An unexpected error occurred while rendering this route.'}
        retryLabel="Reload route"
        onRetry={reset}
      />
    </Container>
  );
}
