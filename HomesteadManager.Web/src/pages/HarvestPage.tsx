import { useEffect, useRef, useState } from 'react';
import { api, type HarvestUpsert } from '../lib/api';
import type { HarvestLog } from '../types/api';
import { PageHeader } from '../components/PageHeader';
import { Modal } from '../components/Modal';
import { formatDate, formatNumber } from '../lib/format';
import { downloadCsv } from '../lib/csv';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const itemOptions = ['Eggs', 'Black Walnuts', 'Mixed Produce', 'Berries', 'Herbs'];
const unitOptions = ['Count', 'Lbs', 'Bushels', 'Bunches'];

const defaultForm: HarvestUpsert = {
  harvestDate: new Date().toISOString(),
  itemName: 'Eggs',
  quantity: 12,
  unit: 'Count',
  notes: ''
};

export function HarvestPage() {
  const [logs, setLogs] = useState<HarvestLog[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState<HarvestUpsert>(defaultForm);
  const [editing, setEditing] = useState<HarvestLog | null>(null);
  const [editForm, setEditForm] = useState<HarvestUpsert>(defaultForm);
  const quickEntryRef = useRef<HTMLDivElement | null>(null);

  const loadData = async () => {
    try {
      const data = await api.getHarvests();
      setLogs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load harvest logs.');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const payload: HarvestUpsert = {
      ...createForm,
      itemName: createForm.itemName.trim(),
      unit: createForm.unit.trim(),
      harvestDate: new Date(createForm.harvestDate).toISOString(),
      notes: createForm.notes?.trim() || null
    };

    try {
      await api.createHarvest(payload);
      setCreateForm(defaultForm);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save harvest log.');
    }
  };

  const handleEditSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) {
      return;
    }

    const payload: HarvestUpsert = {
      ...editForm,
      itemName: editForm.itemName.trim(),
      unit: editForm.unit.trim(),
      harvestDate: new Date(editForm.harvestDate).toISOString(),
      notes: editForm.notes?.trim() || null
    };

    try {
      await api.updateHarvest(editing.id, payload);
      setEditing(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save harvest log.');
    }
  };

  const openEdit = (log: HarvestLog) => {
    setEditing(log);
    setEditForm({
      harvestDate: log.harvestDate,
      itemName: log.itemName,
      quantity: log.quantity,
      unit: log.unit,
      notes: log.notes ?? ''
    });
  };

  const handleDelete = async (log: HarvestLog) => {
    if (!window.confirm(`Delete ${log.itemName} entry from ${formatDate(log.harvestDate)}?`)) {
      return;
    }

    try {
      await api.deleteHarvest(log.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete harvest log.');
    }
  };

  const scrollToQuickEntry = () => {
    quickEntryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const dateStamp = new Date().toISOString().slice(0, 10);

  const handleExport = () => {
    const rows = logs.map((log) => ({
      Id: log.id,
      ItemName: log.itemName,
      HarvestDate: log.harvestDate.slice(0, 10),
      Quantity: log.quantity,
      Unit: log.unit,
      Notes: log.notes ?? ''
    }));

    downloadCsv(rows, `harvests-${dateStamp}.csv`);
  };

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Harvest Journal"
        title="Yield Logs"
        subtitle="Track daily harvests and spot seasonal patterns at a glance."
        actions={
          <>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-full border border-forest-900/20 px-4 py-2 text-sm text-forest-900 transition hover:bg-forest-700/10"
              disabled={logs.length === 0}
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={scrollToQuickEntry}
              className="inline-flex items-center gap-2 rounded-full bg-forest-900 px-4 py-2 text-sm text-cream shadow-soft transition hover:bg-forest-800"
            >
              <Plus size={16} />
              Add Harvest
            </button>
          </>
        }
      />

      {error ? <div className="soft-card p-4 text-clay-700">{error}</div> : null}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div ref={quickEntryRef} className="glass-card p-6">
          <h2 className="text-lg font-semibold text-forest-900">Quick Entry</h2>
          <form className="mt-4 grid gap-4" onSubmit={handleCreateSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm text-forest-700">
                Item
                <input
                  list="item-options"
                  className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                  value={createForm.itemName}
                  onChange={(event) => setCreateForm({ ...createForm, itemName: event.target.value })}
                  required
                />
              </label>
              <label className="text-sm text-forest-700">
                Quantity
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                  value={createForm.quantity}
                  onChange={(event) =>
                    setCreateForm({ ...createForm, quantity: Number(event.target.value) })
                  }
                  required
                />
              </label>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm text-forest-700">
                Unit
                <input
                  list="unit-options"
                  className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                  value={createForm.unit}
                  onChange={(event) => setCreateForm({ ...createForm, unit: event.target.value })}
                  required
                />
              </label>
              <label className="text-sm text-forest-700">
                Harvest Date
                <input
                  type="date"
                  className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                  value={new Date(createForm.harvestDate).toISOString().slice(0, 10)}
                  onChange={(event) =>
                    setCreateForm({
                      ...createForm,
                      harvestDate: new Date(event.target.value).toISOString()
                    })
                  }
                  required
                />
              </label>
            </div>
            <label className="text-sm text-forest-700">
              Notes
              <textarea
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                rows={3}
                value={createForm.notes ?? ''}
                onChange={(event) => setCreateForm({ ...createForm, notes: event.target.value })}
              />
            </label>
            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-full bg-forest-900 px-4 py-2 text-sm text-cream shadow-soft"
              >
                Log Harvest
              </button>
            </div>
          </form>
        </div>

        <div className="soft-card p-6">
          <h2 className="text-lg font-semibold text-forest-900">Harvest Insights</h2>
          <ul className="mt-4 space-y-3 text-sm text-forest-700">
            <li>Capture notes about weather, soil moisture, or pest pressure.</li>
            <li>Use consistent units to build year-over-year trendlines.</li>
            <li>Pair with graft outcomes to correlate variety performance.</li>
          </ul>
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-forest-900">Harvest Log</h2>
          <span className="text-sm text-forest-700">{logs.length} entries</span>
        </div>
        <div className="mt-4 overflow-x-auto table-scroll">
          <table className="min-w-full text-sm">
            <thead className="text-left text-forest-700">
              <tr>
                <th className="py-3 pr-4">Item</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Quantity</th>
                <th className="py-3 pr-4">Notes</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-forest-900">
              {logs.map((log) => (
                <tr key={log.id} className="border-t border-ink/10">
                  <td className="py-4 pr-4">
                    <p className="font-semibold">{log.itemName}</p>
                    <p className="text-xs text-forest-700">{log.unit}</p>
                  </td>
                  <td className="py-4 pr-4">{formatDate(log.harvestDate)}</td>
                  <td className="py-4 pr-4">
                    {formatNumber(log.quantity)} {log.unit}
                  </td>
                  <td className="py-4 pr-4 text-forest-700">{log.notes || '--'}</td>
                  <td className="py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(log)}
                        className="rounded-full p-2 text-forest-700 transition hover:bg-forest-700/10"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(log)}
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
          {logs.length === 0 ? (
            <p className="mt-4 text-sm text-forest-700">No harvests yet. Log your first harvest above.</p>
          ) : null}
        </div>
      </div>

      <Modal
        open={editing !== null}
        title="Edit Harvest Entry"
        onClose={() => setEditing(null)}
      >
        <form className="grid gap-4" onSubmit={handleEditSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-forest-700">
              Item
              <input
                list="item-options"
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={editForm.itemName}
                onChange={(event) => setEditForm({ ...editForm, itemName: event.target.value })}
                required
              />
            </label>
            <label className="text-sm text-forest-700">
              Quantity
              <input
                type="number"
                step="0.1"
                min="0"
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={editForm.quantity}
                onChange={(event) =>
                  setEditForm({ ...editForm, quantity: Number(event.target.value) })
                }
                required
              />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-forest-700">
              Unit
              <input
                list="unit-options"
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={editForm.unit}
                onChange={(event) => setEditForm({ ...editForm, unit: event.target.value })}
                required
              />
            </label>
            <label className="text-sm text-forest-700">
              Harvest Date
              <input
                type="date"
                className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
                value={new Date(editForm.harvestDate).toISOString().slice(0, 10)}
                onChange={(event) =>
                  setEditForm({
                    ...editForm,
                    harvestDate: new Date(event.target.value).toISOString()
                  })
                }
                required
              />
            </label>
          </div>
          <label className="text-sm text-forest-700">
            Notes
            <textarea
              className="mt-2 w-full rounded-xl border border-ink/10 bg-white/80 px-3 py-2"
              rows={3}
              value={editForm.notes ?? ''}
              onChange={(event) => setEditForm({ ...editForm, notes: event.target.value })}
            />
          </label>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-ink/10 px-4 py-2 text-sm text-forest-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-forest-900 px-4 py-2 text-sm text-cream shadow-soft"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      <datalist id="item-options">
        {itemOptions.map((item) => (
          <option key={item} value={item} />
        ))}
      </datalist>
      <datalist id="unit-options">
        {unitOptions.map((unit) => (
          <option key={unit} value={unit} />
        ))}
      </datalist>
    </div>
  );
}
