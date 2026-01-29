import { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: ReactNode;
  caption?: string;
  accent?: string;
}

export function StatCard({ title, value, caption, accent }: StatCardProps) {
  return (
    <div className="glass-card p-6 flex flex-col gap-2 animate-fade-up">
      <span className="text-xs uppercase tracking-[0.28em] text-forest-700">{title}</span>
      <div className={`text-3xl font-semibold display-font ${accent ?? 'text-forest-900'}`}>
        {value}
      </div>
      {caption ? <span className="text-sm text-forest-700">{caption}</span> : null}
    </div>
  );
}
