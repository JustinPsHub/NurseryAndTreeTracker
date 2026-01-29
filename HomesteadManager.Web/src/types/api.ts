export type TreeStatus = 'Nursery' | 'Field' | 'Sold' | 'Dead';
export type GraftStatus = 'None' | 'Pending' | 'Successful' | 'Failed';

export interface Tree {
  id: number;
  species: string;
  variety: string;
  rootstock?: string | null;
  scion?: string | null;
  location?: string | null;
  datePlanted: string;
  isGrafted: boolean;
  graftStatus: GraftStatus;
  status: TreeStatus;
  createdAt: string;
}

export interface HarvestLog {
  id: number;
  harvestDate: string;
  itemName: string;
  quantity: number;
  unit: string;
  notes?: string | null;
  createdAt: string;
}

export interface TreeSummary {
  totalTrees: number;
  graftedTrees: number;
  pendingGrafts: number;
  graftSuccessRate: number;
  statusBreakdown: { status: string; count: number }[];
}

export interface HarvestSeriesPoint {
  month: string;
  total: number;
}

export interface HarvestSeries {
  item: string;
  unit: string;
  points: HarvestSeriesPoint[];
}
