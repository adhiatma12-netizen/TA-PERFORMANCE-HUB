export type PiLatenMonth = 'NOVEMBER' | 'OKTOBER' | 'SEPTEMBER' | 'AGUSTUS' | 'JULI';

export type PiLatenCategory = 'EBIS' | 'MBB' | 'FBB';

export type PiLatenClass = 'PLATINUM' | 'GOLD' | 'SILVER' | 'BRONZE';

export interface PiLatenIndicatorSpec {
  no: number;
  code:
    | 'assuranceGuaranteeHsi'
    | 'minStockNteEbis'
    | 'underspecDatin'
    | 'ttrK3Datin72h'
    | 'ttdWifi'
    | 'mttriPremium'
    | 'mttriCritical'
    | 'latencyRanToCore'
    | 'ttrComply36h'
    | 'ttiCompliance'
    | 'ttrFfgCompliance'
    | 'psReRatio';
  name: string;
  shortName: string;
  category: PiLatenCategory;
  target: number;
  targetDisplay: string;
  unit: string;
}

export interface PiLatenMetricPair {
  real: number;
  ach: number;
  realDisplay: string;
  achDisplay: string;
}

export interface PiLatenRow {
  id: string;
  rowIndex: number;
  rowType: 'sto' | 'sa' | 'distric';
  serviceArea: string; // Parent SA e.g. 'KEDIRI', 'MADIUN', 'MAGETAN', 'NGANJUK', 'PARE', 'PONOROGO', 'TRENGGALEK', 'DISTRIC'
  sektor: string; // Column B in table (empty string for SA subtotal & DISTRIC rows in September)
  saCode: string; // Column C in table (e.g. 'KDI', 'MJT', or 'KEDIRI' for SA subtotal, 'DISTRIC' for total)
  assuranceGuaranteeHsi: PiLatenMetricPair;
  minStockNteEbis: PiLatenMetricPair;
  underspecDatin: PiLatenMetricPair;
  ttrK3Datin72h: PiLatenMetricPair;
  ttdWifi: PiLatenMetricPair;
  mttriPremium: PiLatenMetricPair;
  mttriCritical: PiLatenMetricPair;
  latencyRanToCore: PiLatenMetricPair;
  ttrComply36h: PiLatenMetricPair;
  ttiCompliance: PiLatenMetricPair;
  ttrFfgCompliance: PiLatenMetricPair;
  psReRatio: PiLatenMetricPair;
  star: number;
  kelasPi: PiLatenClass;
  avgReal: number;
  avgAch: number;
}

export interface PiLatenMonthDataset {
  month: PiLatenMonth;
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
  indicators: PiLatenIndicatorSpec[];
  rows: PiLatenRow[];
  stoRows: PiLatenRow[];
  saRows: PiLatenRow[];
  districRow: PiLatenRow;
  summary: {
    districStar: number;
    districKelasPi: PiLatenClass;
    districAvgAch: number;
    districAvgReal: number;
    totalSto: number;
    platinumStoCount: number;
    goldStoCount: number;
    totalSa: number;
    platinumSaCount: number;
    goldSaCount: number;
    topSaName: string;
    topSaAch: number;
    lowestSaName: string;
    lowestSaAch: number;
  };
}
