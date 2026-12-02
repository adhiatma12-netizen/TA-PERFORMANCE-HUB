import {
  BastDetailRow,
  BastServiceAreaSummary,
  BastSheetDataset,
} from '../types/statusBast';

export const BAST_SPREADSHEET_CONFIG = {
  spreadsheetId: '1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE',
  sheetName: 'BAST',
  gid: '1964968447',
  range: 'B3:L24',
  editUrl:
    'https://docs.google.com/spreadsheets/d/1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE/edit#gid=1964968447',
  localImage: '/images/bast/status_bast.png',
  remoteImage:
    'https://docs.google.com/sheets-images-rt/ADdU-ayNA3v3qXQBecxzpiJFuSXv-YgT2qxqRnprUQdRzUGzrP-he2bNls1LfPdgsw5YL0HS9tNfDpl5oKP3rDv4G6h2NXbIAhMtmQFDvVHfdmwLbDftMmE-eSPlObLRLPevqdJeDWjo9g4U3zmIJQ=s2048',
};

const TOTAL_GRAND = 1931120079;

type RawBastTuple = [
  rowType: 'status' | 'sa_total',
  serviceArea: string,
  statusPo: string,
  jan: number | null,
  feb: number | null,
  mar: number | null,
  apr: number | null,
  mei: number | null,
  jun: number | null,
  jul: number | null,
  agu: number | null,
  sep: number | null,
  okt: number | null,
  nov: number | null,
  grandTotal: number,
];

// Exact verified rows from Sheet BAST (Range B3:L24)
const RAW_BAST_TUPLES: RawBastTuple[] = [
  // KEDIRI
  ['status', 'KEDIRI', 'BELUM BAST', null, null, null, null, 4126538, 5395241, 17820401, 521560, 13411273, 13822562, null, 55097575],
  ['status', 'KEDIRI', 'DROP', 0, null, null, null, null, 130390, null, null, null, null, null, 130390],
  ['status', 'KEDIRI', 'SUDAH BAST', 57527760, 71219215, 54407580, 6361522, null, null, null, null, null, null, null, 189516077],
  ['sa_total', 'KEDIRI', 'KEDIRI Total', 57527760, 71219215, 54407580, 6361522, 4126538, 5525631, 17820401, 521560, 13411273, 13822562, null, 244744042],

  // MADIUN
  ['status', 'MADIUN', 'BELUM BAST', null, null, 59523539, null, 2297350, 7887931, 7603726, 17871697, 16139105, 18227570, null, 129550918],
  ['status', 'MADIUN', 'SUDAH BAST', 69079471, 74260595, 28583354, 11478950, null, null, null, null, null, null, null, 183402370],
  ['sa_total', 'MADIUN', 'MADIUN Total', 69079471, 74260595, 88106893, 11478950, 2297350, 7887931, 7603726, 17871697, 16139105, 18227570, null, 312953288],

  // MAGETAN
  ['status', 'MAGETAN', 'BELUM BAST', null, null, null, 751501, 12500396, 7851198, 10595894, 16916319, 22378343, 5723518, 4369825, 81086994],
  ['status', 'MAGETAN', 'SUDAH BAST', 83197619, 47465157, 135322505, 40932292, null, null, null, null, null, null, null, 306917573],
  ['sa_total', 'MAGETAN', 'MAGETAN Total', 83197619, 47465157, 135322505, 41683793, 12500396, 7851198, 10595894, 16916319, 22378343, 5723518, 4369825, 388004567],

  // NGANJUK
  ['status', 'NGANJUK', 'BELUM BAST', null, null, null, null, 5295364, 8418277, 10392950, 4013845, 14385776, 17120263, 41693429, 101319904],
  ['status', 'NGANJUK', 'DROP', 0, null, null, null, null, null, null, null, null, null, null, 0],
  ['status', 'NGANJUK', 'SUDAH BAST', 44596580, 30588586, 112518518, 15484431, null, null, null, null, null, null, null, 203188115],
  ['sa_total', 'NGANJUK', 'NGANJUK Total', 44596580, 30588586, 112518518, 15484431, 5295364, 8418277, 10392950, 4013845, 14385776, 17120263, 41693429, 304508019],

  // PARE
  ['status', 'PARE', 'BELUM BAST', null, null, null, null, 4982013, 323190, 474350, 4371517, 8902061, 57793049, 5478735, 82324915],
  ['status', 'PARE', 'SUDAH BAST', 35643610, 29712293, 72277704, 7743754, null, null, null, null, null, null, null, 145377361],
  ['sa_total', 'PARE', 'PARE Total', 35643610, 29712293, 72277704, 7743754, 4982013, 323190, 474350, 4371517, 8902061, 57793049, 5478735, 227702276],

  // PONOROGO
  ['status', 'PONOROGO', 'BELUM BAST', 583072, null, null, 3292803, 37886720, 11379784, 6778068, 4255942, 23384966, 3137274, null, 90698629],
  ['status', 'PONOROGO', 'SUDAH BAST', 30871894, 49606579, 58313485, 16986804, 25878203, 2434889, null, null, null, null, null, 184091854],
  ['sa_total', 'PONOROGO', 'PONOROGO Total', 31454966, 49606579, 58313485, 20279607, 63764923, 13814673, 6778068, 4255942, 23384966, 3137274, null, 274790483],

  // TRENGGALEK
  ['status', 'TRENGGALEK', 'BELUM BAST', 5772758, null, null, null, 4184621, 260780, 31628010, 9662212, 3491328, 2476871, null, 57476580],
  ['status', 'TRENGGALEK', 'DROP', 0, null, null, null, null, null, null, null, null, null, null, 0],
  ['status', 'TRENGGALEK', 'SUDAH BAST', 77796870, 35684621, 7068163, 391170, null, null, null, null, null, null, null, 120940824],
  ['sa_total', 'TRENGGALEK', 'TRENGGALEK Total', 83569628, 35684621, 7068163, 391170, 4184621, 260780, 31628010, 9662212, 3491328, 2476871, null, 178417404],
];

const BAST_ROWS: BastDetailRow[] = RAW_BAST_TUPLES.map((t, idx) => ({
  id: `bast-row-${idx + 1}`,
  rowType: t[0],
  serviceArea: t[1],
  statusPo: t[2],
  jan: t[3],
  feb: t[4],
  mar: t[5],
  apr: t[6],
  mei: t[7],
  jun: t[8],
  jul: t[9],
  agu: t[10],
  sep: t[11],
  okt: t[12],
  nov: t[13],
  grandTotal: t[14],
  sharePct: Number(((t[14] / TOTAL_GRAND) * 100).toFixed(2)),
}));

const GRAND_TOTAL_ROW: BastDetailRow = {
  id: 'bast-grand-total',
  rowType: 'grand_total',
  serviceArea: 'BRANCH MADIUN',
  statusPo: 'Grand Total',
  jan: 405069634,
  feb: 338537046,
  mar: 528014848,
  apr: 103423227,
  mei: 97151205,
  jun: 44081680,
  jul: 85293399,
  agu: 57613092,
  sep: 102092852,
  okt: 118301107,
  nov: 51541989,
  grandTotal: TOTAL_GRAND,
  sharePct: 100,
};

const SA_NAMES = ['KEDIRI', 'MADIUN', 'MAGETAN', 'NGANJUK', 'PARE', 'PONOROGO', 'TRENGGALEK'];

const RAW_SA_SUMMARIES: BastServiceAreaSummary[] = SA_NAMES.map((sa) => {
  const saRows = BAST_ROWS.filter((r) => r.serviceArea === sa && r.rowType === 'status');
  const belumBast = saRows.find((r) => r.statusPo === 'BELUM BAST')?.grandTotal || 0;
  const drop = saRows.find((r) => r.statusPo === 'DROP')?.grandTotal || 0;
  const sudahBast = saRows.find((r) => r.statusPo === 'SUDAH BAST')?.grandTotal || 0;
  const total = BAST_ROWS.find((r) => r.serviceArea === sa && r.rowType === 'sa_total')?.grandTotal || 0;
  return {
    serviceArea: sa,
    belumBast,
    drop,
    sudahBast,
    total,
    sudahBastPct: total > 0 ? Number(((sudahBast / total) * 100).toFixed(2)) : 0,
    belumBastPct: total > 0 ? Number(((belumBast / total) * 100).toFixed(2)) : 0,
    sharePct: Number(((total / TOTAL_GRAND) * 100).toFixed(2)),
    rankBastPct: 0,
  };
});

const rankMap = new Map<string, number>();
[...RAW_SA_SUMMARIES]
  .sort((a, b) => b.sudahBastPct - a.sudahBastPct)
  .forEach((item, idx) => rankMap.set(item.serviceArea, idx + 1));

const SA_SUMMARIES: BastServiceAreaSummary[] = RAW_SA_SUMMARIES.map((item) => ({
  ...item,
  rankBastPct: rankMap.get(item.serviceArea) || 0,
}));

const totalSudahBast = SA_SUMMARIES.reduce((s, r) => s + r.sudahBast, 0);
const totalBelumBast = SA_SUMMARIES.reduce((s, r) => s + r.belumBast, 0);
const totalDrop = SA_SUMMARIES.reduce((s, r) => s + r.drop, 0);

export const STATUS_BAST_DATASET: BastSheetDataset = {
  spreadsheetId: BAST_SPREADSHEET_CONFIG.spreadsheetId,
  sheetName: BAST_SPREADSHEET_CONFIG.sheetName,
  gid: BAST_SPREADSHEET_CONFIG.gid,
  range: BAST_SPREADSHEET_CONFIG.range,
  editUrl: BAST_SPREADSHEET_CONFIG.editUrl,
  snapshotTimestamp: '02/12/2026 9:45:00',
  totalGrand: TOTAL_GRAND,
  totalSudahBast,
  totalBelumBast,
  totalDrop,
  rows: BAST_ROWS,
  grandTotalRow: GRAND_TOTAL_ROW,
  saSummaries: SA_SUMMARIES,
};
