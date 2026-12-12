/** Shared loading / empty / error / slow states so every screen behaves the same. */

export function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <ul aria-hidden className="grid gap-4 sm:grid-cols-2">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="brut animate-pulse bg-white p-4 motion-reduce:animate-none">
          <div className="flex justify-between">
            <div className="h-6 w-28 rounded-full bg-low" />
            <div className="h-4 w-14 rounded bg-low" />
          </div>
          <div className="mt-3 h-5 w-2/3 rounded bg-low" />
          <div className="mt-2.5 h-3.5 w-full rounded bg-low" />
          <div className="mt-1.5 h-3.5 w-4/5 rounded bg-low" />
          <div className="mt-4 h-6 w-1/2 rounded-full bg-low" />
        </li>
      ))}
    </ul>
  );
}

export function DetailsSkeleton() {
  return (
    <div aria-hidden className="grid animate-pulse grid-cols-2 gap-3 motion-reduce:animate-none sm:grid-cols-4 sm:gap-4">
      <div className="brut col-span-2 h-32 bg-white sm:col-span-4" />
      <div className="brut h-24 bg-white" />
      <div className="brut h-24 bg-white" />
      <div className="brut col-span-2 h-24 bg-white" />
      <div className="brut col-span-2 h-40 bg-white sm:col-span-4" />
    </div>
  );
}

export function SlowNotice() {
  return (
    <p role="status" className="brut bg-medium p-3 font-medium">
      This is taking longer than usual. Your connection may be slow. Still trying…
    </p>
  );
}

interface EmptyStateProps {
  title: string;
  message: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="rounded-xl border-2 border-dashed border-ink bg-white px-6 py-10 text-center">
      <p className="text-xl font-bold">{title}</p>
      <p className="mt-1 text-ink-soft">{message}</p>
      {action && (
        <button type="button" onClick={action.onClick} className="brut brut-press mt-5 h-12 bg-pending px-5 font-bold">
          {action.label}
        </button>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert" className="brut bg-high p-4">
      <p className="text-xl font-bold">{title}</p>
      <p className="mt-1 font-medium">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="brut brut-press mt-4 h-12 bg-white px-5 font-bold">
          Try again
        </button>
      )}
    </div>
  );
}
