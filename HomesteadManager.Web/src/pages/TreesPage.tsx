import { useEffect, useMemo, useState } from 'react';
import { api, type TreeUpsert } from '../lib/api';
import type { GraftStatus, Tree, TreeStatus, TreeSummary } from '../types/api';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { GraftBadge, StatusBadge } from '../components/StatusBadge';
import { formatDate } from '../lib/format';
import { downloadCsv } from '../lib/csv';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const treeStatusOptions: TreeStatus[] = ['Nursery', 'Field', 'Sold', 'Dead'];
const graftStatusOptions: GraftStatus[] = ['None', 'Pending', 'Successful', 'Failed'];

const emptyForm: TreeUpsert = {
  species: '',
  variety: '',
  rootstock: '',
  scion: '',
  location: '',
  datePlanted: new Date().toISOString(),
  isGrafted: true,
  graftStatus: 'Pending',
  status: 'Nursery'
};

export function TreesPage() {
  const [trees, setTrees] = useState<Tree[]>([]);
  const [summary, setSummary] = useState<TreeSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tree | null>(null);
  const [form, setForm] = useState<TreeUpsert>(emptyForm);

  const loadData = async () => {
    try {
      const [treeData, summaryData] = await Promise.all([
        api.getTrees(),
        api.getTreeSummary()
      ]);
      setTrees(treeData);
      setSummary(summaryData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load trees.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (tree: Tree) => {
    setEditing(tree);
    setForm({
      species: tree.species,
      variety: tree.variety,
      rootstock: tree.rootstock ?? '',
      scion: tree.scion ?? '',
      location: tree.location ?? '',
      datePlanted: tree.datePlanted,
      isGrafted: tree.isGrafted,
      graftStatus: tree.graftStatus,
      status: tree.status
    });
    setOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const payload: TreeUpsert = {
      ...form,
      rootstock: form.rootstock?.trim() || null,
      scion: form.scion?.trim() || null,
      location: form.location?.trim() || null,
      datePlanted: new Date(form.datePlanted).toISOString(),
      graftStatus: form.isGrafted ? form.graftStatus : 'None'
    };

    try {
      if (editing) {
        await api.updateTree(editing.id, payload);
      } else {
        await api.createTree(payload);
      }
      setOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save tree.');
    }
  };

  const handleDelete = async (tree: Tree) => {
    if (!window.confirm(`Delete ${tree.variety} ${tree.species}?`)) {
      return;
    }

    try {
      await api.deleteTree(tree.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete tree.');
    }
  };

  const statusCards = useMemo(() => summary?.statusBreakdown ?? [], [summary]);
  const dateStamp = new Date().toISOString().slice(0, 10);

  const handleExport = () => {
    const rows = trees.map((tree) => ({
      Id: tree.id,
      Species: tree.species,
      Variety: tree.variety,
      Rootstock: tree.rootstock ?? '',
      Scion: tree.scion ?? '',
      Location: tree.location ?? '',
      DatePlanted: tree.datePlanted.slice(0, 10),
      IsGrafted: tree.isGrafted,
      GraftStatus: tree.graftStatus,
      Status: tree.status
    }));

    downloadCsv(rows, `trees-${dateStamp}.csv`);
  };

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Nursery Tracker"
        title="Tree Inventory"
        subtitle="Track graft lineage, planting dates, and orchard status in one living inventory."
        actions={
          <>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-full border border-forest-900/20 px-4 py-2 text-sm text-forest-900 transition hover:bg-forest-700/10"
              disabled={trees.length === 0}
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-4 py-2 text-sm text-cream shadow-soft transition hover:bg-forest-800"
            >
              <Plus size={16} />
              Add Tree
            </button>
          </>
        }
      />

      {error ? <div className="soft-card p-4 text-clay-700">{error}</div> : null}

      <div className="grid gap-4 md:grid-cols-3">
        {statusCards.map((status) => (
          <div key={status.status} className="soft-card p-4">
            <p className="text-xs uppercase tracking-[0.28em] text-forest-700">{status.status}</p>
            <p className="display-font text-2xl text-forest-900 mt-2">{status.count}</p>
          </div>
        ))}
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-forest-900">Inventory Grid</h2>
          <span className="text-sm text-forest-700">{trees.length} trees tracked</span>
        </div>
        <div className="mt-4 overflow-x-auto table-scroll">
          <table className="min-w-full text-sm">
            <thead className="text-left text-forest-700">
              <tr>
                <th className="py-3 pr-4">Tree</th>
                <th className="py-3 pr-4">Rootstock / Scion</th>
                <th className="py-3 pr-4">Location</th>
                <th className="py-3 pr-4">Planted</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Graft</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-forest-900">
              {trees.map((tree) => (
                <tr key={tree.id} className="border-t border-ink/10">
                  <td className="py-4 pr-4">
                    <p className="font-semibold">{tree.variety}</p>
                    <p className="text-xs text-forest-700">{tree.species}</p>
                  </td>
                  <td className="py-4 pr-4">
                    <p className="text-sm">{tree.rootstock || '--'}</p>
                    <p className="text-xs text-forest-700">{tree.scion || '--'}</p>
                  </td>
                  <td className="py-4 pr-4">{tree.location || '--'}</td>
                  <td className="py-4 pr-4">{formatDate(tree.datePlanted)}</td>
                  <td className="py-4 pr-4">
                    <StatusBadge status={tree.status} />
                  </td>
                  <td className="py-4 pr-4">
                    <GraftBadge status={tree.graftStatus} />
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(tree)}
                        className="rounded-full p-2 text-forest-700 transition hover:bg-forest-700/10"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tree)}
                        className="rounded-full p-2 text-clay-600 transition hover:bg-clay-600/10"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {trees.length === 0 ? (
            <p className="mt-4 text-sm text-forest-700">No trees yet. Add your first graft to get started.</p>
          ) : null}
        </div>
      </div>

      <Modal open={open} title={editing ? 'Edit Tree' : 'Add Tree'} onClose={() => setOpen(false)}>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-forest-700">
              Species
              <input
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={form.species}
                onChange={(event) => setForm({ ...form, species: event.target.value })}
                required
              />
            </label>
            <label className="text-sm text-forest-700">
              Variety
              <input
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={form.variety}
                onChange={(event) => setForm({ ...form, variety: event.target.value })}
                required
              />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-forest-700">
              Rootstock
              <input
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={form.rootstock ?? ''}
                onChange={(event) => setForm({ ...form, rootstock: event.target.value })}
              />
            </label>
            <label className="text-sm text-forest-700">
              Scion
              <input
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={form.scion ?? ''}
                onChange={(event) => setForm({ ...form, scion: event.target.value })}
              />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-forest-700">
              Location
              <input
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={form.location ?? ''}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
              />
            </label>
            <label className="text-sm text-forest-700">
              Date Planted
              <input
                type="date"
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={new Date(form.datePlanted).toISOString().slice(0, 10)}
                onChange={(event) =>
                  setForm({
                    ...form,
                    datePlanted: new Date(event.target.value).toISOString()
                  })
                }
              />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="text-sm text-forest-700">
              Status
              <select
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={form.status}
                onChange={(event) => setForm({ ...form, status: event.target.value as TreeStatus })}
              >
                {treeStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm text-forest-700">
              Is Grafted
              <select
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={form.isGrafted ? 'yes' : 'no'}
                onChange={(event) =>
                  setForm({
                    ...form,
                    isGrafted: event.target.value === 'yes',
                    graftStatus: event.target.value === 'yes' ? form.graftStatus : 'None'
                  })
                }
              >
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </label>
            <label className="text-sm text-forest-700">
              Graft Status
              <select
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={form.graftStatus}
                onChange={(event) =>
                  setForm({ ...form, graftStatus: event.target.value as GraftStatus })
                }
                disabled={!form.isGrafted}
              >
                {graftStatusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full border border-ink/10 px-4 py-2 text-sm text-forest-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-forest-900 px-4 py-2 text-sm text-cream shadow-soft"
            >
              {editing ? 'Save Changes' : 'Add Tree'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
