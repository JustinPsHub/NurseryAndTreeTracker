import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import type { Tree, TreeStatus } from '../types/api';
import { PageHeader } from '../components/PageHeader';
import { QRCodeImage } from '../components/QRCode';
import { formatDate } from '../lib/format';
import { Printer } from 'lucide-react';

const statusOptions: Array<'All' | TreeStatus> = ['All', 'Nursery', 'Field', 'Sold', 'Dead'];

export function TagsPage() {
  const [trees, setTrees] = useState<Tree[]>([]);
  const [filter, setFilter] = useState<'All' | TreeStatus>('All');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getTrees();
        setTrees(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load trees.');
      }
    };

    load();
  }, []);

  const baseUrl = useMemo(() => {
    const configured = import.meta.env.VITE_QR_BASE_URL as string | undefined;
    if (configured && configured.length > 0) {
      return configured;
    }

    return `${window.location.origin}/trees`;
  }, []);

  const filteredTrees = useMemo(() => {
    if (filter === 'All') {
      return trees;
    }

    return trees.filter((tree) => tree.status === filter);
  }, [trees, filter]);

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Printable Labels"
        title="Tree Tags"
        subtitle="Generate QR labels for nursery tags, stake cards, or inventory binders."
        actions={
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-4 py-2 text-sm text-cream shadow-soft transition hover:bg-forest-800"
          >
            <Printer size={16} />
            Print Tags
          </button>
        }
      />

      {error ? <div className="soft-card p-4 text-clay-700">{error}</div> : null}

      <div className="glass-card p-6 print-hidden">
        <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <label className="text-sm text-forest-700">
            Filter by Status
            <select
              className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
              value={filter}
              onChange={(event) => setFilter(event.target.value as 'All' | TreeStatus)}
            >
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <div className="text-sm text-forest-700">
            {filteredTrees.length} tags ready
          </div>
        </div>
      </div>

      <div className="print-only text-center">
        <h2 className="display-font text-2xl text-forest-900">HomesteadManager Tree Tags</h2>
        <p className="text-sm text-forest-700">Printed on {new Date().toLocaleDateString()}</p>
      </div>

      <div className="tag-grid">
        {filteredTrees.map((tree) => (
          <div key={tree.id} className="tag-card">
            <div>
              <h3 className="display-font text-lg text-forest-900">{tree.variety}</h3>
              <p className="text-sm text-forest-700">{tree.species}</p>
              <p className="text-xs text-forest-700">Rootstock: {tree.rootstock || 'Own root'}</p>
              <p className="text-xs text-forest-700">Planted: {formatDate(tree.datePlanted)}</p>
              <p className="text-xs text-forest-700">Status: {tree.status}</p>
              <p className="text-xs text-forest-700">ID: {tree.id}</p>
            </div>
            <QRCodeImage value={`${baseUrl}?treeId=${tree.id}`} />
          </div>
        ))}
        {filteredTrees.length === 0 ? (
          <div className="soft-card p-6 text-forest-700">No trees match this filter yet.</div>
        ) : null}
      </div>
    </div>
  );
}
