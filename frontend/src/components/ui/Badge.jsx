const TONE_CLASSES = {
  mint: 'bg-mint-100 text-pharma-700 border-mint-200',
  blue: 'bg-paleblue-100 text-navy-900 border-paleblue-200',
  navy: 'bg-navy-900 text-white border-navy-900',
  pharma: 'bg-pharma-600 text-white border-pharma-600',
  blush: 'bg-blush-50 text-rose-700 border-rose-200',
  cream: 'bg-cream-50 text-amber-800 border-amber-200',
};

/**
 * Soft pastel badge for categories, trust labels, and status indicators.
 */
export default function Badge({ children, tone = 'mint', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${TONE_CLASSES[tone] || TONE_CLASSES.mint} ${className}`}
    >
      {children}
    </span>
  );
}
