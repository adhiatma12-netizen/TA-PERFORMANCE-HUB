export type QeMonthKey =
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
  | 'nov'
  | 'des';

export interface QeProgramSummaryItem {
  program: string;
  lop: number;
  nilai: number;
  lopSharePct: number;
  nilaiSharePct: number;
}

export interface QeServiceAreaMonthlyRow {
  id: string;
  serviceArea: string;
  jan: number;
  feb: number;
  mar: number;
  apr: number;
  mei: number;
  jun: number;
  jul: number;
  agu: number;
  sep: number;
  okt: number;
  nov: number;
  des: number;
  jumlah: number;
  rank: number;
  sharePct: number;
}

export interface QeProgramDetailRow {
  id: string;
  rowType: 'program' | 'sa_total' | 'grand_total';
  serviceArea: string;
  program: string;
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
  rank: number | null;
  sharePct: number;
}

export interface QeSheetDataset {
  spreadsheetId: string;
  sheetName: string;
  gid: string;
  editUrl: string;
  snapshotTimestamp: string;
  totalLop: number;
  totalNilai: number;
  programSummary: QeProgramSummaryItem[];
  serviceAreaRows: QeServiceAreaMonthlyRow[];
  serviceAreaTotalRow: QeServiceAreaMonthlyRow;
  programDetailRows: QeProgramDetailRow[];
  programGrandTotalRow: QeProgramDetailRow;
}
