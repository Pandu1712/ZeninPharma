import { ShieldCheck, Truck } from 'lucide-react';

export default function AnnouncementBar() {
  return (
    <div className="bg-navy-950 px-4 py-1.5 text-center text-[11px] font-medium text-white sm:text-xs">
      <div className="mx-auto flex max-w-[1920px] flex-wrap items-center justify-center gap-x-4 gap-y-1">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-pharma-500" aria-hidden="true" />
          Zenin Pharmaceuticals — Quality-Assured Formulations
        </span>
        <span className="hidden text-white/30 sm:inline" aria-hidden="true">
          |
        </span>
        <span className="hidden items-center gap-1.5 text-mint-100 sm:inline-flex">
          <Truck className="h-3.5 w-3.5 text-pharma-500" aria-hidden="true" />
          Tracked Doorstep Delivery Across India
        </span>
      </div>
    </div>
  );
}
