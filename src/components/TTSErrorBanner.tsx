import { AlertCircle, RefreshCw, X } from 'lucide-react';

interface TTSErrorBannerProps {
  error: string | null;
  details?: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function TTSErrorBanner({
  error,
  details,
  onRetry,
  onDismiss,
}: TTSErrorBannerProps) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-rose-950"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-rose-900">
            British Neural Voice Error
          </p>
          <p className="mt-0.5 text-sm leading-relaxed text-rose-800">
            {error}
          </p>
          {details && (
            <p className="mt-1 font-mono text-xs text-rose-700 break-words">
              {details}
            </p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-900 transition-colors hover:bg-rose-100 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss audio error"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-rose-700 transition-colors hover:bg-rose-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
