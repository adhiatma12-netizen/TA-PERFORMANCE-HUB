import {
  QeProgramDetailRow,
  QeProgramSummaryItem,
  QeServiceAreaMonthlyRow,
  QeSheetDataset,
} from '../types/qePotret';

export const QE_SPREADSHEET_CONFIG = {
  spreadsheetId: '1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE',
  sheetName: 'QE',
  gid: '31469472',
  editUrl:
    'https://docs.google.com/spreadsheets/d/1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE/edit#gid=31469472',
  ranges: {
    performansi: 'B2:N23',
    detailProgram: 'B25:O54',
  },
  localImages: {
    performansi: '/images/qe/potret_bisnis_qe.png',
    detailProgram: '/images/qe/detail_potensi_revenue_qe.png',
  },
  remoteImages: {
    performansi:
      'https://docs.google.com/sheets-images-rt/ADdU-axti_53KTZmKIP26zm583OcnV72Ig8iQIzNMXD75hgwJSt6ummv-lhsxlYVMGBVz3YMiNVeAyTBjLRsYWL9BlnumFZ_0iQek9kjzVRZ3zIhrRl9saFYTK142rEsts5G7eeXBUnqGShcAqQ=s2048',
    detailProgram:
      'https://docs.google.com/sheets-images-rt/ADdU-ayCXcjd0ApgF5C2RBejDI6tMfvxxGy1oS_DDxu5-20NLi-F3YYtalfKWk5HUxjkI9ueiG11kS_ln3FcTVP4hizR2B7L_6rAb-bSIW2-DGxKICdzSRiGRBwtbrEmmWTxdaWeFcEZXhmJcxySBg=s2048',
  },
};

const TOTAL_LOP = 624;
const TOTAL_NILAI = 1931120079;

const PROGRAM_SUMMARY: QeProgramSummaryItem[] = [
  {
    program: 'RECOVERY',
    lop: 450,
    nilai: 1566713627,
    lopSharePct: Number(((450 / TOTAL_LOP) * 100).toFixed(2)),
    nilaiSharePct: Number(((1566713627 / TOTAL_NILAI) * 100).toFixed(2)),
  },
  {
    program: 'RELOK UTILITAS',
    lop: 103,
    nilai: 234354805,
    lopSharePct: Number(((103 / TOTAL_LOP) * 100).toFixed(2)),
    nilaiSharePct: Number(((234354805 / TOTAL_NILAI) * 100).toFixed(2)),
  },
  {
    program: 'PREVENTIF',
    lop: 70,
    nilai: 129867147,
    lopSharePct: Number(((70 / TOTAL_LOP) * 100).toFixed(2)),
    nilaiSharePct: Number(((129867147 / TOTAL_NILAI) * 100).toFixed(2)),
  },
  {
    program: 'MAGU',
    lop: 1,
    nilai: 184500,
    lopSharePct: Number(((1 / TOTAL_LOP) * 100).toFixed(2)),
    nilaiSharePct: Number(((184500 / TOTAL_NILAI) * 100).toFixed(2)),
  },
];

// Raw rows from Range B2:N23 (Revenue Performance By Service Area)
type RawSaTuple = [
  serviceArea: string,
  jan: number,
  feb: number,
  mar: number,
  apr: number,
  mei: number,
  jun: number,
  jul: number,
  agu: number,
  sep: number,
  okt: number,
  nov: number,
  des: number,
  jumlah: number,
];

const RAW_SA_TUPLES: RawSaTuple[] = [
  ['MADIUN', 69079471, 74260595, 88106893, 11478950, 2297350, 7887931, 7603726, 17871697, 16139105, 18227570, 0, 0, 312953288],
  ['PONOROGO', 31454966, 49606579, 58313485, 20279607, 63764923, 13814673, 6778068, 4255942, 23384966, 3137274, 0, 0, 274790483],
  ['MAGETAN', 83197619, 47465157, 135322505, 41683793, 12500396, 7851198, 10595894, 16916319, 22378343, 5723518, 4369825, 0, 388004567],
  ['NGANJUK', 44596580, 30588586, 112518518, 15484431, 5295364, 8418277, 10392950, 4013845, 14385776, 17120263, 41693429, 0, 304508019],
  ['KEDIRI', 57527760, 71219215, 54407580, 6361522, 4126538, 5525631, 17820401, 521560, 13411273, 13822562, 0, 0, 244744042],
  ['PARE', 35643610, 29712293, 72277704, 7743754, 4982013, 323190, 474350, 4371517, 8902061, 57793049, 5478735, 0, 227702276],
  ['TRENGGALEK', 83569628, 35684621, 7068163, 391170, 4184621, 260780, 31628010, 9662212, 3491328, 2476871, 0, 0, 178417404],
];

// Rank by JUMLAH descending
const saRankMap = new Map<string, number>();
[...RAW_SA_TUPLES]
  .sort((a, b) => b[13] - a[13])
  .forEach((row, idx) => saRankMap.set(row[0], idx + 1));

const SERVICE_AREA_ROWS: QeServiceAreaMonthlyRow[] = RAW_SA_TUPLES.map((t, idx) => ({
  id: `qe-sa-${idx + 1}`,
  serviceArea: t[0],
  jan: t[1],
  feb: t[2],
  mar: t[3],
  apr: t[4],
  mei: t[5],
  jun: t[6],
  jul: t[7],
  agu: t[8],
  sep: t[9],
  okt: t[10],
  nov: t[11],
  des: t[12],
  jumlah: t[13],
  rank: saRankMap.get(t[0]) || idx + 1,
  sharePct: Number(((t[13] / TOTAL_NILAI) * 100).toFixed(2)),
}));

const SERVICE_AREA_TOTAL_ROW: QeServiceAreaMonthlyRow = {
  id: 'qe-sa-total',
  serviceArea: 'TOTAL',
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
  des: 0,
  jumlah: TOTAL_NILAI,
  rank: 0,
  sharePct: 100,
};

// Raw rows from Range B25:O54 (DETAIL POTENSI REVENUE PER-PROGRAM BRANCH MADIUN)
type RawProgramTuple = [
  rowType: 'program' | 'sa_total' | 'grand_total',
  serviceArea: string,
  program: string,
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

const RAW_PROGRAM_TUPLES: RawProgramTuple[] = [
  // KEDIRI
  ['program', 'KEDIRI', 'MAGU', null, null, null, null, null, 184500, null, null, null, null, null, 184500],
  ['program', 'KEDIRI', 'PREVENTIF', 0, 853400, null, null, 601200, 844100, 319600, null, 2243211, 4523722, null, 9385233],
  ['program', 'KEDIRI', 'RECOVERY', 57527760, 68435269, 24610895, 6361522, 3394948, 3157914, 16254674, null, 10467752, 8800420, null, 199011154],
  ['program', 'KEDIRI', 'RELOK UTILITAS', 0, 1930546, 29796685, null, 130390, 1339117, 1246127, 521560, 700310, 498420, null, 36163155],
  ['sa_total', 'KEDIRI', 'KEDIRI Total', 57527760, 71219215, 54407580, 6361522, 4126538, 5525631, 17820401, 521560, 13411273, 13822562, null, 244744042],

  // MADIUN
  ['program', 'MADIUN', 'RECOVERY', 68522956, 73704165, 27950224, 11478950, 2297350, 7887931, 7603726, 17871697, 16139105, 18227570, null, 251683674],
  ['program', 'MADIUN', 'RELOK UTILITAS', 556515, 556430, 60156669, null, null, null, null, null, null, null, null, 61269614],
  ['sa_total', 'MADIUN', 'MADIUN Total', 69079471, 74260595, 88106893, 11478950, 2297350, 7887931, 7603726, 17871697, 16139105, 18227570, null, 312953288],

  // MAGETAN
  ['program', 'MAGETAN', 'RECOVERY', 83197619, 44921942, 129209447, 40932292, 12500396, 7851198, 10595894, 16916319, 22378343, 5723518, 4369825, 378596793],
  ['program', 'MAGETAN', 'RELOK UTILITAS', null, 2543215, 6113058, 751501, null, null, null, null, null, null, null, 9407774],
  ['sa_total', 'MAGETAN', 'MAGETAN Total', 83197619, 47465157, 135322505, 41683793, 12500396, 7851198, 10595894, 16916319, 22378343, 5723518, 4369825, 388004567],

  // NGANJUK
  ['program', 'NGANJUK', 'PREVENTIF', null, null, 20484480, null, 2382981, null, 547600, 1758068, 1360760, 1274450, null, 27808339],
  ['program', 'NGANJUK', 'RECOVERY', 44318650, 29992996, 74894495, 15484431, 1523284, 7270577, 9749410, 0, 13025016, 15715423, 3628225, 215602507],
  ['program', 'NGANJUK', 'RELOK UTILITAS', 277930, 595590, 17139543, null, 1389099, 1147700, 95940, 2255777, null, 130390, 38065204, 61097173],
  ['sa_total', 'NGANJUK', 'NGANJUK Total', 44596580, 30588586, 112518518, 15484431, 5295364, 8418277, 10392950, 4013845, 14385776, 17120263, 41693429, 304508019],

  // PARE
  ['program', 'PARE', 'PREVENTIF', null, 3030128, 16660287, null, 178950, 323190, 159800, 2940390, 718625, 1613990, 2513821, 28139181],
  ['program', 'PARE', 'RECOVERY', 35643610, 26682165, 52179361, 6491477, 4803063, null, 314550, 1082347, 8000046, 15138423, 2964914, 153299956],
  ['program', 'PARE', 'RELOK UTILITAS', null, null, 3438056, 1252277, null, null, null, 348780, 183390, 41040636, null, 46263139],
  ['sa_total', 'PARE', 'PARE Total', 35643610, 29712293, 72277704, 7743754, 4982013, 323190, 474350, 4371517, 8902061, 57793049, 5478735, 227702276],

  // PONOROGO
  ['program', 'PONOROGO', 'PREVENTIF', null, null, 885196, null, 35427957, null, null, null, 1670602, null, null, 37983755],
  ['program', 'PONOROGO', 'RECOVERY', 30871894, 48661325, 57150359, 20279607, 19329460, 13814673, 6778068, 4255942, 21714364, 3137274, null, 225992966],
  ['program', 'PONOROGO', 'RELOK UTILITAS', 583072, 945254, 277930, null, 9007506, null, null, null, null, null, null, 10813762],
  ['sa_total', 'PONOROGO', 'PONOROGO Total', 31454966, 49606579, 58313485, 20279607, 63764923, 13814673, 6778068, 4255942, 23384966, 3137274, null, 274790483],

  // TRENGGALEK
  ['program', 'TRENGGALEK', 'PREVENTIF', 0, null, null, null, null, null, 25494693, 1055946, null, null, null, 26550639],
  ['program', 'TRENGGALEK', 'RECOVERY', 77406142, 34089129, 6138903, null, 4184621, null, 6133317, 8606266, 3491328, 2476871, null, 142526577],
  ['program', 'TRENGGALEK', 'RELOK UTILITAS', 6163486, 1595492, 929260, 391170, null, 260780, null, null, null, null, null, 9340188],
  ['sa_total', 'TRENGGALEK', 'TRENGGALEK Total', 83569628, 35684621, 7068163, 391170, 4184621, 260780, 31628010, 9662212, 3491328, 2476871, null, 178417404],
];

// Rank all 19 program rows by Grand Total descending
const progRankMap = new Map<string, number>();
RAW_PROGRAM_TUPLES.filter((t) => t[0] === 'program')
  .sort((a, b) => b[14] - a[14])
  .forEach((t, idx) => progRankMap.set(`${t[1]}__${t[2]}`, idx + 1));

const PROGRAM_DETAIL_ROWS: QeProgramDetailRow[] = RAW_PROGRAM_TUPLES.map((t, idx) => {
  const rowType = t[0];
  const serviceArea = t[1];
  const program = t[2];
  const rank =
    rowType === 'program'
      ? progRankMap.get(`${serviceArea}__${program}`) || null
      : rowType === 'sa_total'
      ? saRankMap.get(serviceArea) || null
      : null;

  return {
    id: `qe-prog-${idx + 1}`,
    rowType,
    serviceArea,
    program,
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
    rank,
    sharePct: Number(((t[14] / TOTAL_NILAI) * 100).toFixed(2)),
  };
});

const PROGRAM_GRAND_TOTAL_ROW: QeProgramDetailRow = {
  id: 'qe-prog-grand-total',
  rowType: 'grand_total',
  serviceArea: 'BRANCH MADIUN',
  program: 'Grand Total',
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
  grandTotal: TOTAL_NILAI,
  rank: null,
  sharePct: 100,
};

export const QE_SHEET_DATASET: QeSheetDataset = {
  spreadsheetId: QE_SPREADSHEET_CONFIG.spreadsheetId,
  sheetName: QE_SPREADSHEET_CONFIG.sheetName,
  gid: QE_SPREADSHEET_CONFIG.gid,
  editUrl: QE_SPREADSHEET_CONFIG.editUrl,
  snapshotTimestamp: '02/12/2026 9:41:52',
  totalLop: TOTAL_LOP,
  totalNilai: TOTAL_NILAI,
  programSummary: PROGRAM_SUMMARY,
  serviceAreaRows: SERVICE_AREA_ROWS,
  serviceAreaTotalRow: SERVICE_AREA_TOTAL_ROW,
  programDetailRows: PROGRAM_DETAIL_ROWS,
  programGrandTotalRow: PROGRAM_GRAND_TOTAL_ROW,
};
