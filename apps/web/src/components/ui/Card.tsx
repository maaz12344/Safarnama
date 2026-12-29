import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  surface?: 'paper' | 'limestone';
  className?: string;
}

export function Card({ children, surface = 'paper', className = '' }: CardProps) {
  const bg = surface === 'limestone' ? 'bg-[#F3EFE7]' : 'bg-[#FBF9F5]';
  return (
    <div className={`rounded-lg border border-[#E4DDD0] ${bg} p-6 ${className}`.trim()}>
      {children}
    </div>
  );
}
