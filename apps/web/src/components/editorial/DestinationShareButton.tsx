'use client';

import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface DestinationShareButtonProps {
  label: string;
  copiedLabel: string;
}

export function DestinationShareButton({ label, copiedLabel }: DestinationShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button type="button" variant="secondary" onClick={() => void handleCopy()}>
      {copied ? <Check className="h-3.5 w-3.5 text-[#9A3412]" /> : <Share2 className="h-3.5 w-3.5" />}
      {copied ? copiedLabel : label}
    </Button>
  );
}
