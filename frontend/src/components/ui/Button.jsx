import { Loader2 } from 'lucide-react';

const VARIANT_CLASSES = {
  primary:
    'bg-navy-900 text-white hover:bg-navy-800 focus-visible:ring-navy-700 shadow-xs',
  pharma:
    'bg-pharma-600 text-white hover:bg-pharma-700 focus-visible:ring-pharma-600 shadow-xs',
  softMint:
    'bg-mint-100 text-pharma-700 hover:bg-mint-200 focus-visible:ring-pharma-600',
  softBlue:
    'bg-paleblue-100 text-navy-900 hover:bg-paleblue-200 focus-visible:ring-navy-700',
  outline:
    'border border-navy-200 bg-white text-navy-900 hover:bg-paleblue-50 focus-visible:ring-navy-700',
  ghost:
    'text-navy-900 hover:bg-paleblue-50 focus-visible:ring-navy-700',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3.5 text-base rounded-2xl',
};

/**
 * Reusable accessible button component with loading state support.
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
