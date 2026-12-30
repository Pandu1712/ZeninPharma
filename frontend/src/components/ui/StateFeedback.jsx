import { AlertCircle, CheckCircle2, Loader2, PackageOpen } from 'lucide-react';
import Button from './Button.jsx';

export function LoadingState({ message = 'Loading data...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center rounded-3xl border border-paleblue-200 bg-paleblue-50/60 px-6 py-14 text-center"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-pharma-600 shadow-xs">
        <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
      </div>
      <p className="text-sm font-medium text-navy-900">{message}</p>
    </div>
  );
}

export function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description = 'Items will appear here once available.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-mint-200 bg-mint-50/60 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-pharma-600 shadow-xs">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-bold text-navy-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">{description}</p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="softMint" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'We could not complete your request. Please try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-3xl border border-rose-200 bg-blush-50 px-6 py-12 text-center"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-rose-600 shadow-xs">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-bold text-navy-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-600">{message}</p>
      {onRetry && (
        <div className="mt-4">
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}

export function SuccessBanner({ title = 'Success', message, onDismiss }) {
  return (
    <div
      role="status"
      className="flex items-start justify-between gap-4 rounded-2xl border border-mint-200 bg-mint-50 px-4 py-3.5 text-sm text-pharma-700"
    >
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-pharma-600" aria-hidden="true" />
        <div>
          <p className="font-semibold text-navy-900">{title}</p>
          {message && <p className="mt-0.5 text-slate-600">{message}</p>}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-xs font-semibold text-navy-900 underline-offset-2 hover:underline cursor-pointer"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
