// Shared loading / empty / error / slow states so every screen behaves the same.

export function ListSkeleton({ count = 4 }: { count?: number }) {
    return (
        <ul aria-hidden className="space-y-3">
            {Array.from({ length: count }, (_, i) => (
                <li key={i} className="animate-pulse rounded-xl border border-slate-200 bg-white p-4">
                    <div className="h-3 w-24 rounded bg-slate-200" />
                    <div className="mt-2 h-4 w-2/3 rounded bg-slate-200" />
                    <div className="mt-3 h-3 w-full rounded bg-slate-100" />
                    <div className="mt-1.5 h-3 w-4/5 rounded bg-slate-100" />
                    <div className="mt-3 flex justify-between">
                        <div className="h-5 w-20 rounded-full bg-slate-100" />
                        <div className="h-3 w-28 rounded bg-slate-100" />
                    </div>
                </li>
            ))}
        </ul>
    );
}

export function DetailsSkeleton() {
    return (
        <div aria-hidden className="animate-pulse space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
            <div className="h-3 w-20 rounded bg-slate-200" />
            <div className="h-6 w-3/4 rounded bg-slate-200" />
            <div className="flex gap-2">
                <div className="h-5 w-20 rounded-full bg-slate-100" />
                <div className="h-5 w-24 rounded-full bg-slate-100" />
            </div>
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-5/6 rounded bg-slate-100" />
            <div className="grid grid-cols-2 gap-3 pt-2">
                {Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="h-8 rounded bg-slate-100" />
                ))}
            </div>
        </div>
    );
}

export function SlowNotice() {
    return (
        <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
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
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-semibold text-slate-900">{title}</p>
            <p className="mt-1 text-sm text-slate-600">{message}</p>
            {action && (
                <button
                    type="button"
                    onClick={action.onClick}
                    className="mt-4 h-10 rounded-lg bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"
                >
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
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            <p className="font-semibold">{title}</p>
            <p className="mt-1 text-sm">{message}</p>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 h-10 rounded-md border border-red-300 bg-white px-4 text-sm font-medium hover:bg-red-100"
                >
                    Try again
                </button>
            )}
        </div>
    );
}