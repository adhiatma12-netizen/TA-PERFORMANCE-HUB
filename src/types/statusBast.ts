export type BastStatusType = 'BELUM BAST' | 'DROP' | 'SUDAH BAST';

export type BastMonthKey =
  | 'jan'
  | 'feb'
  | 'mar'
  | 'apr'
  | 'mei'
  | 'jun'
  | 'jul'
  | 'agu'
  | 'sep'
  | 'okt'
  | 'nov';

export interface BastDetailRow {
  id: string;
  rowType: 'status' | 'sa_total' | 'grand_total';
  serviceArea: string;
  statusPo: string;
  jan: number | null;
  feb: number | null;
  mar: number | null;
  apr: number | null;
  mei: number | null;
  jun: number | null;
  jul: number | null;
  agu: number | null;
  sep: number | null;
  okt: number | null;
  nov: number | null;
  grandTotal: number;
  sharePct: number;
}

export interface BastServiceAreaSummary {
  serviceArea: string;
  belumBast: number;
  drop: number;
  sudahBast: number;
  total: number;
  sudahBastPct: number;
  belumBastPct: number;
  sharePct: number;
  rankBastPct: number;
}

export interface BastSheetDataset {
  spreadsheetId: string;
  sheetName: string;
  gid: string;
  range: string;
  editUrl: string;
  snapshotTimestamp: string;
  totalGrand: number;
  totalSudahBast: number;
  totalBelumBast: number;
  totalDrop: number;
  rows: BastDetailRow[];
  grandTotalRow: BastDetailRow;
  saSummaries: BastServiceAreaSummary[];
}
