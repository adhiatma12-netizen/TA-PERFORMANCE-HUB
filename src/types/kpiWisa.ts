export type WisaMonth = 'NOVEMBER' | 'OKTOBER' | 'SEPTEMBER';

export type WisaCategory = 'ASR' | 'FFM';

export interface WisaIndicatorSpec {
  no: number;
  code:
    | 'assuranceGuarantee'
    | 'serviceAvailability'
    | 'ttrc3JamDiamond'
    | 'ttrc6JamPlatinum'
    | 'ttrc12JamGold'
    | 'ttrc24JamReg'
    | 'ttrc3JamManja'
    | 'ttic3x24Jam'
    | 'ffgIh'
    | 'ttrFfgIh';
  name: string;
  shortName: string;
  category: WisaCategory;
  target: number;
  targetDisplay: string;
  unit: string;
}

export interface WisaMetricPair {
  real: number;
  ach: number;
  realDisplay: string;
  achDisplay: string;
}

export interface WisaRow {
  id: string;
  rowIndex: number;
  rowType: 'sto' | 'sa' | 'distric';
  serviceArea: string; // Parent SA: 'KEDIRI' | 'MADIUN' | 'MAGETAN' | 'NGANJUK' | 'PARE' | 'PONOROGO' | 'TRENGGALEK' | 'DISTRIC'
  sektor: string; // Column B (empty string for SA subtotal & DISTRIC rows)
  saCode: string; // Column C (e.g. 'KDI', 'MJT', or 'KEDIRI' for SA subtotal, 'DISTRIC' for total)
  assuranceGuarantee: WisaMetricPair;
  serviceAvailability: WisaMetricPair;
  ttrc3JamDiamond: WisaMetricPair;
  ttrc6JamPlatinum: WisaMetricPair;
  ttrc12JamGold: WisaMetricPair;
  ttrc24JamReg: WisaMetricPair;
  ttrc3JamManja: WisaMetricPair;
  ttic3x24Jam: WisaMetricPair;
  ffgIh: WisaMetricPair;
  ttrFfgIh: WisaMetricPair;
  complyCount: number; // Number of indicators with ach >= 100 (out of 10)
  avgReal: number;
  avgAch: number;
}

export interface WisaMonthDataset {
  month: WisaMonth;
  monthLabel: string;
  range: string;
  title: string;
  spreadsheetId: string;
  sheetName: string;
  gid: string;
  imageUrl: string;
  remoteImageUrl: string;
  sheetDirectUrl: string;
  lastUpdated: string;
  indicators: WisaIndicatorSpec[];
  rows: WisaRow[];
  stoRows: WisaRow[];
  saRows: WisaRow[];
  districRow: WisaRow;
  summary: {
    districAvgAch: number;
    districAvgReal: number;
    districComplyCount: number;
    totalSto: number;
    fullComplyStoCount: number; // 10/10 indicators >= 100%
    underTargetStoCount: number; // < 10/10 indicators
    totalSa: number;
    fullComplySaCount: number;
    topSaName: string;
    topSaAch: number;
    lowestSaName: string;
    lowestSaAch: number;
  };
}
