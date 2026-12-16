import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  PlayCircle,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import type { BookingStatus, SeverityLevel } from '../../types';

// ---------------- BUTTONS ----------------
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-teal-700 text-white hover:bg-teal-800 active:bg-teal-900 border border-transparent shadow-xs',
  secondary:
    'bg-white text-slate-800 hover:bg-slate-50 active:bg-slate-100 border border-slate-200 shadow-xs',
  ghost:
    'bg-transparent text-slate-700 hover:bg-slate-100 active:bg-slate-200 border border-transparent',
  danger:
    'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 border border-transparent shadow-xs',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs min-h-[36px]',
  md: 'px-4 py-2 text-sm min-h-[40px]',
  lg: 'px-5 py-2.5 text-sm min-h-[44px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-medium rounded-lg whitespace-nowrap shrink-0 transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
        />
      )}
      {children}
    </button>
  );
}

// ---------------- STATUS & SEVERITY BADGES (Color + Text + Icon) ----------------
const STATUS_CONFIG: Record<
  BookingStatus,
  { classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Pending: { classes: 'bg-amber-50 text-amber-800 border-amber-200', icon: Clock },
  Confirmed: { classes: 'bg-teal-50 text-teal-800 border-teal-200', icon: CheckCircle2 },
  'In Progress': { classes: 'bg-sky-50 text-sky-800 border-sky-200', icon: PlayCircle },
  Completed: { classes: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: CheckCircle2 },
  Cancelled: { classes: 'bg-slate-100 text-slate-600 border-slate-200', icon: XCircle },
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{status}</span>
    </span>
  );
}

const SEVERITY_CONFIG: Record<
  SeverityLevel,
  { classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Low: { classes: 'bg-slate-100 text-slate-700 border-slate-200', icon: Info },
  Medium: { classes: 'bg-amber-50 text-amber-800 border-amber-200', icon: AlertCircle },
  High: { classes: 'bg-orange-50 text-orange-800 border-orange-200', icon: AlertTriangle },
  Emergency: { classes: 'bg-red-50 text-red-800 border-red-200', icon: ShieldAlert },
};

export function SeverityBadge({ severity }: { severity: SeverityLevel }) {
  const cfg = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.Medium;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border whitespace-nowrap shrink-0 ${cfg.classes}`}
    >
      <Icon className="w-3.5 h-3.5" />
      <span>{severity} Severity</span>
    </span>
  );
}

// ---------------- SKELETON LOADERS ----------------
export function ProviderCardSkeleton() {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 animate-pulse">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-slate-200 shrink-0" />
          <div className="space-y-2">
            <div className="h-4 w-36 bg-slate-200 rounded" />
            <div className="h-3 w-48 bg-slate-100 rounded" />
          </div>
        </div>
        <div className="h-6 w-24 bg-slate-100 rounded-md" />
      </div>
      <div className="mt-4 h-3 w-3/4 bg-slate-100 rounded" />
      <div className="mt-2 h-3 w-2/3 bg-slate-100 rounded" />
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
        <div className="h-4 w-28 bg-slate-200 rounded" />
        <div className="flex gap-2">
          <div className="h-9 w-24 bg-slate-100 rounded-lg" />
          <div className="h-9 w-24 bg-slate-200 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-20 bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-4 w-48 bg-slate-200 rounded" />
            <div className="h-3 w-64 bg-slate-100 rounded" />
          </div>
          <div className="h-7 w-24 bg-slate-100 rounded-md" />
        </div>
      ))}
    </div>
  );
}

// ---------------- TOAST NOTIFICATIONS ----------------
type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue>({
  pushToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismiss = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 left-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((t) => {
          const isErr = t.tone === 'error';
          const isInfo = t.tone === 'info';
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border bg-white shadow-lg transition-all duration-150 ${
                isErr
                  ? 'border-red-200'
                  : isInfo
                  ? 'border-slate-200'
                  : 'border-teal-200'
              }`}
            >
              {isErr ? (
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              ) : isInfo ? (
                <Info className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-900">{t.title}</p>
                {t.description && (
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{t.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
