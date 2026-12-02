import {
  PiLatenIndicatorSpec,
  PiLatenMonth,
  PiLatenMonthDataset,
  PiLatenRow,
  PiLatenClass,
  PiLatenMetricPair,
} from '../types/kpiPiLaten';

export const PI_LATEN_SPREADSHEET_CONFIG = {
  spreadsheetId: '1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE',
  sheetName: 'PI LATEN',
  gid: '891678404',
  editUrl: 'https://docs.google.com/spreadsheets/d/1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE/edit#gid=891678404',
  htmlViewUrl: 'https://docs.google.com/spreadsheets/d/1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE/htmlview/sheet?headers=true&gid=891678404',
  ranges: {
    NOVEMBER: 'B159:N196',
    OKTOBER: 'B120:N157',
    SEPTEMBER: 'B2:N39',
    AGUSTUS: 'B41:N78',
    JULI: 'B80:N117',
  } as Record<PiLatenMonth, string>,
  localImages: {
    NOVEMBER: '/images/pi-laten/pi_laten_november.png',
    OKTOBER: '/images/pi-laten/pi_laten_oktober.png',
    SEPTEMBER: '/images/pi-laten/pi_laten_september.png',
    AGUSTUS: '/images/pi-laten/pi_laten_agustus.png',
    JULI: '/images/pi-laten/pi_laten_juli.png',
  } as Record<PiLatenMonth, string>,
  remoteImages: {
    NOVEMBER:
      'https://docs.google.com/sheets-images-rt/ADdU-aw5h1t_m0LzUvQODS24Et9eDlOSJ4mMYVeQtcKULYVoHipeFLzkK_W_sxImwvaNYjra6vxOFlymWa5Y4N0tbzOB_zNi_guGeL0QX9alBX4SrGYLXmRtGBUBDKwzIBdtJ--oD50lS7nlS4MabA=s2048',
    OKTOBER:
      'https://docs.google.com/sheets-images-rt/ADdU-awVvt1dkIjsQxzgge7zaQgVgFR5oArNg84mOOll-sR9Bky_sjJVriUhMPCE3RVFiRdXQDhVJD5WmHfnMHZLUItwIuudSwXPfHBRLBg6q4n0Da5VQu5ayXuB-uykW9rMPZSZDlyx11OBPCimFA=s2048',
    SEPTEMBER:
      'https://docs.google.com/sheets-images-rt/AO43MLbJq-DZ6OVDwlWqwiIEe8wpX_JlphUeaVFE4uu9AzTffc6NP1_HQnenPqphI_12daZPvYd9cRZj3Dd1vD4w3YG4Ml6VpatSXmCtEcKrUFaE_RHqocY00xOXnn7dmPPYqMkcb6_9ZYe4SW0=s2048',
    AGUSTUS:
      'https://docs.google.com/sheets-images-rt/AO43MLYpuV5rPXyGpA2qQ18FKJOwnPLlqBAYK-8w6di9QYW6w0d2VGD21-O764FVST7Vwu4qXXnQ0vpxOKS72pb6YIS-kXndoSrpx3wm3I-OwUvghrU7ecA0bgbkMZZQycjauB69upZvFsq-wM1ooQ=s2048',
    JULI:
      'https://docs.google.com/sheets-images-rt/AO43MLbSY74tJsof4Co6QDwz9YwZk1dXtHS2dZ2MDD88bvb6a5cvE0wj4ydwgCJmveMfH8wMRRpcrw1vOa0PDwUVl_k7UiPVeXb9UKMyy178TRVpgRqRc3e9vuEveCmOE1Kq4rh-FJXWG0D8KivgIQ=s2048',
  } as Record<PiLatenMonth, string>,
};

export const PI_LATEN_MONTH_OPTIONS: { value: PiLatenMonth; label: string; range: string }[] = [
  { value: 'NOVEMBER', label: 'November (B159:N196)', range: 'B159:N196' },
  { value: 'OKTOBER', label: 'Oktober (B120:N157)', range: 'B120:N157' },
  { value: 'SEPTEMBER', label: 'September (B2:N39)', range: 'B2:N39' },
  { value: 'AGUSTUS', label: 'Agustus (B41:N78)', range: 'B41:N78' },
  { value: 'JULI', label: 'Juli (B80:N117)', range: 'B80:N117' },
];

export const PI_LATEN_INDICATORS: PiLatenIndicatorSpec[] = [
  {
    no: 1,
    code: 'assuranceGuaranteeHsi',
    name: 'ASSURANCE GUARANTEE HSI',
    shortName: 'Assurance HSI',
    category: 'EBIS',
    target: 92,
    targetDisplay: '92',
    unit: '%',
  },
  {
    no: 2,
    code: 'minStockNteEbis',
    name: 'MINIMUM STOCK NTE EBIS COMPLIANCE',
    shortName: 'Min Stock NTE EBIS',
    category: 'EBIS',
    target: 84,
    targetDisplay: '84',
    unit: '%',
  },
  {
    no: 3,
    code: 'underspecDatin',
    name: 'UNDERSPEC DATIN',
    shortName: 'Underspec Datin',
    category: 'EBIS',
    target: 84,
    targetDisplay: '84',
    unit: '%',
  },
  {
    no: 4,
    code: 'ttrK3Datin72h',
    name: 'TTR COMPLIANCE K3 DATIN 7.2 JAM',
    shortName: 'TTR K3 Datin 7.2J',
    category: 'EBIS',
    target: 92,
    targetDisplay: '92',
    unit: '%',
  },
  {
    no: 5,
    code: 'ttdWifi',
    name: 'TTD COMPLIANCE WIFI',
    shortName: 'TTD Comply WiFi',
    category: 'EBIS',
    target: 90,
    targetDisplay: '90',
    unit: '%',
  },
  {
    no: 6,
    code: 'mttriPremium',
    name: 'MTTRI COMPLIANCE PREMIUM',
    shortName: 'MTTRI Premium',
    category: 'MBB',
    target: 90.0,
    targetDisplay: '90,00',
    unit: '%',
  },
  {
    no: 7,
    code: 'mttriCritical',
    name: 'MTTRI COMPLIANCE CRITICAL',
    shortName: 'MTTRI Critical',
    category: 'MBB',
    target: 70.0,
    targetDisplay: '70,00',
    unit: '%',
  },
  {
    no: 8,
    code: 'latencyRanToCore',
    name: 'LATENCY RAN TO CORE',
    shortName: 'Latency RAN-Core',
    category: 'MBB',
    target: 99.38,
    targetDisplay: '99,38',
    unit: '%',
  },
  {
    no: 9,
    code: 'ttrComply36h',
    name: 'TTR COMPLY 36H (NON HVC)',
    shortName: 'TTR Comply 36H',
    category: 'FBB',
    target: 99.5,
    targetDisplay: '99,50',
    unit: '%',
  },
  {
    no: 10,
    code: 'ttiCompliance',
    name: 'TTI COMPLIANCE',
    shortName: 'TTI Compliance',
    category: 'FBB',
    target: 93.31,
    targetDisplay: '93,31',
    unit: '%',
  },
  {
    no: 11,
    code: 'ttrFfgCompliance',
    name: 'TTR FFG COMPLIANCE',
    shortName: 'TTR FFG Comply',
    category: 'FBB',
    target: 80.81,
    targetDisplay: '80,81',
    unit: '%',
  },
  {
    no: 12,
    code: 'psReRatio',
    name: 'PS/RE RATIO',
    shortName: 'PS/RE Ratio',
    category: 'FBB',
    target: 75.17,
    targetDisplay: '75,17',
    unit: '%',
  },
];

function formatComma(num: number, decimals: number = 2): string {
  return num.toFixed(decimals).replace('.', ',');
}

function mkPair(real: number, ach: number, integerReal: boolean = false): PiLatenMetricPair {
  return {
    real,
    ach,
    realDisplay: integerReal ? String(Math.round(real)) : formatComma(real, 2),
    achDisplay: `${formatComma(ach, 2)}%`,
  };
}

// Compact tuple input per row:
// [rowType, serviceArea, sektor, saCode, ttr36Real, ttr36Ach, ttiReal, ttiAch, ffgReal, ffgAch, psReReal, psReAch, star, kelasPi]
// Note: Indicators 1..8 are 100% Real across all rows in all 3 months as shown in the spreadsheet image:
// 1. Assurance HSI: 100,00 | 108,70%
// 2. Min Stock NTE: 100,00 | 119,05%
// 3. Underspec Datin: 100,00 | 119,05%
// 4. TTR K3 Datin 7.2J: 100 | 108,70%
// 5. TTD WiFi: 100,00 | 111,11%
// 6. MTTRI Premium: 100,00 | 111,11%
// 7. MTTRI Critical: 100,00 | 142,86%
// 8. Latency RAN-Core: 100,00 | 100,62%
type CompactRowTuple = [
  'sto' | 'sa' | 'distric',
  string, // parent serviceArea
  string, // sektor column B
  string, // saCode column C
  number, // 9. TTR Comply 36H Real
  number, // 9. TTR Comply 36H Ach
  number, // 10. TTI Compliance Real
  number, // 10. TTI Compliance Ach
  number, // 11. TTR FFG Compliance Real
  number, // 11. TTR FFG Compliance Ach
  number, // 12. PS/RE Ratio Real
  number, // 12. PS/RE Ratio Ach
  number, // STAR
  PiLatenClass, // KELAS PI
];

function buildRows(monthPrefix: string, tuples: CompactRowTuple[]): PiLatenRow[] {
  return tuples.map((t, idx) => {
    const [
      rowType,
      serviceArea,
      sektor,
      saCode,
      ttr36Real,
      ttr36Ach,
      ttiReal,
      ttiAch,
      ffgReal,
      ffgAch,
      psReReal,
      psReAch,
      star,
      kelasPi,
    ] = t;

    const assuranceGuaranteeHsi = mkPair(100.0, 108.7);
    const minStockNteEbis = mkPair(100.0, 119.05);
    const underspecDatin = mkPair(100.0, 119.05);
    const ttrK3Datin72h = mkPair(100, 108.7, rowType === 'sto');
    const ttdWifi = mkPair(100.0, 111.11);
    const mttriPremium = mkPair(100.0, 111.11);
    const mttriCritical = mkPair(100.0, 142.86);
    const latencyRanToCore = mkPair(100.0, 100.62);
    const ttrComply36h = mkPair(ttr36Real, ttr36Ach);
    const ttiCompliance = mkPair(ttiReal, ttiAch);
    const ttrFfgCompliance = mkPair(ffgReal, ffgAch);
    const psReRatio = mkPair(psReReal, psReAch);

    const allReals = [
      100,
      100,
      100,
      100,
      100,
      100,
      100,
      100,
      ttr36Real,
      ttiReal,
      ffgReal,
      psReReal,
    ];
    const allAchs = [
      108.7,
      119.05,
      119.05,
      108.7,
      111.11,
      111.11,
      142.86,
      100.62,
      ttr36Ach,
      ttiAch,
      ffgAch,
      psReAch,
    ];

    const avgReal = Number((allReals.reduce((a, b) => a + b, 0) / 12).toFixed(2));
    const avgAch = Number((allAchs.reduce((a, b) => a + b, 0) / 12).toFixed(2));

    return {
      id: `${monthPrefix}-${idx + 1}`,
      rowIndex: idx + 1,
      rowType,
      serviceArea,
      sektor,
      saCode,
      assuranceGuaranteeHsi,
      minStockNteEbis,
      underspecDatin,
      ttrK3Datin72h,
      ttdWifi,
      mttriPremium,
      mttriCritical,
      latencyRanToCore,
      ttrComply36h,
      ttiCompliance,
      ttrFfgCompliance,
      psReRatio,
      star,
      kelasPi,
      avgReal,
      avgAch,
    };
  });
}

// ============================================================================
// 1. SEPTEMBER (Range B2:N39)
// ============================================================================
const SEPTEMBER_TUPLES: CompactRowTuple[] = [
  // SA KEDIRI
  ['sto', 'KEDIRI', 'KEDIRI', 'KDI', 100.00, 100.50, 98.88, 105.97, 100.00, 123.75, 89.66, 119.27, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'MOJOROTO', 'MJT', 100.00, 100.50, 98.39, 105.44, 100.00, 123.75, 92.86, 123.53, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'NGADILUWIH', 'NDL', 100.00, 100.50, 96.00, 102.88, 100.00, 123.75, 96.43, 128.28, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'NGADILUWIH', 'SBI', 100.00, 100.50, 90.91, 97.43, 100.00, 123.75, 91.67, 121.95, 11, 'GOLD'],
  ['sa', 'KEDIRI', '', 'KEDIRI', 100.00, 100.50, 97.86, 104.88, 100.00, 123.75, 113.64, 151.17, 12, 'PLATINUM'],

  // SA MADIUN
  ['sto', 'MADIUN', 'MADIUN 1', 'MNZ', 100.00, 100.50, 98.31, 105.35, 100.00, 123.75, 83.33, 110.86, 12, 'PLATINUM'],
  ['sto', 'MADIUN', 'MADIUN 2', 'CRB', 100.00, 100.50, 94.44, 101.22, 100.00, 123.75, 95.65, 127.25, 12, 'PLATINUM'],
  ['sto', 'MADIUN', 'MADIUN 3', 'MSP', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 113.64, 151.17, 12, 'PLATINUM'],
  ['sto', 'MADIUN', 'MADIUN 3', 'UTR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 85.71, 114.03, 12, 'PLATINUM'],
  ['sa', 'MADIUN', '', 'MADIUN', 100.00, 100.50, 98.15, 105.19, 100.00, 123.75, 91.13, 121.23, 12, 'PLATINUM'],

  // SA MAGETAN
  ['sto', 'MAGETAN', 'NGAWI', 'NWI', 100.00, 100.50, 91.89, 98.48, 100.00, 123.75, 100.00, 133.03, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'NGAWI', 'WKU', 100.00, 100.50, 94.59, 101.38, 100.00, 123.75, 70.00, 93.12, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'NGAWI', 'JGO', 100.00, 100.50, 87.50, 93.77, 100.00, 123.75, 88.89, 118.25, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'NGAWI', 'KRJ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 83.33, 110.86, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'MAGETAN', 'MGT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 95.45, 126.98, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'MAGETAN', 'GGR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 66.67, 88.69, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'MAGETAN', 'SAR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'MAGETAN', '', 'MAGETAN', 100.00, 100.50, 94.87, 101.67, 100.00, 123.75, 89.74, 119.39, 12, 'PLATINUM'],

  // SA NGANJUK
  ['sto', 'NGANJUK', 'NGANJUK', 'GON', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'NGANJUK', 'NJK', 100.00, 100.50, 98.46, 105.52, 100.00, 123.75, 98.57, 131.13, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'NGANJUK', 'GDN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'KTS', 100.00, 100.50, 92.86, 99.51, 100.00, 123.75, 92.86, 123.53, 11, 'GOLD'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'PRB', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'WRJ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'NGANJUK', '', 'NGANJUK', 100.00, 100.50, 98.17, 105.20, 100.00, 123.75, 98.26, 130.72, 12, 'PLATINUM'],

  // SA PARE
  ['sto', 'PARE', 'GURAH', 'WAT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 91.30, 121.46, 12, 'PLATINUM'],
  ['sto', 'PARE', 'GURAH', 'GUR', 97.50, 97.99, 100.00, 107.17, 100.00, 123.75, 76.19, 101.36, 11, 'GOLD'],
  ['sto', 'PARE', 'PARE', 'PAE', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 95.74, 127.37, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'PPR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 68.75, 91.46, 11, 'GOLD'],
  ['sto', 'PARE', 'PARE', 'KAA', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 70.00, 93.12, 11, 'GOLD'],
  ['sa', 'PARE', '', 'PARE', 99.37, 99.87, 100.00, 107.17, 100.00, 123.75, 85.47, 113.70, 11, 'GOLD'],

  // SA PONOROGO
  ['sto', 'PONOROGO', 'PONOROGO 1', 'PON', 100.00, 100.50, 86.67, 92.88, 100.00, 123.75, 81.08, 107.86, 11, 'GOLD'],
  ['sto', 'PONOROGO', 'PONOROGO 1', 'SMO', 100.00, 100.50, 100.00, 107.17, 0.00, 0.00, 75.00, 99.77, 10, 'GOLD'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'PLG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 87.50, 116.40, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'SAT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 120.00, 159.64, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'JEN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'SLH', 100.00, 100.50, 83.33, 89.31, 100.00, 123.75, 75.00, 99.77, 10, 'GOLD'],
  ['sto', 'PONOROGO', 'PACITAN', 'PNZ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 105.88, 140.86, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'LOG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'PNG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 50.00, 61.87, 12, 'PLATINUM'],
  ['sa', 'PONOROGO', '', 'PONOROGO', 100.00, 100.50, 93.67, 100.39, 33.33, 41.25, 90.59, 120.51, 11, 'GOLD'],

  // SA TRENGGALEK
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'TRE', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 80.00, 106.43, 12, 'PLATINUM'],
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'DRN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'PRI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'TRENGGALEK', '', 'TRENGGALEK', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 83.72, 111.38, 12, 'PLATINUM'],

  // DISTRIC TOTAL
  ['distric', 'DISTRIC', '', 'DISTRIC', 99.95, 100.45, 97.26, 104.23, 81.82, 101.25, 90.91, 120.94, 12, 'PLATINUM'],
];

// ============================================================================
// 2. AGUSTUS (Range B41:N78)
// ============================================================================
const AGUSTUS_TUPLES: CompactRowTuple[] = [
  // SA KEDIRI
  ['sto', 'KEDIRI', 'KEDIRI', 'KDI', 100.00, 100.50, 97.92, 104.94, 100.00, 123.75, 85.71, 114.03, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'MOJOROTO', 'MJT', 100.00, 100.50, 98.33, 105.38, 100.00, 123.75, 86.15, 114.61, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'NGADILUWIH', 'NDL', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 89.47, 119.03, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'NGADILUWIH', 'SBI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'KEDIRI', '', 'KEDIRI', 100.00, 100.50, 98.27, 105.31, 100.00, 123.75, 86.46, 115.02, 12, 'PLATINUM'],

  // SA MADIUN
  ['sto', 'MADIUN', 'MADIUN 1', 'MNZ', 100.00, 100.50, 95.24, 102.07, 100.00, 123.75, 90.32, 120.16, 12, 'PLATINUM'],
  ['sto', 'MADIUN', 'MADIUN 2', 'CRB', 100.00, 100.50, 80.00, 85.74, 100.00, 123.75, 100.00, 133.03, 11, 'GOLD'],
  ['sto', 'MADIUN', 'MADIUN 3', 'MSP', 100.00, 100.50, 85.71, 91.86, 100.00, 123.75, 72.22, 96.08, 10, 'GOLD'],
  ['sto', 'MADIUN', 'MADIUN 3', 'UTR', 100.00, 100.50, 90.00, 96.45, 100.00, 123.75, 90.00, 119.73, 11, 'GOLD'],
  ['sa', 'MADIUN', '', 'MADIUN', 100.00, 100.50, 91.18, 97.71, 100.00, 123.75, 88.35, 117.53, 11, 'GOLD'],

  // SA MAGETAN
  ['sto', 'MAGETAN', 'NGAWI', 'NWI', 100.00, 100.50, 97.30, 104.27, 0.00, 0.00, 93.75, 124.72, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'NGAWI', 'WKU', 100.00, 100.50, 95.70, 102.56, 100.00, 123.75, 80.00, 106.43, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'NGAWI', 'JGO', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'NGAWI', 'KRJ', 100.00, 100.50, 83.33, 89.31, 100.00, 123.75, 71.43, 95.02, 10, 'GOLD'],
  ['sto', 'MAGETAN', 'MAGETAN', 'MGT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 90.91, 120.94, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'MAGETAN', 'GGR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 75.00, 99.77, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'MAGETAN', 'SAR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'MAGETAN', '', 'MAGETAN', 100.00, 100.50, 96.34, 103.25, 0.00, 0.00, 89.09, 118.52, 11, 'GOLD'],

  // SA NGANJUK
  ['sto', 'NGANJUK', 'NGANJUK', 'GON', 100.00, 100.50, 83.33, 89.31, 100.00, 123.75, 83.33, 110.86, 11, 'GOLD'],
  ['sto', 'NGANJUK', 'NGANJUK', 'NJK', 100.00, 100.50, 96.43, 103.34, 100.00, 123.75, 94.44, 125.64, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'NGANJUK', 'GDN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'KTS', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 95.45, 126.98, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'PRB', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'WRJ', 100.00, 100.50, 86.36, 92.56, 100.00, 123.75, 100.00, 133.03, 11, 'GOLD'],
  ['sa', 'NGANJUK', '', 'NGANJUK', 100.00, 100.50, 95.10, 101.92, 100.00, 123.75, 95.30, 126.78, 12, 'PLATINUM'],

  // SA PARE
  ['sto', 'PARE', 'GURAH', 'WAT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 88.89, 118.25, 12, 'PLATINUM'],
  ['sto', 'PARE', 'GURAH', 'GUR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'PAE', 100.00, 100.50, 95.35, 102.19, 100.00, 123.75, 93.33, 124.16, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'PPR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 105.88, 140.86, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'KAA', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'PARE', '', 'PARE', 100.00, 100.50, 98.15, 105.19, 100.00, 123.75, 95.41, 126.93, 12, 'PLATINUM'],

  // SA PONOROGO
  ['sto', 'PONOROGO', 'PONOROGO 1', 'PON', 100.00, 100.50, 96.67, 103.60, 100.00, 123.75, 87.88, 116.91, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 1', 'SMO', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 66.67, 88.69, 11, 'GOLD'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'PLG', 100.00, 100.50, 83.33, 89.31, 100.00, 123.75, 100.00, 133.03, 11, 'GOLD'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'SAT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 77.78, 103.47, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'JEN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'SLH', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'PNZ', 100.00, 100.50, 95.65, 102.51, 100.00, 123.75, 80.00, 106.43, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'LOG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 80.00, 106.43, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'PNG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 85.71, 114.03, 12, 'PLATINUM'],
  ['sa', 'PONOROGO', '', 'PONOROGO', 100.00, 100.50, 96.63, 103.56, 100.00, 123.75, 85.71, 114.03, 12, 'PLATINUM'],

  // SA TRENGGALEK
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'TRE', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'DRN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'PRI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'TRENGGALEK', '', 'TRENGGALEK', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],

  // DISTRIC TOTAL
  ['distric', 'DISTRIC', '', 'DISTRIC', 100.00, 100.50, 96.25, 103.15, 94.12, 116.47, 90.31, 120.15, 12, 'PLATINUM'],
];

// ============================================================================
// 3. JULI (Range B80:N117)
// ============================================================================
const JULI_TUPLES: CompactRowTuple[] = [
  // SA KEDIRI
  ['sto', 'KEDIRI', 'KEDIRI', 'KDI', 100.00, 100.50, 97.47, 104.46, 100.00, 123.75, 95.95, 127.64, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'MOJOROTO', 'MJT', 100.00, 100.50, 98.04, 105.07, 0.00, 0.00, 89.47, 119.03, 11, 'GOLD'],
  ['sto', 'KEDIRI', 'NGADILUWIH', 'NDL', 100.00, 100.50, 100.00, 107.17, 0.00, 0.00, 79.31, 105.51, 11, 'GOLD'],
  ['sto', 'KEDIRI', 'NGADILUWIH', 'SBI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 88.89, 118.25, 12, 'PLATINUM'],
  ['sa', 'KEDIRI', '', 'KEDIRI', 100.00, 100.50, 98.14, 105.17, 33.33, 41.25, 90.53, 120.44, 12, 'PLATINUM'],

  // SA MADIUN
  ['sto', 'MADIUN', 'MADIUN 1', 'MNZ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 93.15, 123.92, 12, 'PLATINUM'],
  ['sto', 'MADIUN', 'MADIUN 2', 'CRB', 100.00, 100.50, 90.91, 97.43, 50.00, 61.87, 91.67, 121.95, 10, 'GOLD'],
  ['sto', 'MADIUN', 'MADIUN 3', 'MSP', 100.00, 100.50, 82.35, 88.26, 100.00, 123.75, 100.00, 133.03, 11, 'GOLD'],
  ['sto', 'MADIUN', 'MADIUN 3', 'UTR', 100.00, 100.50, 90.00, 96.45, 100.00, 123.75, 112.50, 149.66, 11, 'GOLD'],
  ['sa', 'MADIUN', '', 'MADIUN', 100.00, 100.50, 91.38, 97.93, 75.00, 92.81, 95.00, 126.38, 10, 'GOLD'],

  // SA MAGETAN
  ['sto', 'MAGETAN', 'NGAWI', 'NWI', 100.00, 100.50, 87.50, 93.77, 100.00, 123.75, 92.86, 123.53, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'NGAWI', 'WKU', 100.00, 100.50, 84.85, 90.93, 100.00, 123.75, 95.59, 127.16, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'NGAWI', 'JGO', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'NGAWI', 'KRJ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 72.73, 96.75, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'MAGETAN', 'MGT', 100.00, 100.50, 92.59, 99.23, 100.00, 123.75, 100.00, 133.03, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'MAGETAN', 'GGR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 80.00, 106.43, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'MAGETAN', 'SAR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'MAGETAN', '', 'MAGETAN', 100.00, 100.50, 89.63, 96.06, 100.00, 123.75, 94.03, 125.09, 11, 'GOLD'],

  // SA NGANJUK
  ['sto', 'NGANJUK', 'NGANJUK', 'GON', 100.00, 100.50, 100.00, 107.17, 75.00, 92.81, 75.00, 99.77, 11, 'GOLD'],
  ['sto', 'NGANJUK', 'NGANJUK', 'NJK', 100.00, 100.50, 100.00, 107.17, 50.00, 61.87, 88.64, 117.91, 11, 'GOLD'],
  ['sto', 'NGANJUK', 'NGANJUK', 'GDN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'KTS', 100.00, 100.50, 95.45, 102.30, 100.00, 123.75, 105.26, 140.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'PRB', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 85.00, 113.08, 11, 'GOLD'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'WRJ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 64.71, 86.08, 11, 'GOLD'],
  ['sa', 'NGANJUK', '', 'NGANJUK', 100.00, 100.50, 99.25, 106.36, 66.67, 82.50, 87.16, 115.95, 11, 'GOLD'],

  // SA PARE
  ['sto', 'PARE', 'GURAH', 'WAT', 100.00, 100.50, 93.33, 100.03, 100.00, 123.75, 87.50, 116.40, 12, 'PLATINUM'],
  ['sto', 'PARE', 'GURAH', 'GUR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 71.43, 95.02, 11, 'GOLD'],
  ['sto', 'PARE', 'PARE', 'PAE', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 96.36, 128.19, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'PPR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'KAA', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 66.67, 88.69, 11, 'GOLD'],
  ['sa', 'PARE', '', 'PARE', 100.00, 100.50, 99.08, 106.19, 100.00, 123.75, 90.18, 119.97, 12, 'PLATINUM'],

  // SA PONOROGO
  ['sto', 'PONOROGO', 'PONOROGO 1', 'PON', 100.00, 100.50, 97.06, 104.02, 50.00, 61.87, 80.95, 107.69, 11, 'GOLD'],
  ['sto', 'PONOROGO', 'PONOROGO 1', 'SMO', 100.00, 100.50, 100.00, 107.17, 50.00, 61.87, 80.00, 106.43, 11, 'GOLD'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'PLG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 66.67, 88.69, 11, 'GOLD'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'SAT', 100.00, 100.50, 75.00, 80.38, 100.00, 123.75, 100.00, 133.03, 11, 'GOLD'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'JEN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'SLH', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 63.64, 84.66, 11, 'GOLD'],
  ['sto', 'PONOROGO', 'PACITAN', 'PNZ', 100.00, 100.50, 97.22, 104.19, 100.00, 123.75, 94.59, 125.84, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'LOG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'PNG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'PONOROGO', '', 'PONOROGO', 100.00, 100.50, 97.00, 103.95, 66.67, 82.50, 85.34, 113.54, 11, 'GOLD'],

  // SA TRENGGALEK
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'TRE', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 92.11, 122.53, 11, 'GOLD'],
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'DRN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'PRI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 75.00, 99.77, 11, 'GOLD'],
  ['sa', 'TRENGGALEK', '', 'TRENGGALEK', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 75.00, 99.77, 11, 'GOLD'],

  // DISTRIC TOTAL
  ['distric', 'DISTRIC', '', 'DISTRIC', 100.00, 100.50, 95.99, 102.88, 64.71, 80.07, 90.43, 120.29, 11, 'GOLD'],
];

// ============================================================================
// 4. OKTOBER (Range B120:N157)
// ============================================================================
const OKTOBER_TUPLES: CompactRowTuple[] = [
  // SA KEDIRI
  ['sto', 'KEDIRI', 'KEDIRI', 'KDI', 100.00, 100.50, 94.95, 101.76, 100.00, 123.75, 98.92, 131.60, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'MOJOROTO', 'MJT', 100.00, 100.50, 98.04, 105.07, 100.00, 123.75, 97.87, 130.20, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'NGADILUWIH', 'NDL', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'NGADILUWIH', 'SBI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'KEDIRI', '', 'KEDIRI', 100.00, 100.50, 96.49, 103.41, 100.00, 123.75, 98.75, 131.37, 12, 'PLATINUM'],

  // SA MADIUN
  ['sto', 'MADIUN', 'MADIUN 1', 'MNZ', 100.00, 100.50, 97.22, 104.19, 75.00, 92.81, 98.55, 131.10, 11, 'GOLD'],
  ['sto', 'MADIUN', 'MADIUN 2', 'CRB', 100.00, 100.50, 95.24, 102.07, 100.00, 123.75, 95.24, 126.70, 12, 'PLATINUM'],
  ['sto', 'MADIUN', 'MADIUN 3', 'MSP', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 118.18, 157.22, 12, 'PLATINUM'],
  ['sto', 'MADIUN', 'MADIUN 3', 'UTR', 100.00, 100.50, 92.86, 99.51, 100.00, 123.75, 93.33, 124.16, 11, 'GOLD'],
  ['sa', 'MADIUN', '', 'MADIUN', 100.00, 100.50, 96.69, 103.63, 75.00, 92.81, 99.14, 131.88, 11, 'GOLD'],

  // SA MAGETAN
  ['sto', 'MAGETAN', 'NGAWI', 'NWI', 100.00, 100.50, 90.48, 96.96, 100.00, 123.75, 100.00, 133.03, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'NGAWI', 'WKU', 100.00, 100.50, 87.50, 93.77, 100.00, 123.75, 88.89, 118.25, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'NGAWI', 'JGO', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 88.89, 118.25, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'NGAWI', 'KRJ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 75.00, 99.77, 11, 'GOLD'],
  ['sto', 'MAGETAN', 'MAGETAN', 'MGT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 88.00, 117.07, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'MAGETAN', 'GGR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'MAGETAN', 'SAR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 66.67, 88.69, 11, 'GOLD'],
  ['sa', 'MAGETAN', '', 'MAGETAN', 100.00, 100.50, 95.83, 102.70, 100.00, 123.75, 90.91, 120.94, 12, 'PLATINUM'],

  // SA NGANJUK
  ['sto', 'NGANJUK', 'NGANJUK', 'GON', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'NGANJUK', 'NJK', 100.00, 100.50, 100.00, 107.17, 50.00, 61.87, 93.88, 124.89, 11, 'GOLD'],
  ['sto', 'NGANJUK', 'NGANJUK', 'GDN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'KTS', 100.00, 100.50, 95.65, 102.51, 100.00, 123.75, 95.45, 126.98, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'PRB', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'WRJ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'NGANJUK', '', 'NGANJUK', 100.00, 100.50, 99.00, 106.10, 66.67, 82.50, 95.79, 127.43, 11, 'GOLD'],

  // SA PARE
  ['sto', 'PARE', 'GURAH', 'WAT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PARE', 'GURAH', 'GUR', 100.00, 100.50, 97.06, 104.02, 100.00, 123.75, 93.75, 124.72, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'PAE', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 103.13, 137.19, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'PPR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 95.38, 126.89, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'KAA', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'PARE', '', 'PARE', 100.00, 100.50, 99.23, 106.35, 100.00, 123.75, 97.69, 129.96, 12, 'PLATINUM'],

  // SA PONOROGO
  ['sto', 'PONOROGO', 'PONOROGO 1', 'PON', 100.00, 100.50, 94.74, 101.53, 100.00, 123.75, 92.31, 122.80, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 1', 'SMO', 100.00, 100.50, 0.00, 0.00, 50.00, 61.87, 100.00, 133.03, 10, 'GOLD'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'PLG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 83.33, 110.86, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'SAT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'JEN', 100.00, 100.50, 90.00, 96.45, 100.00, 123.75, 100.00, 133.03, 11, 'GOLD'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'SLH', 100.00, 100.50, 93.75, 100.47, 100.00, 123.75, 114.29, 152.04, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'PNZ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 96.00, 127.71, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'LOG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'PNG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'PONOROGO', '', 'PONOROGO', 100.00, 100.50, 95.50, 102.34, 83.33, 103.12, 97.20, 129.30, 12, 'PLATINUM'],

  // SA TRENGGALEK
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'TRE', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'DRN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'PRI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'TRENGGALEK', '', 'TRENGGALEK', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],

  // DISTRIC TOTAL
  ['distric', 'DISTRIC', '', 'DISTRIC', 100.00, 100.50, 97.30, 104.28, 83.33, 103.12, 97.23, 129.34, 12, 'PLATINUM'],
];

// ============================================================================
// 5. NOVEMBER (Range B159:N196)
// ============================================================================
const NOVEMBER_TUPLES: CompactRowTuple[] = [
  // SA KEDIRI
  ['sto', 'KEDIRI', 'KEDIRI', 'KDI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 101.05, 134.43, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'MOJOROTO', 'MJT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 102.04, 135.75, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'NGADILUWIH', 'NDL', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 92.31, 122.80, 12, 'PLATINUM'],
  ['sto', 'KEDIRI', 'NGADILUWIH', 'SBI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'KEDIRI', '', 'KEDIRI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.61, 133.84, 12, 'PLATINUM'],

  // SA MADIUN
  ['sto', 'MADIUN', 'MADIUN 1', 'MNZ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 98.57, 131.13, 12, 'PLATINUM'],
  ['sto', 'MADIUN', 'MADIUN 2', 'CRB', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 95.24, 126.70, 12, 'PLATINUM'],
  ['sto', 'MADIUN', 'MADIUN 3', 'MSP', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 116.67, 155.20, 12, 'PLATINUM'],
  ['sto', 'MADIUN', 'MADIUN 3', 'UTR', 100.00, 100.50, 100.00, 107.17, 0.00, 0.00, 100.00, 133.03, 11, 'GOLD'],
  ['sa', 'MADIUN', '', 'MADIUN', 100.00, 100.50, 100.00, 107.17, 66.67, 82.50, 100.00, 133.03, 11, 'GOLD'],

  // SA MAGETAN
  ['sto', 'MAGETAN', 'NGAWI', 'NWI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'NGAWI', 'WKU', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'NGAWI', 'JGO', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 83.33, 110.86, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'NGAWI', 'KRJ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'MAGETAN', 'MGT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 92.00, 122.39, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'MAGETAN', 'GGR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'MAGETAN', 'MAGETAN', 'SAR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'MAGETAN', '', 'MAGETAN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 94.87, 126.21, 12, 'PLATINUM'],

  // SA NGANJUK
  ['sto', 'NGANJUK', 'NGANJUK', 'GON', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'NGANJUK', 'NJK', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 97.96, 130.32, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'NGANJUK', 'GDN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'KTS', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'PRB', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'NGANJUK', 'WARUJAYENG', 'WRJ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'NGANJUK', '', 'NGANJUK', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 98.95, 131.63, 12, 'PLATINUM'],

  // SA PARE
  ['sto', 'PARE', 'GURAH', 'WAT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PARE', 'GURAH', 'GUR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 103.13, 137.19, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'PAE', 100.00, 100.50, 100.00, 107.17, 0.00, 0.00, 100.00, 133.03, 11, 'GOLD'],
  ['sto', 'PARE', 'PARE', 'PPR', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PARE', 'PARE', 'KAA', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 85.71, 114.03, 12, 'PLATINUM'],
  ['sa', 'PARE', '', 'PARE', 100.00, 100.50, 100.00, 107.17, 0.00, 0.00, 100.00, 133.03, 11, 'GOLD'],

  // SA PONOROGO
  ['sto', 'PONOROGO', 'PONOROGO 1', 'PON', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 97.37, 129.53, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 1', 'SMO', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'PLG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'SAT', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'JEN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PONOROGO 2', 'SLH', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 114.29, 152.04, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'PNZ', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'LOG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'PONOROGO', 'PACITAN', 'PNG', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'PONOROGO', '', 'PONOROGO', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.93, 134.26, 12, 'PLATINUM'],

  // SA TRENGGALEK
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'TRE', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 96.67, 128.60, 12, 'PLATINUM'],
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'DRN', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sto', 'TRENGGALEK', 'TRENGGALEK', 'PRI', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 100.00, 133.03, 12, 'PLATINUM'],
  ['sa', 'TRENGGALEK', '', 'TRENGGALEK', 100.00, 100.50, 100.00, 107.17, 100.00, 123.75, 97.37, 129.53, 12, 'PLATINUM'],

  // DISTRIC TOTAL
  ['distric', 'DISTRIC', '', 'DISTRIC', 100.00, 100.50, 100.00, 107.17, 71.43, 88.39, 99.45, 132.31, 11, 'GOLD'],
];

function createMonthDataset(
  month: PiLatenMonth,
  monthLabel: string,
  lastUpdated: string,
  tuples: CompactRowTuple[]
): PiLatenMonthDataset {
  const rows = buildRows(month.toLowerCase(), tuples);
  const stoRows = rows.filter((r) => r.rowType === 'sto');
  const saRows = rows.filter((r) => r.rowType === 'sa');
  const districRow = rows.find((r) => r.rowType === 'distric') || rows[rows.length - 1];

  const sortedSa = [...saRows].sort((a, b) => b.avgAch - a.avgAch);
  const topSa = sortedSa[0];
  const lowestSa = sortedSa[sortedSa.length - 1];

  return {
    month,
    monthLabel,
    range: PI_LATEN_SPREADSHEET_CONFIG.ranges[month],
    title: `PERFORMANSI KPI PI LATEN ASSURANCE — ${month}`,
    spreadsheetId: PI_LATEN_SPREADSHEET_CONFIG.spreadsheetId,
    sheetName: PI_LATEN_SPREADSHEET_CONFIG.sheetName,
    gid: PI_LATEN_SPREADSHEET_CONFIG.gid,
    imageUrl: PI_LATEN_SPREADSHEET_CONFIG.localImages[month],
    remoteImageUrl: PI_LATEN_SPREADSHEET_CONFIG.remoteImages[month],
    sheetDirectUrl: PI_LATEN_SPREADSHEET_CONFIG.editUrl,
    lastUpdated,
    indicators: PI_LATEN_INDICATORS,
    rows,
    stoRows,
    saRows,
    districRow,
    summary: {
      districStar: districRow.star,
      districKelasPi: districRow.kelasPi,
      districAvgAch: districRow.avgAch,
      districAvgReal: districRow.avgReal,
      totalSto: stoRows.length,
      platinumStoCount: stoRows.filter((r) => r.kelasPi === 'PLATINUM').length,
      goldStoCount: stoRows.filter((r) => r.kelasPi === 'GOLD').length,
      totalSa: saRows.length,
      platinumSaCount: saRows.filter((r) => r.kelasPi === 'PLATINUM').length,
      goldSaCount: saRows.filter((r) => r.kelasPi === 'GOLD').length,
      topSaName: topSa?.saCode || 'KEDIRI',
      topSaAch: topSa?.avgAch || 117.13,
      lowestSaName: lowestSa?.saCode || 'PONOROGO',
      lowestSaAch: lowestSa?.avgAch || 105.98,
    },
  };
}

export const PI_LATEN_DATASETS: Record<PiLatenMonth, PiLatenMonthDataset> = {
  NOVEMBER: createMonthDataset('NOVEMBER', 'November 2026', '02/12/2026 12:11 WIB', NOVEMBER_TUPLES),
  OKTOBER: createMonthDataset('OKTOBER', 'Oktober 2026', '02/11/2026 09:00 WIB', OKTOBER_TUPLES),
  SEPTEMBER: createMonthDataset('SEPTEMBER', 'September 2026', '07/10/2026 09:00 WIB', SEPTEMBER_TUPLES),
  AGUSTUS: createMonthDataset('AGUSTUS', 'Agustus 2026', '02/09/2026 14:00 WIB', AGUSTUS_TUPLES),
  JULI: createMonthDataset('JULI', 'Juli 2026', '02/08/2026 10:30 WIB', JULI_TUPLES),
};
