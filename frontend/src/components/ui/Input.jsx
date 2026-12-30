import { forwardRef } from 'react';

const BASE_INPUT_CLASSES =
  'w-full rounded-xl border bg-paleblue-50/40 px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60';

export const Input = forwardRef(function Input(
  { id, label, error, hint, className = '', ...props },
  ref
) {
  const errorId = error && id ? `${id}-error` : undefined;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-navy-900">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        className={`${BASE_INPUT_CLASSES} ${
          error
            ? 'border-rose-400 focus:border-rose-500'
            : 'border-paleblue-200 focus:border-pharma-600'
        } ${className}`}
        {...props}
      />
      {hint && !error && <p className="text-[11px] text-slate-500">{hint}</p>}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
});

export const Select = forwardRef(function Select(
  { id, label, error, children, className = '', ...props },
  ref
) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-navy-900">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        className={`${BASE_INPUT_CLASSES} cursor-pointer ${
          error
            ? 'border-rose-400 focus:border-rose-500'
            : 'border-paleblue-200 focus:border-pharma-600'
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { id, label, error, className = '', ...props },
  ref
) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-navy-900">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        className={`${BASE_INPUT_CLASSES} ${
          error
            ? 'border-rose-400 focus:border-rose-500'
            : 'border-paleblue-200 focus:border-pharma-600'
        } ${className}`}
        {...props}
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
});
