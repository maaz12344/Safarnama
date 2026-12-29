'use client';

import { Compass } from 'lucide-react';
import { useState } from 'react';

interface SafeEditorialImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function SafeEditorialImage({
  src,
  alt,
  className = '',
  priority = false,
}: SafeEditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EFE8DC] via-[#E4DDD0] to-[#D6CEBE] text-[#57534E] ${className}`.trim()}
      >
        <div className="flex flex-col items-center gap-2 px-4 text-center">
          <Compass className="h-7 w-7 text-[#9A3412]" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#57534E]">
            Safarnama Editorial Frame
          </span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`.trim()}
    />
  );
}
