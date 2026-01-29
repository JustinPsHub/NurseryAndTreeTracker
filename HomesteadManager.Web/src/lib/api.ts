import type {
  GraftStatus,
  HarvestLog,
  HarvestSeries,
  Tree,
  TreeStatus,
  TreeSummary
} from '../types/api';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

const buildUrl = (path: string) => `${API_BASE}${path}`;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(buildUrl(path), {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {})
    },
    ...options
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with ${response.status}`);
  }

  if (response.status === 204) {
    return null as T;
  }

  return (await response.json()) as T;
}

export interface TreeUpsert {
  species: string;
  variety: string;
  rootstock?: string | null;
  scion?: string | null;
  location?: string | null;
  datePlanted: string;
  isGrafted: boolean;
  graftStatus: GraftStatus;
  status: TreeStatus;
}

export interface HarvestUpsert {
  harvestDate: string;
  itemName: string;
  quantity: number;
  unit: string;
  notes?: string | null;
}

export const api = {
  getTrees: () => request<Tree[]>('/api/trees'),
  getTreeSummary: () => request<TreeSummary>('/api/trees/summary'),
  createTree: (payload: TreeUpsert) => request<Tree>('/api/trees', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  updateTree: (id: number, payload: TreeUpsert) => request<Tree>(`/api/trees/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  }),
  deleteTree: (id: number) => request<void>(`/api/trees/${id}`, {
    method: 'DELETE'
  }),
  getHarvests: () => request<HarvestLog[]>('/api/harvests'),
  getRecentHarvests: (take = 5) => request<HarvestLog[]>(`/api/harvests/recent?take=${take}`),
  getHarvestSeries: (item: string, months = 12) =>
    request<HarvestSeries>(`/api/harvests/series?item=${encodeURIComponent(item)}&months=${months}`),
  createHarvest: (payload: HarvestUpsert) => request<HarvestLog>('/api/harvests', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  updateHarvest: (id: number, payload: HarvestUpsert) => request<HarvestLog>(`/api/harvests/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  }),
  deleteHarvest: (id: number) => request<void>(`/api/harvests/${id}`, {
    method: 'DELETE'
  })
};
