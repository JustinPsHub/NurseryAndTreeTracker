import type { TreeStatus, GraftStatus } from '../types/api';

const statusStyles: Record<TreeStatus, string> = {
  Nursery: 'bg-sun-400/60 text-forest-900',
  Field: 'bg-forest-600/20 text-forest-900',
  Sold: 'bg-clay-500/20 text-clay-700',
  Dead: 'bg-ink/10 text-ink'
};

const graftStyles: Record<GraftStatus, string> = {
  None: 'bg-ink/10 text-ink',
  Pending: 'bg-sun-400/50 text-forest-900',
  Successful: 'bg-forest-700/20 text-forest-900',
  Failed: 'bg-clay-500/25 text-clay-700'
};

export function StatusBadge({ status }: { status: TreeStatus }) {
  return <span className={`badge ${statusStyles[status]}`}>{status}</span>;
}

export function GraftBadge({ status }: { status: GraftStatus }) {
  return <span className={`badge ${graftStyles[status]}`}>{status}</span>;
}
