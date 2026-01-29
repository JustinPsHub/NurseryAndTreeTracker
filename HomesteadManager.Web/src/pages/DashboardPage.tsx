import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { HarvestLog, HarvestSeries, TreeSummary } from '../types/api';
import { StatCard } from '../components/StatCard';
import { BarChart } from '../components/BarChart';
import { PageHeader } from '../components/PageHeader';
import { formatDate, formatNumber } from '../lib/format';
import { Sprout, TrendingUp, TreeDeciduous, Leaf } from 'lucide-react';

export function DashboardPage() {
  const [summary, setSummary] = useState<TreeSummary | null>(null);
  const [series, setSeries] = useState<HarvestSeries | null>(null);
  const [recent, setRecent] = useState<HarvestLog[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [summaryData, seriesData, recentData] = await Promise.all([
          api.getTreeSummary(),
          api.getHarvestSeries('Eggs', 12),
          api.getRecentHarvests(5)
        ]);

        if (mounted) {
          setSummary(summaryData);
          setSeries(seriesData);
          setRecent(recentData);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
        }
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-10">
      <PageHeader
        eyebrow="Homestead Pulse"
        title="Nursery & Harvest Intelligence"
        subtitle="Keep a living record of graft success, inventory movement, and seasonal production. Local-first data, professional-grade insights."
      />

      {error ? (
        <div className="soft-card p-4 text-clay-700">{error}</div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Total Trees"
          value={summary ? formatNumber(summary.totalTrees) : '--'}
          caption="Tracked across nursery and field"
        />
        <StatCard
          title="Graft Success"
          value={summary ? `${summary.graftSuccessRate}%` : '--'}
          caption="Successful grafts / grafted trees"
          accent="text-clay-700"
        />
        <StatCard
          title="Pending Grafts"
          value={summary ? formatNumber(summary.pendingGrafts) : '--'}
          caption="Awaiting evaluation"
          accent="text-forest-800"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="glass-card p-6 animate-fade-up stagger-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-forest-700">Production Trend</p>
              <h2 className="display-font text-2xl text-forest-900 mt-2">Egg Output by Month</h2>
            </div>
            <div className="flex items-center gap-2 text-forest-700">
              <TrendingUp size={18} />
              <span className="text-sm">Last 12 months</span>
            </div>
          </div>
          <div className="mt-6">
            <BarChart
              data={(series?.points ?? []).slice(-6).map((point) => ({
                label: point.month.split(' ')[0],
                value: point.total
              }))}
              unit={series?.unit}
            />
          </div>
        </div>

        <div className="glass-card p-6 animate-fade-up stagger-3">
          <div className="flex items-center gap-2 text-forest-700">
            <Leaf size={18} />
            <h2 className="text-lg font-semibold">Status Breakdown</h2>
          </div>
          <div className="mt-4 space-y-3">
            {(summary?.statusBreakdown ?? []).map((status) => (
              <div key={status.status} className="flex items-center justify-between">
                <span className="text-sm text-forest-700">{status.status}</span>
                <span className="text-lg font-semibold text-forest-900">{status.count}</span>
              </div>
            ))}
            {!summary ? <p className="text-sm text-forest-700">Loading status data...</p> : null}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-card p-6 animate-fade-up stagger-4">
          <div className="flex items-center gap-2 text-forest-700">
            <TreeDeciduous size={18} />
            <h2 className="text-lg font-semibold">Recent Harvests</h2>
          </div>
          <div className="mt-4 space-y-4">
            {recent.map((log) => (
              <div key={log.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-forest-900">{log.itemName}</p>
                  <p className="text-xs text-forest-700">{formatDate(log.harvestDate)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-forest-900">
                    {formatNumber(log.quantity)} {log.unit}
                  </p>
                  {log.notes ? <p className="text-xs text-forest-700">{log.notes}</p> : null}
                </div>
              </div>
            ))}
            {recent.length === 0 ? <p className="text-sm text-forest-700">No harvests logged yet.</p> : null}
          </div>
        </div>

        <div className="soft-card p-6 animate-fade-up stagger-4">
          <div className="flex items-center gap-2 text-forest-700">
            <Sprout size={18} />
            <h2 className="text-lg font-semibold">Next Steps</h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-forest-700">
            <li>Review pending grafts and update outcomes as they set.</li>
            <li>Log weekly egg totals to keep the trendline sharp.</li>
            <li>Tag nursery rows with QR codes in the next phase.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
