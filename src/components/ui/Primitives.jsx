import React, { useEffect, useId, useRef } from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import { getStatusBadgeStyle } from '../../utils/formatters';

export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white border border-surface-border rounded-2xl shadow-card ${className}`}>
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions, badge }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl sm:text-[1.75rem] font-bold text-navy-900 font-heading leading-tight">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="text-sm text-ink-secondary mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
    </div>
  );
}

export function MetricCard({ title, value, subtitle, icon: Icon, trend, trendPositive, accent = false }) {
  return (
    <Card className="p-4 sm:p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">{title}</p>
          <p className="text-2xl font-bold text-navy-900 mt-1.5 tabular-nums font-heading">{value}</p>
        </div>
        {Icon && (
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              accent
                ? 'bg-orange-50 text-industrial-orange border border-orange-100'
                : 'bg-slate-50 text-navy-900 border border-slate-200'
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
          <span className="text-ink-secondary truncate">{subtitle}</span>
          {trend && (
            <span
              className={`font-semibold tabular-nums shrink-0 ${
                trendPositive === true
                  ? 'text-status-success'
                  : trendPositive === false
                  ? 'text-status-danger'
                  : 'text-ink-secondary'
              }`}
            >
              {trend}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}

export function StatusBadge({ status, className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${getStatusBadgeStyle(
        status
      )} ${className}`}
    >
      {status}
    </span>
  );
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 border border-blue-600 shadow-sm',
    accent: 'bg-industrial-orange text-white hover:bg-industrial-orange-hover border border-industrial-orange shadow-sm',
    secondary: 'bg-white text-ink-primary hover:bg-slate-50 border border-surface-border shadow-sm',
    danger: 'bg-status-danger text-white hover:bg-red-700 border border-status-danger shadow-sm',
    success: 'bg-status-success text-white hover:bg-emerald-700 border border-status-success shadow-sm',
    ghost: 'bg-transparent text-ink-secondary hover:bg-blue-50 hover:text-blue-700 border border-transparent',
  };

  const sizes = {
    sm: 'min-h-10 px-3 py-2 text-xs',
    md: 'min-h-11 px-4 py-2.5 text-sm',
    lg: 'min-h-12 px-5 py-3 text-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`focus-ring inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 disabled:opacity-55 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Modal({ open, onClose, title, subtitle, children, size = 'lg', footer }) {
  const titleId = useId();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    const frame = window.requestAnimationFrame(() => {
      const focusable = dialogRef.current?.querySelector(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      (focusable || dialogRef.current)?.focus();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('keydown', handleEscape);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  const handleKeyDown = (event) => {
    if (event.key !== 'Tab' || !dialogRef.current) return;
    const focusable = [...dialogRef.current.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )];
    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;
  const maxWidths = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/55 p-4 overflow-y-auto backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      tabIndex={-1}
      ref={dialogRef}
      onKeyDown={handleKeyDown}
    >
      <div className={`bg-white border border-surface-border rounded-2xl shadow-elevated w-full ${maxWidths[size]} my-auto`}>
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-surface-border">
          <div>
            <h2 id={titleId} className="text-xl font-bold text-navy-900 font-heading">{title}</h2>
            {subtitle && <p className="text-xs text-ink-secondary mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="focus-ring min-w-11 min-h-11 inline-flex items-center justify-center text-slate-400 hover:text-navy-900 hover:bg-slate-50 rounded-xl"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 max-h-[75vh] overflow-y-auto">{children}</div>
        {footer && (
          <div className="px-5 py-3.5 bg-slate-50/80 border-t border-surface-border flex flex-wrap items-center justify-end gap-2.5 rounded-b-2xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  variant = 'primary',
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={variant}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-ink-secondary leading-relaxed">{message}</p>
    </Modal>
  );
}

export function EmptyState({ icon: Icon = AlertCircle, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4 border border-dashed border-slate-300 rounded-2xl bg-slate-50/70">
      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-blue-600 mb-3 shadow-sm">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
      {description && <p className="text-xs text-ink-secondary mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingState({ label = 'Loading operational data...' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-12 text-sm text-ink-secondary">
      <Loader2 className="w-5 h-5 animate-spin text-industrial-orange" />
      <span>{label}</span>
    </div>
  );
}

export function DisclaimerBanner({ text }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-3 text-xs text-amber-900 mb-5">
      <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
      <p className="leading-relaxed">{text}</p>
    </div>
  );
}

export function FeedbackAlert({ type = 'success', title, message }) {
  const styles =
    type === 'error'
      ? 'border-red-200 bg-red-50 text-red-900'
      : 'border-emerald-200 bg-emerald-50 text-emerald-900';
  const Icon = type === 'error' ? AlertCircle : CheckCircle2;

  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${styles}`}>
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-xs sm:text-sm">{title}</p>
        {message && <p className="text-xs opacity-90 mt-0.5">{message}</p>}
      </div>
    </div>
  );
}

