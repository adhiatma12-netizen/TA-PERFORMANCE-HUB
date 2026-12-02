import { PerfSektorDataset, PerfSektorMonth, PerfSektorRow } from '../types/perfSektor';

export const PERF_SEKTOR_SPREADSHEET_CONFIG = {
  spreadsheetId: '1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE',
  sheetName: 'PERF SEKTOR',
  gid: '1790696866',
  editUrl:
    'https://docs.google.com/spreadsheets/d/1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE/edit#gid=1790696866',
  htmlViewUrl:
    'https://docs.google.com/spreadsheets/d/1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE/htmlview/sheet?headers=true&gid=1790696866',
  ranges: {
    NOVEMBER: 'B2:O20',
    OKTOBER: 'B22:O40',
  } as Record<PerfSektorMonth, string>,
  localImages: {
    NOVEMBER: '/images/perf-sektor/asgar_november.png',
    OKTOBER: '/images/perf-sektor/asgar_oktober.png',
  } as Record<PerfSektorMonth, string>,
  remoteImages: {
    NOVEMBER:
      'https://docs.google.com/sheets-images-rt/ADdU-ayKbTTDO1X5wAm3Mya_wHlEnyGUQGLk8SNt2afvoz8fq1QHtZoEB-7TAr9s7VqvenCezxRGLpYf-M43ofL6-bal-MOLpQkRnBFtHrEj4WW8knahKjoj4oiYB1eP3E_28r3Ej_qUswR4jYGjJw=s2048',
    OKTOBER:
      'https://docs.google.com/sheets-images-rt/ADdU-ayFLTbkbdBn_eA5KsGdorBqI86MsQ9artGNvXTdeFZGzPpjgAk_z0_pR0QTxFJA6YemYlHOPhPjJ1Yc6lx8jpaQIT4VlVqTD0BQMkoWjBS5hyEXD-qbz53Zpe9ZM5-oQQJz7ann9zKMrLs=s2048',
  } as Record<PerfSektorMonth, string>,
};

export const PERF_SEKTOR_MONTH_OPTIONS: {
  value: PerfSektorMonth;
  label: string;
  range: string;
}[] = [
  { value: 'NOVEMBER', label: 'November (B2:O20)', range: 'B2:O20' },
  { value: 'OKTOBER', label: 'Oktober (B22:O40)', range: 'B22:O40' },
];

export const SEKTOR_TO_SERVICE_AREA: Record<string, string> = {
  'MADIUN 1': 'MADIUN',
  'MADIUN 2': 'MADIUN',
  'MADIUN 3': 'MADIUN',
  PACITAN: 'PONOROGO',
  'PONOROGO 1': 'PONOROGO',
  'PONOROGO 2': 'PONOROGO',
  MAGETAN: 'MAGETAN',
  NGAWI: 'MAGETAN',
  KEDIRI: 'KEDIRI',
  MOJOROTO: 'KEDIRI',
  NGADILUWIH: 'KEDIRI',
  GURAH: 'PARE',
  PARE: 'PARE',
  NGANJUK: 'NGANJUK',
  WARUJAYENG: 'NGANJUK',
  TRENGGALEK: 'TRENGGALEK',
};

export const PERF_SEKTOR_SERVICE_AREAS: string[] = [
  'KEDIRI',
  'MADIUN',
  'MAGETAN',
  'NGANJUK',
  'PARE',
  'PONOROGO',
  'TRENGGALEK',
];

type CompactPerfTuple = [
  sektor: string,
  totalTiket: number,
  gaulPrevMonth: number,
  gaulCurrMonth: number,
  totalGaul: number,
  noGaul: number,
  perfAsgar30Hari: number,
  target100: number,
  target101: number,
  targetGaulTeknis: number,
  sisaToleransiGaul: number,
  targetMaxGaulPerHari: number,
  perfAsgarOnlyMonth: number,
  improveTiket: number | null,
  perfAsgar30HariAfterImprove: number,
  perfAsgarMonthAfterImprove: number,
];

function buildRows(prefix: string, tuples: CompactPerfTuple[]): {
  sektorRows: PerfSektorRow[];
  branchRow: PerfSektorRow;
} {
  const allRows: PerfSektorRow[] = tuples.map((t, idx) => {
    const [
      sektor,
      totalTiket,
      gaulPrevMonth,
      gaulCurrMonth,
      totalGaul,
      noGaul,
      perfAsgar30Hari,
      target100,
      target101,
      targetGaulTeknis,
      sisaToleransiGaul,
      targetMaxGaulPerHari,
      perfAsgarOnlyMonth,
      improveTiket,
      perfAsgar30HariAfterImprove,
      perfAsgarMonthAfterImprove,
    ] = t;

    const isBranch = sektor.toUpperCase() === 'BRANCH';
    return {
      id: `${prefix}-${idx + 1}`,
      rowIndex: idx + 1,
      rowType: isBranch ? 'branch' : 'sektor',
      serviceArea: isBranch ? 'BRANCH' : SEKTOR_TO_SERVICE_AREA[sektor] || 'LAINNYA',
      sektor,
      totalTiket,
      gaulPrevMonth,
      gaulCurrMonth,
      totalGaul,
      noGaul,
      perfAsgar30Hari,
      target100,
      target101,
      targetGaulTeknis,
      sisaToleransiGaul,
      targetMaxGaulPerHari,
      perfAsgarOnlyMonth,
      improveTiket,
      perfAsgar30HariAfterImprove,
      perfAsgarMonthAfterImprove,
    };
  });

  const branchRow = allRows.find((r) => r.rowType === 'branch') || allRows[allRows.length - 1];
  const sektorRows = allRows.filter((r) => r.rowType === 'sektor');
  return { sektorRows, branchRow };
}

// ASGAR NOVEMBER — Range B2:O20
const NOVEMBER_TUPLES: CompactPerfTuple[] = [
  ['MADIUN 1', 308, 0, 26, 26, 282, 91.56, 91.71, 92.63, 23, -3, 1, 91.56, null, 91.56, 91.56],
  ['MADIUN 2', 93, 0, 12, 12, 81, 87.10, 91.71, 92.63, 7, -5, 2, 87.10, null, 87.10, 87.10],
  ['MADIUN 3', 248, 0, 20, 20, 228, 91.94, 91.71, 92.63, 18, -2, 1, 91.94, null, 91.94, 91.94],
  ['PACITAN', 210, 0, 26, 26, 184, 87.62, 91.71, 92.63, 15, -11, 4, 87.62, null, 87.62, 87.62],
  ['PONOROGO 1', 294, 0, 83, 83, 211, 71.77, 91.71, 92.63, 22, -61, 23, 71.77, null, 71.77, 71.77],
  ['PONOROGO 2', 86, 0, 8, 8, 78, 90.70, 91.71, 92.63, 6, -2, 1, 90.70, null, 90.70, 90.70],
  ['MAGETAN', 157, 0, 12, 12, 145, 92.36, 91.71, 92.63, 12, 0, 0, 92.36, null, 92.36, 92.36],
  ['NGAWI', 389, 0, 95, 95, 294, 75.58, 91.71, 92.63, 29, -66, 25, 75.58, null, 75.58, 75.58],
  ['KEDIRI', 331, 0, 24, 24, 307, 92.75, 91.71, 92.63, 24, 0, 0, 92.75, null, 92.75, 92.75],
  ['MOJOROTO', 237, 0, 12, 12, 225, 94.94, 91.71, 92.63, 17, 5, -2, 94.94, null, 94.94, 94.94],
  ['NGADILUWIH', 121, 0, 4, 4, 117, 96.69, 91.71, 92.63, 9, 5, -2, 96.69, null, 96.69, 96.69],
  ['GURAH', 65, 0, 1, 1, 64, 98.46, 91.71, 92.63, 5, 4, -1, 98.46, null, 98.46, 98.46],
  ['PARE', 200, 0, 10, 10, 190, 95.00, 91.71, 92.63, 15, 5, -2, 95.00, null, 95.00, 95.00],
  ['NGANJUK', 238, 0, 9, 9, 229, 96.22, 91.71, 92.63, 18, 9, -3, 96.22, null, 96.22, 96.22],
  ['WARUJAYENG', 196, 0, 6, 6, 190, 96.94, 91.71, 92.63, 14, 8, -3, 96.94, null, 96.94, 96.94],
  ['TRENGGALEK', 44, 0, 1, 1, 43, 97.73, 91.71, 92.63, 3, 2, -1, 97.73, null, 97.73, 97.73],
  ['BRANCH', 3217, 0, 349, 349, 2868, 89.15, 91.71, 92.63, 237, -112, 42, 89.15, 0, 89.15, 89.15],
];

// ASGAR OKTOBER — Range B22:O40
const OKTOBER_TUPLES: CompactPerfTuple[] = [
  ['MADIUN 1', 261, 0, 19, 19, 242, 92.72, 91.71, 92.63, 19, 0, 0, 92.72, null, 92.72, 92.72],
  ['MADIUN 2', 101, 0, 6, 6, 95, 94.06, 91.71, 92.63, 7, 1, 0, 94.06, null, 94.06, 94.06],
  ['MADIUN 3', 223, 0, 29, 29, 194, 87.00, 91.71, 92.63, 16, -13, 0, 87.00, null, 87.00, 87.00],
  ['PACITAN', 206, 0, 29, 29, 177, 85.92, 91.71, 92.63, 15, -14, 0, 85.92, null, 85.92, 85.92],
  ['PONOROGO 1', 255, 0, 39, 39, 216, 84.71, 91.71, 92.63, 19, -20, 1, 84.71, null, 84.71, 84.71],
  ['PONOROGO 2', 81, 0, 8, 8, 73, 90.12, 91.71, 92.63, 6, -2, 0, 90.12, null, 90.12, 90.12],
  ['MAGETAN', 120, 0, 5, 5, 115, 95.83, 91.71, 92.63, 9, 4, 0, 95.83, null, 95.83, 95.83],
  ['NGAWI', 262, 0, 37, 37, 225, 85.88, 91.71, 92.63, 19, -18, 1, 85.88, null, 85.88, 85.88],
  ['KEDIRI', 277, 0, 20, 20, 257, 92.78, 91.71, 92.63, 20, 0, 0, 92.78, null, 92.78, 92.78],
  ['MOJOROTO', 169, 0, 7, 7, 162, 95.86, 91.71, 92.63, 12, 5, 0, 95.86, null, 95.86, 95.86],
  ['NGADILUWIH', 112, 0, 5, 5, 107, 95.54, 91.71, 92.63, 8, 3, 0, 95.54, null, 95.54, 95.54],
  ['GURAH', 79, 0, 6, 6, 73, 92.41, 91.71, 92.63, 6, 0, 0, 92.41, null, 92.41, 92.41],
  ['PARE', 166, 0, 7, 7, 159, 95.78, 91.71, 92.63, 12, 5, 0, 95.78, null, 95.78, 95.78],
  ['NGANJUK', 234, 0, 17, 17, 217, 92.74, 91.71, 92.63, 17, 0, 0, 92.74, null, 92.74, 92.74],
  ['WARUJAYENG', 201, 0, 4, 4, 197, 98.01, 91.71, 92.63, 15, 11, 0, 98.01, null, 98.01, 98.01],
  ['TRENGGALEK', 27, 0, 1, 1, 26, 96.30, 91.71, 92.63, 2, 1, 0, 96.30, null, 96.30, 96.30],
  ['BRANCH', 2774, 0, 239, 239, 2535, 91.38, 91.71, 92.63, 204, -35, 1, 91.38, 0, 91.38, 91.38],
];

const novBuilt = buildRows('asgar-nov', NOVEMBER_TUPLES);
const oktBuilt = buildRows('asgar-okt', OKTOBER_TUPLES);

export const PERF_SEKTOR_DATASETS: Record<PerfSektorMonth, PerfSektorDataset> = {
  NOVEMBER: {
    month: 'NOVEMBER',
    monthLabel: 'November',
    sheetSectionTitle: 'ASGAR NOVEMBER',
    prevMonthColLabel: 'OKTOBER',
    currMonthColLabel: 'NOVEMBER',
    perfOnlyColLabel: 'PERF ASGAR ONLY NOVEMBER',
    perfAfterMonthColLabel: 'PERF ASGAR NOV AFTER IMPROVE TIKET',
    range: PERF_SEKTOR_SPREADSHEET_CONFIG.ranges.NOVEMBER,
    title: 'ASSURANCE GUARANTEE',
    sourceNote: 'source: nonatero wsa',
    spreadsheetId: PERF_SEKTOR_SPREADSHEET_CONFIG.spreadsheetId,
    sheetName: PERF_SEKTOR_SPREADSHEET_CONFIG.sheetName,
    gid: PERF_SEKTOR_SPREADSHEET_CONFIG.gid,
    imageUrl: PERF_SEKTOR_SPREADSHEET_CONFIG.localImages.NOVEMBER,
    remoteImageUrl: PERF_SEKTOR_SPREADSHEET_CONFIG.remoteImages.NOVEMBER,
    sheetDirectUrl: PERF_SEKTOR_SPREADSHEET_CONFIG.editUrl,
    sektorRows: novBuilt.sektorRows,
    branchRow: novBuilt.branchRow,
  },
  OKTOBER: {
    month: 'OKTOBER',
    monthLabel: 'Oktober',
    sheetSectionTitle: 'ASGAR OKTOBER',
    prevMonthColLabel: 'SEPTEMBER',
    currMonthColLabel: 'OKTOBER',
    perfOnlyColLabel: 'PERF ASGAR ONLY OKTOBER',
    perfAfterMonthColLabel: 'PERF ASGAR OKT AFTER IMPROVE TIKET',
    range: PERF_SEKTOR_SPREADSHEET_CONFIG.ranges.OKTOBER,
    title: 'ASSURANCE GUARANTEE',
    sourceNote: 'source: nonatero wsa',
    footerNote: 'Note: Ada selisih pada jumlah gaul dan total tiket wsa: 0',
    spreadsheetId: PERF_SEKTOR_SPREADSHEET_CONFIG.spreadsheetId,
    sheetName: PERF_SEKTOR_SPREADSHEET_CONFIG.sheetName,
    gid: PERF_SEKTOR_SPREADSHEET_CONFIG.gid,
    imageUrl: PERF_SEKTOR_SPREADSHEET_CONFIG.localImages.OKTOBER,
    remoteImageUrl: PERF_SEKTOR_SPREADSHEET_CONFIG.remoteImages.OKTOBER,
    sheetDirectUrl: PERF_SEKTOR_SPREADSHEET_CONFIG.editUrl,
    sektorRows: oktBuilt.sektorRows,
    branchRow: oktBuilt.branchRow,
  },
};
