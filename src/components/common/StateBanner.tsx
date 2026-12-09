import { AlertCircle, RefreshCw } from 'lucide-react';
import React from 'react';

interface StateBannerProps {
  title: string;
  message: string;
  onRetry?: () => void;
  action?: React.ReactNode;
  variant?: 'error' | 'empty';
}

export function StateBanner({
  title,
  message,
  onRetry,
  action,
  variant = 'empty',
}: StateBannerProps) {
  return (
    <div className="border border-[#B8C7DC]/60 bg-white/80 px-6 py-12 text-center max-w-xl mx-auto">
      {variant === 'error' && (
        <AlertCircle className="w-6 h-6 text-[#8B3A3A] mx-auto mb-3 stroke-[1.5]" />
      )}
      <h3 className="font-serif text-2xl text-[#1A3763] mb-2 text-balance">{title}</h3>
      <p className="text-sm text-[#5A6B84] leading-relaxed mb-6">{message}</p>
      <div className="flex items-center justify-center gap-3 flex-wrap">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs tracking-wider uppercase bg-[#1A3763] text-[#F7F9FC] hover:bg-[#1A3763]/90 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try Again
          </button>
        )}
        {action}
      </div>
    </div>
  );
}
