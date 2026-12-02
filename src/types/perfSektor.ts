export type PerfSektorMonth = 'NOVEMBER' | 'OKTOBER';

export interface PerfSektorRow {
  id: string;
  rowIndex: number;
  rowType: 'sektor' | 'branch' | 'sa_subtotal';
  serviceArea: string;
  sektor: string;
  totalTiket: number;
  gaulPrevMonth: number;
  gaulCurrMonth: number;
  totalGaul: number;
  noGaul: number;
  perfAsgar30Hari: number;
  target100: number;
  target101: number;
  targetGaulTeknis: number;
  sisaToleransiGaul: number;
  targetMaxGaulPerHari: number;
  perfAsgarOnlyMonth: number;
  improveTiket: number | null;
  perfAsgar30HariAfterImprove: number;
  perfAsgarMonthAfterImprove: number;
}

export interface PerfSektorDataset {
  month: PerfSektorMonth;
  monthLabel: string;
  sheetSectionTitle: string;
  prevMonthColLabel: string;
  currMonthColLabel: string;
  perfOnlyColLabel: string;
  perfAfterMonthColLabel: string;
  range: string;
  title: string;
  sourceNote: string;
  footerNote?: string;
  spreadsheetId: string;
  sheetName: string;
  gid: string;
  imageUrl: string;
  remoteImageUrl: string;
  sheetDirectUrl: string;
  sektorRows: PerfSektorRow[];
  branchRow: PerfSektorRow;
}
