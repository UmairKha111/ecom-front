import { X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ANNOUNCEMENT_CONFIG } from '../../config/site';

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  if (!ANNOUNCEMENT_CONFIG.enabled || dismissed) {
    return null;
  }

  return (
    <div className="bg-[#132B4F] text-[#FFFFFF] text-[11px] sm:text-xs pl-4 pr-10 py-2 min-h-9 flex items-center justify-center relative border-b border-white/10">
      <div className="flex items-center justify-center gap-2 min-w-0 text-center">
        <span className="truncate tracking-wide">{ANNOUNCEMENT_CONFIG.text}</span>
        {ANNOUNCEMENT_CONFIG.linkText && (
          <Link
            to={ANNOUNCEMENT_CONFIG.linkTo}
            className="hidden sm:inline-block underline underline-offset-4 decoration-[#B8C7DC] text-[#D6E0EE] hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            {ANNOUNCEMENT_CONFIG.linkText}
          </Link>
        )}
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#B8C7DC] hover:text-[#F7F9FC] transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
