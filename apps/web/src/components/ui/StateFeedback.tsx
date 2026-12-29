import { AlertCircle, Compass, Loader2, SearchX } from 'lucide-react';
import Link from 'next/link';
import { Button } from './Button';

interface StateFeedbackProps {
  title: string;
  body: string;
}

export function LoadingState({ title, body }: StateFeedbackProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-10 text-center"
    >
      <Loader2 className="mx-auto mb-3 h-6 w-6 animate-spin text-[#9A3412]" />
      <p className="font-display text-2xl font-semibold text-[#1C1917]">{title}</p>
      <p className="mt-1 text-sm text-[#57534E]">{body}</p>
    </div>
  );
}

interface ErrorStateProps extends StateFeedbackProps {
  retryLabel?: string;
  onRetry?: () => void;
}

export function ErrorState({ title, body, retryLabel, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-[#D6CEBE] bg-[#F3EFE7] p-8 text-center"
    >
      <AlertCircle className="mx-auto mb-3 h-6 w-6 text-[#9A3412]" />
      <p className="font-display text-2xl font-semibold text-[#1C1917]">{title}</p>
      <p className="mt-1 text-sm text-[#57534E]">{body}</p>
      {retryLabel && onRetry ? (
        <div className="mt-5">
          <Button variant="secondary" onClick={onRetry}>
            {retryLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, body }: StateFeedbackProps) {
  return (
    <div className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-10 text-center">
      <Compass className="mx-auto mb-3 h-6 w-6 text-[#57534E]" />
      <p className="font-display text-2xl font-semibold text-[#1C1917]">{title}</p>
      <p className="mt-1 text-sm text-[#57534E]">{body}</p>
    </div>
  );
}

interface NotFoundStateProps extends StateFeedbackProps {
  actionLabel: string;
  href: string;
}

export function NotFoundState({ title, body, actionLabel, href }: NotFoundStateProps) {
  return (
    <div className="rounded-lg border border-[#E4DDD0] bg-[#F3EFE7] p-12 text-center">
      <SearchX className="mx-auto mb-3 h-7 w-7 text-[#9A3412]" />
      <h1 className="font-display text-3xl font-semibold text-[#1C1917]">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#57534E]">{body}</p>
      <div className="mt-6">
        <Link
          href={href}
          className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-[#9A3412] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#7C2D12]"
        >
          {actionLabel}
        </Link>
      </div>
    </div>
  );
}
