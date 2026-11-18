export type ImbalJasaDetailMonth =
  | 'NOVEMBER'
  | 'OKTOBER'
  | 'SEPTEMBER'
  | 'AGUSTUS'
  | 'JULI'
  | 'JUNI'
  | 'MEI';

export interface ImbalJasaDetailTargets {
  asgar: number;
  serviceAvailability: number;
  ttr24hNonHvc: number;
  ttr3hDiamond: number;
  ttr3hManja: number;
  ttr6hPlatinum: number;
  ttr12hGold: number;
  outstandingSaldoLabel: string;
  outstandingSaldoBranchMax: number;
  outstandingSaldoSectorPinkMin: number;
  valinsDc: number;
  valinsVisit: number;
  ttrCompSqm4h: number;
  unspecNonWarranty: number;
  closedSqm: number;
  sccInet: number;
  cekFungsiSplicer: number;
  jumlahArcCount: number;
  rasioInuseToInstock: number;
}

export interface ImbalJasaDetailSectorRow {
  serviceArea: 'MADIUN' | 'PONOROGO' | 'MAGETAN' | 'KEDIRI' | 'PARE' | 'NGANJUK' | 'TRENGGALEK';
  sektor: string;
  asgar: number;
  serviceAvailability: number;
  ttr24hNonHvc: number;
  ttr3hDiamond: number;
  ttr3hManja: number;
  ttr6hPlatinum: number;
  ttr12hGold: number;
  outstandingSaldo: number;
  valinsDc: number;
  valinsVisit: number;
  ttrCompSqm4h: number;
  unspecNonWarranty: number | 'Z';
  closedSqm: number;
  sccInet: number;
  cekFungsiSplicer: number;
  jumlahArcCount: number;
  rasioInuseToInstock: number;
  perf: number;
  rank: number;
}

export interface ImbalJasaDetailBranchRow {
  asgar: number;
  serviceAvailability: number;
  ttr24hNonHvc: number;
  ttr3hDiamond: number;
  ttr3hManja: number;
  ttr6hPlatinum: number;
  ttr12hGold: number;
  outstandingSaldo: number;
  valinsDc: number;
  valinsVisit: number;
  ttrCompSqm4h: number;
  unspecNonWarranty: number;
  closedSqm: number;
  sccInet: number;
  cekFungsiSplicer: number;
  jumlahArcCount: number;
  rasioInuseToInstock: number;
  perf: number;
}

export interface ImbalJasaDetailMonthDataset {
  month: ImbalJasaDetailMonth;
  monthLabel: string;
  range: string;
  timestampLabel: string;
  imageUrl: string;
  targets: ImbalJasaDetailTargets;
  rows: ImbalJasaDetailSectorRow[];
  branchRow: ImbalJasaDetailBranchRow;
}

export const IMBAL_JASA_SA_ORDER: ImbalJasaDetailSectorRow['serviceArea'][] = [
  'MADIUN',
  'PONOROGO',
  'MAGETAN',
  'KEDIRI',
  'PARE',
  'NGANJUK',
  'TRENGGALEK',
];

export const IMBAL_JASA_DETAIL_MONTH_OPTIONS: {
  value: ImbalJasaDetailMonth;
  label: string;
  range: string;
}[] = [
  { value: 'NOVEMBER', label: 'NOVEMBER 2026', range: 'B141:O162' },
  { value: 'OKTOBER', label: 'OKTOBER 2026', range: 'B118:O139' },
  { value: 'SEPTEMBER', label: 'SEPTEMBER 2026', range: 'B3:O24' },
  { value: 'AGUSTUS', label: 'AGUSTUS 2026', range: 'B26:O47' },
  { value: 'JULI', label: 'JULI 2026', range: 'B49:O70' },
  { value: 'JUNI', label: 'JUNI 2026', range: 'B72:O93' },
  { value: 'MEI', label: 'MEI 2026', range: 'B95:O116' },
];

export const IMBAL_JASA_DETAIL_DATASETS: Record<
  ImbalJasaDetailMonth,
  ImbalJasaDetailMonthDataset
> = {
  NOVEMBER: {
    month: 'NOVEMBER',
    monthLabel: 'NOVEMBER 2026',
    range: 'B141:O162',
    timestampLabel: '18/11/2026 14:39',
    imageUrl: '/images/imbal-jasa/imbal_jasa_november.png',
    targets: {
      asgar: 91.71,
      serviceAvailability: 98.52,
      ttr24hNonHvc: 96.20,
      ttr3hDiamond: 95.25,
      ttr3hManja: 94.79,
      ttr6hPlatinum: 95.00,
      ttr12hGold: 83.00,
      outstandingSaldoLabel: '10 (BRANCH)',
      outstandingSaldoBranchMax: 10,
      outstandingSaldoSectorPinkMin: 1,
      valinsDc: 95.00,
      valinsVisit: 93.64,
      ttrCompSqm4h: 47.00,
      unspecNonWarranty: 0.10,
      closedSqm: 70.00,
      sccInet: 70.00,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 75.00,
    },
    rows: [
      { serviceArea: 'MADIUN', sektor: 'MADIUN 1', asgar: 92.64, serviceAvailability: 96.56, ttr24hNonHvc: 95.45, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 87.68, outstandingSaldo: 3, valinsDc: 92.74, valinsVisit: 98.92, ttrCompSqm4h: 65.71, unspecNonWarranty: 0.07, closedSqm: 85.19, sccInet: 91.67, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 97.04, rank: 10 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 2', asgar: 92.11, serviceAvailability: 96.52, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 92.86, ttr6hPlatinum: 100.00, ttr12hGold: 83.87, outstandingSaldo: 1, valinsDc: 95.12, valinsVisit: 99.59, ttrCompSqm4h: 66.67, unspecNonWarranty: 0.04, closedSqm: 90.91, sccInet: 88.24, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 95.63, rank: 11 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 3', asgar: 90.23, serviceAvailability: 94.09, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 96.97, ttr6hPlatinum: 100.00, ttr12hGold: 98.13, outstandingSaldo: 1, valinsDc: 95.08, valinsVisit: 97.41, ttrCompSqm4h: 38.46, unspecNonWarranty: 0.00, closedSqm: 75.00, sccInet: 100.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 94.93, rank: 12 },
      { serviceArea: 'PONOROGO', sektor: 'PACITAN', asgar: 88.57, serviceAvailability: 96.07, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 93.83, outstandingSaldo: 1, valinsDc: 94.01, valinsVisit: 95.12, ttrCompSqm4h: 21.43, unspecNonWarranty: 0.11, closedSqm: 66.67, sccInet: 82.61, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 92.86, rank: 13 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 1', asgar: 79.03, serviceAvailability: 95.71, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 88.24, outstandingSaldo: 2, valinsDc: 95.70, valinsVisit: 96.62, ttrCompSqm4h: 41.18, unspecNonWarranty: 'Z', closedSqm: 52.63, sccInet: 75.19, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 92.37, rank: 15 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 2', asgar: 89.87, serviceAvailability: 96.67, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 92.59, outstandingSaldo: 0, valinsDc: 96.50, valinsVisit: 98.17, ttrCompSqm4h: 25.00, unspecNonWarranty: 0.04, closedSqm: 66.67, sccInet: 84.85, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 97.86, rank: 9 },
      { serviceArea: 'MAGETAN', sektor: 'MAGETAN', asgar: 93.98, serviceAvailability: 97.68, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 93.75, ttr6hPlatinum: 100.00, ttr12hGold: 77.55, outstandingSaldo: 1, valinsDc: 94.81, valinsVisit: 100.00, ttrCompSqm4h: 53.85, unspecNonWarranty: 0.24, closedSqm: 88.89, sccInet: 90.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 92.81, rank: 14 },
      { serviceArea: 'MAGETAN', sektor: 'NGAWI', asgar: 82.23, serviceAvailability: 95.27, ttr24hNonHvc: 95.24, ttr3hDiamond: 100.00, ttr3hManja: 93.33, ttr6hPlatinum: 100.00, ttr12hGold: 81.50, outstandingSaldo: 3, valinsDc: 95.02, valinsVisit: 98.02, ttrCompSqm4h: 26.67, unspecNonWarranty: 0.30, closedSqm: 42.86, sccInet: 83.23, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 88.61, rank: 16 },
      { serviceArea: 'KEDIRI', sektor: 'KEDIRI', asgar: 92.94, serviceAvailability: 96.26, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 97.14, outstandingSaldo: 1, valinsDc: 97.83, valinsVisit: 99.28, ttrCompSqm4h: 53.33, unspecNonWarranty: 0.07, closedSqm: 72.41, sccInet: 95.49, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.82, rank: 5 },
      { serviceArea: 'KEDIRI', sektor: 'MOJOROTO', asgar: 96.63, serviceAvailability: 96.73, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 98.33, outstandingSaldo: 0, valinsDc: 98.86, valinsVisit: 99.46, ttrCompSqm4h: 55.56, unspecNonWarranty: 0.00, closedSqm: 100.00, sccInet: 100.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.85, rank: 4 },
      { serviceArea: 'KEDIRI', sektor: 'NGADILUWIH', asgar: 96.69, serviceAvailability: 95.93, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 0, valinsDc: 99.13, valinsVisit: 98.39, ttrCompSqm4h: 87.50, unspecNonWarranty: 0.00, closedSqm: 83.33, sccInet: 100.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.79, rank: 7 },
      { serviceArea: 'PARE', sektor: 'GURAH', asgar: 97.59, serviceAvailability: 97.14, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 94.29, outstandingSaldo: 0, valinsDc: 98.36, valinsVisit: 100.00, ttrCompSqm4h: 100.00, unspecNonWarranty: 0.00, closedSqm: 71.43, sccInet: 97.14, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.89, rank: 3 },
      { serviceArea: 'PARE', sektor: 'PARE', asgar: 96.81, serviceAvailability: 97.20, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 1, valinsDc: 98.65, valinsVisit: 50.00, ttrCompSqm4h: 76.47, unspecNonWarranty: 0.00, closedSqm: 96.43, sccInet: 100.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 98.49, rank: 8 },
      { serviceArea: 'NGANJUK', sektor: 'NGANJUK', asgar: 95.20, serviceAvailability: 97.28, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 95.79, outstandingSaldo: 0, valinsDc: 98.69, valinsVisit: 99.68, ttrCompSqm4h: 51.22, unspecNonWarranty: 0.00, closedSqm: 94.23, sccInet: 95.79, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.90, rank: 2 },
      { serviceArea: 'NGANJUK', sektor: 'WARUJAYENG', asgar: 98.96, serviceAvailability: 96.70, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 94.44, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 0, valinsDc: 98.83, valinsVisit: 99.75, ttrCompSqm4h: 80.00, unspecNonWarranty: 0.02, closedSqm: 94.74, sccInet: 92.06, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.82, rank: 6 },
      { serviceArea: 'TRENGGALEK', sektor: 'TRENGGALEK', asgar: 94.59, serviceAvailability: 99.08, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 0, valinsDc: 98.40, valinsVisit: 98.77, ttrCompSqm4h: 75.00, unspecNonWarranty: 0.00, closedSqm: 100.00, sccInet: 88.89, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 100.00, rank: 1 },
    ],
    branchRow: {
      asgar: 91.23,
      serviceAvailability: 96.53,
      ttr24hNonHvc: 98.70,
      ttr3hDiamond: 100.00,
      ttr3hManja: 97.93,
      ttr6hPlatinum: 100.00,
      ttr12hGold: 92.37,
      outstandingSaldo: 14,
      valinsDc: 96.69,
      valinsVisit: 90.53,
      ttrCompSqm4h: 50.93,
      unspecNonWarranty: 0.08,
      closedSqm: 77.34,
      sccInet: 90.71,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 100.00,
      perf: 98.54,
    },
  },
  OKTOBER: {
    month: 'OKTOBER',
    monthLabel: 'OKTOBER 2026',
    range: 'B118:O139',
    timestampLabel: '30/10/2026 10:39',
    imageUrl: '/images/imbal-jasa/imbal_jasa_oktober.png',
    targets: {
      asgar: 91.71,
      serviceAvailability: 98.52,
      ttr24hNonHvc: 93.60,
      ttr3hDiamond: 95.25,
      ttr3hManja: 94.79,
      ttr6hPlatinum: 95.00,
      ttr12hGold: 83.00,
      outstandingSaldoLabel: '11 (BRANCH)',
      outstandingSaldoBranchMax: 11,
      outstandingSaldoSectorPinkMin: 1,
      valinsDc: 95.00,
      valinsVisit: 92.27,
      ttrCompSqm4h: 47.00,
      unspecNonWarranty: 0.10,
      closedSqm: 70.00,
      sccInet: 70.00,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 75.00,
    },
    rows: [
      { serviceArea: 'MADIUN', sektor: 'MADIUN 1', asgar: 93.16, serviceAvailability: 97.21, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 95.65, ttr6hPlatinum: 100.00, ttr12hGold: 87.50, outstandingSaldo: 3, valinsDc: 92.75, valinsVisit: 98.99, ttrCompSqm4h: 52.13, unspecNonWarranty: 0.16, closedSqm: 77.27, sccInet: 84.07, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 94.99, rank: 11 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 2', asgar: 93.26, serviceAvailability: 96.18, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 75.32, outstandingSaldo: 1, valinsDc: 95.27, valinsVisit: 100.00, ttrCompSqm4h: 66.67, unspecNonWarranty: 0.00, closedSqm: 60.00, sccInet: 91.07, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 93.93, rank: 13 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 3', asgar: 84.46, serviceAvailability: 95.43, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 86.63, outstandingSaldo: 2, valinsDc: 94.59, valinsVisit: 100.00, ttrCompSqm4h: 58.06, unspecNonWarranty: 0.05, closedSqm: 80.00, sccInet: 96.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 94.94, rank: 12 },
      { serviceArea: 'PONOROGO', sektor: 'PACITAN', asgar: 84.53, serviceAvailability: 96.55, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 96.67, ttr6hPlatinum: 100.00, ttr12hGold: 85.00, outstandingSaldo: 2, valinsDc: 93.83, valinsVisit: 90.32, ttrCompSqm4h: 72.73, unspecNonWarranty: 0.07, closedSqm: 82.35, sccInet: 90.98, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 96.96, rank: 8 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 1', asgar: 85.65, serviceAvailability: 96.31, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 97.22, ttr6hPlatinum: 100.00, ttr12hGold: 78.53, outstandingSaldo: 3, valinsDc: 95.51, valinsVisit: 91.11, ttrCompSqm4h: 32.50, unspecNonWarranty: 'Z', closedSqm: 29.63, sccInet: 91.06, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 87.31, rank: 16 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 2', asgar: 88.41, serviceAvailability: 96.96, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 85.45, outstandingSaldo: 1, valinsDc: 96.53, valinsVisit: 94.27, ttrCompSqm4h: 70.00, unspecNonWarranty: 0.08, closedSqm: 50.00, sccInet: 73.47, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 93.23, rank: 14 },
      { serviceArea: 'MAGETAN', sektor: 'MAGETAN', asgar: 95.24, serviceAvailability: 98.17, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 92.11, outstandingSaldo: 1, valinsDc: 94.75, valinsVisit: 99.22, ttrCompSqm4h: 66.67, unspecNonWarranty: 0.07, closedSqm: 92.59, sccInet: 96.49, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.96, rank: 2 },
      { serviceArea: 'MAGETAN', sektor: 'NGAWI', asgar: 82.72, serviceAvailability: 97.23, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 80.00, ttr12hGold: 89.60, outstandingSaldo: 3, valinsDc: 95.12, valinsVisit: 98.81, ttrCompSqm4h: 37.65, unspecNonWarranty: 0.15, closedSqm: 50.00, sccInet: 83.20, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 91.52, rank: 15 },
      { serviceArea: 'KEDIRI', sektor: 'KEDIRI', asgar: 92.44, serviceAvailability: 97.34, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 98.42, outstandingSaldo: 2, valinsDc: 97.88, valinsVisit: 99.42, ttrCompSqm4h: 68.75, unspecNonWarranty: 0.01, closedSqm: 84.48, sccInet: 97.10, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 97.90, rank: 7 },
      { serviceArea: 'KEDIRI', sektor: 'MOJOROTO', asgar: 95.39, serviceAvailability: 97.11, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 85.71, ttr12hGold: 99.15, outstandingSaldo: 1, valinsDc: 98.98, valinsVisit: 99.89, ttrCompSqm4h: 85.71, unspecNonWarranty: 0.00, closedSqm: 88.89, sccInet: 97.03, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.10, rank: 6 },
      { serviceArea: 'KEDIRI', sektor: 'NGADILUWIH', asgar: 95.24, serviceAvailability: 96.36, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 1, valinsDc: 99.19, valinsVisit: 100.00, ttrCompSqm4h: 88.89, unspecNonWarranty: 0.00, closedSqm: 95.45, sccInet: 94.29, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 95.82, rank: 10 },
      { serviceArea: 'PARE', sektor: 'GURAH', asgar: 90.77, serviceAvailability: 97.64, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 90.91, outstandingSaldo: 1, valinsDc: 98.38, valinsVisit: 100.00, ttrCompSqm4h: 91.67, unspecNonWarranty: 0.00, closedSqm: 81.82, sccInet: 100.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 95.83, rank: 9 },
      { serviceArea: 'PARE', sektor: 'PARE', asgar: 94.63, serviceAvailability: 97.69, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 97.27, outstandingSaldo: 1, valinsDc: 98.59, valinsVisit: 99.89, ttrCompSqm4h: 75.76, unspecNonWarranty: 0.00, closedSqm: 98.25, sccInet: 95.45, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.93, rank: 3 },
      { serviceArea: 'NGANJUK', sektor: 'NGANJUK', asgar: 91.63, serviceAvailability: 97.49, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 97.44, ttr6hPlatinum: 100.00, ttr12hGold: 96.10, outstandingSaldo: 1, valinsDc: 98.72, valinsVisit: 100.00, ttrCompSqm4h: 80.30, unspecNonWarranty: 0.06, closedSqm: 87.50, sccInet: 94.74, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.91, rank: 4 },
      { serviceArea: 'NGANJUK', sektor: 'WARUJAYENG', asgar: 97.27, serviceAvailability: 96.73, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 95.28, outstandingSaldo: 1, valinsDc: 98.86, valinsVisit: 100.00, ttrCompSqm4h: 73.91, unspecNonWarranty: 0.02, closedSqm: 96.36, sccInet: 95.83, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.85, rank: 5 },
      { serviceArea: 'TRENGGALEK', sektor: 'TRENGGALEK', asgar: 95.24, serviceAvailability: 99.44, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 0, valinsDc: 98.52, valinsVisit: 98.99, ttrCompSqm4h: 79.07, unspecNonWarranty: 0.00, closedSqm: 92.31, sccInet: 100.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 100.00, rank: 1 },
    ],
    branchRow: {
      asgar: 90.61,
      serviceAvailability: 97.17,
      ttr24hNonHvc: 100.00,
      ttr3hDiamond: 100.00,
      ttr3hManja: 98.72,
      ttr6hPlatinum: 97.37,
      ttr12hGold: 90.44,
      outstandingSaldo: 22,
      valinsDc: 96.67,
      valinsVisit: 98.73,
      ttrCompSqm4h: 63.65,
      unspecNonWarranty: 0.06,
      closedSqm: 81.21,
      sccInet: 92.28,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 100.00,
      perf: 97.77,
    },
  },

  SEPTEMBER: {
    month: 'SEPTEMBER',
    monthLabel: 'SEPTEMBER 2026',
    range: 'B3:O24',
    timestampLabel: '9/18/2026 11:30',
    imageUrl: '/images/imbal-jasa/imbal_jasa_september.png',
    targets: {
      asgar: 91.71,
      serviceAvailability: 98.52,
      ttr24hNonHvc: 91.10,
      ttr3hDiamond: 95.25,
      ttr3hManja: 94.79,
      ttr6hPlatinum: 95.00,
      ttr12hGold: 83.00,
      outstandingSaldoLabel: '12 (BRANCH)',
      outstandingSaldoBranchMax: 14,
      outstandingSaldoSectorPinkMin: 2,
      valinsDc: 95.00,
      valinsVisit: 90.91,
      ttrCompSqm4h: 47.00,
      unspecNonWarranty: 0.10,
      closedSqm: 70.00,
      sccInet: 70.00,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 70.00,
    },
    rows: [
      { serviceArea: 'MADIUN', sektor: 'MADIUN 1', asgar: 89.62, serviceAvailability: 96.49, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 97.67, ttr6hPlatinum: 100.00, ttr12hGold: 92.16, outstandingSaldo: 2, valinsDc: 95.88, valinsVisit: 98.39, ttrCompSqm4h: 70.97, unspecNonWarranty: 0.00, closedSqm: 75.00, sccInet: 93.69, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 94.61, rank: 10 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 2', asgar: 94.12, serviceAvailability: 97.05, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 91.67, outstandingSaldo: 0, valinsDc: 96.52, valinsVisit: 99.01, ttrCompSqm4h: 75.00, unspecNonWarranty: 0.13, closedSqm: 100.00, sccInet: 93.02, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 95.65, rank: 8 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 3', asgar: 90.12, serviceAvailability: 94.75, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 96.67, ttr6hPlatinum: 100.00, ttr12hGold: 90.40, outstandingSaldo: 2, valinsDc: 95.59, valinsVisit: 99.06, ttrCompSqm4h: 62.79, unspecNonWarranty: 0.16, closedSqm: 85.71, sccInet: 91.11, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 93.37, rank: 12 },
      { serviceArea: 'PONOROGO', sektor: 'PACITAN', asgar: 86.15, serviceAvailability: 96.44, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 94.44, ttr6hPlatinum: 100.00, ttr12hGold: 83.10, outstandingSaldo: 1, valinsDc: 95.90, valinsVisit: 95.77, ttrCompSqm4h: 65.63, unspecNonWarranty: 0.02, closedSqm: 28.57, sccInet: 84.27, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 91.45, rank: 14 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 1', asgar: 84.73, serviceAvailability: 95.86, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 80.73, outstandingSaldo: 2, valinsDc: 96.99, valinsVisit: 96.39, ttrCompSqm4h: 72.22, unspecNonWarranty: 0.14, closedSqm: 54.55, sccInet: 92.11, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 90.48, rank: 15 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 2', asgar: 86.08, serviceAvailability: 96.65, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 86.67, ttr6hPlatinum: 100.00, ttr12hGold: 83.72, outstandingSaldo: 1, valinsDc: 97.55, valinsVisit: 95.88, ttrCompSqm4h: 36.36, unspecNonWarranty: 0.04, closedSqm: 50.00, sccInet: 79.17, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 88.41, rank: 16 },
      { serviceArea: 'MAGETAN', sektor: 'MAGETAN', asgar: 90.48, serviceAvailability: 97.23, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 85.71, outstandingSaldo: 1, valinsDc: 97.04, valinsVisit: 100.00, ttrCompSqm4h: 65.38, unspecNonWarranty: 0.03, closedSqm: 81.82, sccInet: 96.15, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 96.76, rank: 6 },
      { serviceArea: 'MAGETAN', sektor: 'NGAWI', asgar: 85.45, serviceAvailability: 97.18, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 89.80, outstandingSaldo: 1, valinsDc: 96.46, valinsVisit: 98.51, ttrCompSqm4h: 67.57, unspecNonWarranty: 0.10, closedSqm: 56.00, sccInet: 91.35, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 94.33, rank: 11 },
      { serviceArea: 'KEDIRI', sektor: 'KEDIRI', asgar: 92.75, serviceAvailability: 96.40, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 97.89, outstandingSaldo: 1, valinsDc: 97.98, valinsVisit: 99.48, ttrCompSqm4h: 50.00, unspecNonWarranty: 0.05, closedSqm: 68.18, sccInet: 96.88, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 96.62, rank: 7 },
      { serviceArea: 'KEDIRI', sektor: 'MOJOROTO', asgar: 94.74, serviceAvailability: 96.65, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 97.37, outstandingSaldo: 0, valinsDc: 99.01, valinsVisit: 99.71, ttrCompSqm4h: 100.00, unspecNonWarranty: 0.02, closedSqm: 54.55, sccInet: 94.74, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 95.08, rank: 9 },
      { serviceArea: 'KEDIRI', sektor: 'NGADILUWIH', asgar: 88.98, serviceAvailability: 96.12, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 86.27, outstandingSaldo: 1, valinsDc: 99.38, valinsVisit: 100.00, ttrCompSqm4h: 100.00, unspecNonWarranty: 0.00, closedSqm: 80.00, sccInet: 93.75, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 92.51, rank: 13 },
      { serviceArea: 'PARE', sektor: 'GURAH', asgar: 97.53, serviceAvailability: 97.33, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 97.22, outstandingSaldo: 0, valinsDc: 98.32, valinsVisit: 99.57, ttrCompSqm4h: 85.71, unspecNonWarranty: 0.00, closedSqm: 75.00, sccInet: 100.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 96.90, rank: 3 },
      { serviceArea: 'PARE', sektor: 'PARE', asgar: 92.35, serviceAvailability: 97.52, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 96.00, outstandingSaldo: 0, valinsDc: 98.73, valinsVisit: 100.00, ttrCompSqm4h: 60.00, unspecNonWarranty: 0.01, closedSqm: 96.67, sccInet: 97.37, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 96.92, rank: 2 },
      { serviceArea: 'NGANJUK', sektor: 'NGANJUK', asgar: 95.61, serviceAvailability: 96.57, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 94.50, outstandingSaldo: 1, valinsDc: 98.72, valinsVisit: 100.00, ttrCompSqm4h: 86.67, unspecNonWarranty: 0.01, closedSqm: 78.95, sccInet: 90.23, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 96.84, rank: 5 },
      { serviceArea: 'NGANJUK', sektor: 'WARUJAYENG', asgar: 95.59, serviceAvailability: 96.61, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 89.23, outstandingSaldo: 1, valinsDc: 98.94, valinsVisit: 100.00, ttrCompSqm4h: 70.37, unspecNonWarranty: 0.00, closedSqm: 73.91, sccInet: 94.05, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 96.84, rank: 4 },
      { serviceArea: 'TRENGGALEK', sektor: 'TRENGGALEK', asgar: 100.00, serviceAvailability: 99.37, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 0, valinsDc: 98.49, valinsVisit: 99.13, ttrCompSqm4h: 82.61, unspecNonWarranty: 0.00, closedSqm: 83.33, sccInet: 100.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 100.00, rank: 1 },
    ],
    branchRow: {
      asgar: 90.86,
      serviceAvailability: 96.72,
      ttr24hNonHvc: 100.00,
      ttr3hDiamond: 100.00,
      ttr3hManja: 98.86,
      ttr6hPlatinum: 100.00,
      ttr12hGold: 90.96,
      outstandingSaldo: 14,
      valinsDc: 97.58,
      valinsVisit: 99.19,
      ttrCompSqm4h: 69.58,
      unspecNonWarranty: 0.04,
      closedSqm: 73.62,
      sccInet: 92.58,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 100.00,
      perf: 99.19,
    },
  },

  AGUSTUS: {
    month: 'AGUSTUS',
    monthLabel: 'AGUSTUS 2026',
    range: 'B26:O47',
    timestampLabel: '02/09/2026 14:00',
    imageUrl: '/images/imbal-jasa/imbal_jasa_agustus.png',
    targets: {
      asgar: 91.71,
      serviceAvailability: 98.52,
      ttr24hNonHvc: 88.90,
      ttr3hDiamond: 95.25,
      ttr3hManja: 94.79,
      ttr6hPlatinum: 95.00,
      ttr12hGold: 83.00,
      outstandingSaldoLabel: '15 (BRANCH)',
      outstandingSaldoBranchMax: 15,
      outstandingSaldoSectorPinkMin: 2,
      valinsDc: 95.00,
      valinsVisit: 89.55,
      ttrCompSqm4h: 47.00,
      unspecNonWarranty: 0.10,
      closedSqm: 70.00,
      sccInet: 70.00,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 70.00,
    },
    rows: [
      { serviceArea: 'MADIUN', sektor: 'MADIUN 1', asgar: 90.71, serviceAvailability: 96.54, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 96.61, ttr6hPlatinum: 100.00, ttr12hGold: 82.87, outstandingSaldo: 3, valinsDc: 96.09, valinsVisit: 98.60, ttrCompSqm4h: 72.32, unspecNonWarranty: 0.03, closedSqm: 52.38, sccInet: 88.79, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 95.04, rank: 13 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 2', asgar: 92.73, serviceAvailability: 97.71, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 91.49, outstandingSaldo: 0, valinsDc: 96.66, valinsVisit: 99.80, ttrCompSqm4h: 67.65, unspecNonWarranty: 0.13, closedSqm: 88.00, sccInet: 87.50, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 98.71, rank: 10 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 3', asgar: 87.76, serviceAvailability: 94.77, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 90.82, outstandingSaldo: 1, valinsDc: 95.83, valinsVisit: 99.51, ttrCompSqm4h: 63.49, unspecNonWarranty: 0.04, closedSqm: 69.81, sccInet: 87.91, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.24, rank: 9 },
      { serviceArea: 'PONOROGO', sektor: 'PACITAN', asgar: 89.00, serviceAvailability: 96.32, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 91.82, outstandingSaldo: 1, valinsDc: 96.13, valinsVisit: 96.08, ttrCompSqm4h: 65.00, unspecNonWarranty: 0.00, closedSqm: 71.43, sccInet: 92.53, cekFungsiSplicer: 100.00, jumlahArcCount: 0.00, rasioInuseToInstock: 0.00, perf: 96.53, rank: 12 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 1', asgar: 88.16, serviceAvailability: 95.53, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 98.67, ttr6hPlatinum: 100.00, ttr12hGold: 81.66, outstandingSaldo: 2, valinsDc: 97.11, valinsVisit: 97.21, ttrCompSqm4h: 43.55, unspecNonWarranty: 0.07, closedSqm: 26.32, sccInet: 93.36, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 89.03, rank: 16 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 2', asgar: 90.00, serviceAvailability: 96.81, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 81.54, outstandingSaldo: 1, valinsDc: 97.62, valinsVisit: 92.39, ttrCompSqm4h: 58.82, unspecNonWarranty: 0.00, closedSqm: 60.87, sccInet: 81.67, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 91.49, rank: 15 },
      { serviceArea: 'MAGETAN', sektor: 'MAGETAN', asgar: 91.81, serviceAvailability: 97.25, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 95.24, ttr6hPlatinum: 100.00, ttr12hGold: 79.69, outstandingSaldo: 1, valinsDc: 97.07, valinsVisit: 99.61, ttrCompSqm4h: 61.11, unspecNonWarranty: 0.02, closedSqm: 48.00, sccInet: 84.44, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 94.06, rank: 14 },
      { serviceArea: 'MAGETAN', sektor: 'NGAWI', asgar: 81.37, serviceAvailability: 97.48, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 97.22, ttr6hPlatinum: 100.00, ttr12hGold: 92.81, outstandingSaldo: 1, valinsDc: 96.66, valinsVisit: 98.55, ttrCompSqm4h: 52.78, unspecNonWarranty: 0.12, closedSqm: 62.50, sccInet: 85.98, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 97.09, rank: 11 },
      { serviceArea: 'KEDIRI', sektor: 'KEDIRI', asgar: 91.81, serviceAvailability: 96.49, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 97.26, ttr6hPlatinum: 100.00, ttr12hGold: 98.81, outstandingSaldo: 1, valinsDc: 98.06, valinsVisit: 99.67, ttrCompSqm4h: 50.79, unspecNonWarranty: 0.08, closedSqm: 69.64, sccInet: 94.65, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.79, rank: 5 },
      { serviceArea: 'KEDIRI', sektor: 'MOJOROTO', asgar: 96.09, serviceAvailability: 96.88, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 97.67, ttr6hPlatinum: 100.00, ttr12hGold: 95.16, outstandingSaldo: 0, valinsDc: 99.14, valinsVisit: 99.81, ttrCompSqm4h: 95.45, unspecNonWarranty: 0.04, closedSqm: 72.73, sccInet: 97.44, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.87, rank: 3 },
      { serviceArea: 'KEDIRI', sektor: 'NGADILUWIH', asgar: 94.03, serviceAvailability: 95.67, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 95.00, ttr6hPlatinum: 100.00, ttr12hGold: 96.33, outstandingSaldo: 0, valinsDc: 99.44, valinsVisit: 99.71, ttrCompSqm4h: 63.16, unspecNonWarranty: 0.00, closedSqm: 66.67, sccInet: 95.61, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.39, rank: 8 },
      { serviceArea: 'PARE', sektor: 'GURAH', asgar: 95.31, serviceAvailability: 97.86, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 86.96, outstandingSaldo: 0, valinsDc: 98.52, valinsVisit: 100.00, ttrCompSqm4h: 90.24, unspecNonWarranty: 0.00, closedSqm: 67.86, sccInet: 98.11, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.70, rank: 6 },
      { serviceArea: 'PARE', sektor: 'PARE', asgar: 88.55, serviceAvailability: 97.65, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 96.67, ttr6hPlatinum: 100.00, ttr12hGold: 99.23, outstandingSaldo: 0, valinsDc: 98.87, valinsVisit: 100.00, ttrCompSqm4h: 97.37, unspecNonWarranty: 0.01, closedSqm: 100.00, sccInet: 96.27, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.59, rank: 7 },
      { serviceArea: 'NGANJUK', sektor: 'NGANJUK', asgar: 91.79, serviceAvailability: 97.66, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 97.08, outstandingSaldo: 0, valinsDc: 98.77, valinsVisit: 99.72, ttrCompSqm4h: 77.78, unspecNonWarranty: 0.00, closedSqm: 72.97, sccInet: 95.29, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.93, rank: 2 },
      { serviceArea: 'NGANJUK', sektor: 'WARUJAYENG', asgar: 96.41, serviceAvailability: 97.22, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 95.08, ttr6hPlatinum: 100.00, ttr12hGold: 98.98, outstandingSaldo: 0, valinsDc: 99.00, valinsVisit: 99.83, ttrCompSqm4h: 58.82, unspecNonWarranty: 0.00, closedSqm: 69.23, sccInet: 95.90, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.81, rank: 4 },
      { serviceArea: 'TRENGGALEK', sektor: 'TRENGGALEK', asgar: 100.00, serviceAvailability: 99.23, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 0, valinsDc: 98.56, valinsVisit: 99.73, ttrCompSqm4h: 88.52, unspecNonWarranty: 0.00, closedSqm: 70.00, sccInet: 95.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 100.00, rank: 1 },
    ],
    branchRow: {
      asgar: 90.60,
      serviceAvailability: 96.91,
      ttr24hNonHvc: 100.00,
      ttr3hDiamond: 100.00,
      ttr3hManja: 97.78,
      ttr6hPlatinum: 100.00,
      ttr12hGold: 91.00,
      outstandingSaldo: 12,
      valinsDc: 97.71,
      valinsVisit: 99.23,
      ttrCompSqm4h: 66.90,
      unspecNonWarranty: 0.04,
      closedSqm: 67.92,
      sccInet: 92.16,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 100.00,
      perf: 99.51,
    },
  },

  JULI: {
    month: 'JULI',
    monthLabel: 'JULI 2026',
    range: 'B49:O70',
    timestampLabel: '05/08/2026 14:48',
    imageUrl: '/images/imbal-jasa/imbal_jasa_juli.png',
    targets: {
      asgar: 91.71,
      serviceAvailability: 98.52,
      ttr24hNonHvc: 86.70,
      ttr3hDiamond: 95.25,
      ttr3hManja: 94.79,
      ttr6hPlatinum: 95.00,
      ttr12hGold: 83.00,
      outstandingSaldoLabel: '15 (BRANCH)',
      outstandingSaldoBranchMax: 15,
      outstandingSaldoSectorPinkMin: 2,
      valinsDc: 95.00,
      valinsVisit: 88.18,
      ttrCompSqm4h: 47.00,
      unspecNonWarranty: 0.10,
      closedSqm: 65.00,
      sccInet: 70.00,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 70.00,
    },
    rows: [
      { serviceArea: 'MADIUN', sektor: 'MADIUN 1', asgar: 91.10, serviceAvailability: 96.84, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 96.92, ttr6hPlatinum: 100.00, ttr12hGold: 93.75, outstandingSaldo: 2, valinsDc: 96.17, valinsVisit: 97.61, ttrCompSqm4h: 81.69, unspecNonWarranty: 0.01, closedSqm: 80.65, sccInet: 88.21, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 97.80, rank: 10 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 2', asgar: 95.38, serviceAvailability: 97.30, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 93.33, outstandingSaldo: 0, valinsDc: 96.93, valinsVisit: 100.00, ttrCompSqm4h: 73.08, unspecNonWarranty: 0.08, closedSqm: 72.22, sccInet: 92.45, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.90, rank: 5 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 3', asgar: 88.48, serviceAvailability: 94.84, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 97.87, ttr6hPlatinum: 100.00, ttr12hGold: 98.05, outstandingSaldo: 1, valinsDc: 96.62, valinsVisit: 98.87, ttrCompSqm4h: 75.28, unspecNonWarranty: 0.06, closedSqm: 83.33, sccInet: 91.20, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.35, rank: 9 },
      { serviceArea: 'PONOROGO', sektor: 'PACITAN', asgar: 89.63, serviceAvailability: 95.70, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 98.63, ttr6hPlatinum: 100.00, ttr12hGold: 91.57, outstandingSaldo: 1, valinsDc: 96.33, valinsVisit: 95.39, ttrCompSqm4h: 71.11, unspecNonWarranty: 0.28, closedSqm: 43.48, sccInet: 86.83, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 90.03, rank: 14 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 1', asgar: 85.42, serviceAvailability: 95.72, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 87.84, outstandingSaldo: 2, valinsDc: 97.42, valinsVisit: 45.83, ttrCompSqm4h: 74.44, unspecNonWarranty: 0.18, closedSqm: 57.69, sccInet: 91.42, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 89.02, rank: 16 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 2', asgar: 93.94, serviceAvailability: 97.29, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 90.57, outstandingSaldo: 0, valinsDc: 98.07, valinsVisit: 94.30, ttrCompSqm4h: 77.78, unspecNonWarranty: 0.23, closedSqm: 75.00, sccInet: 92.59, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 93.56, rank: 13 },
      { serviceArea: 'MAGETAN', sektor: 'MAGETAN', asgar: 92.17, serviceAvailability: 98.15, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 98.08, ttr6hPlatinum: 100.00, ttr12hGold: 98.39, outstandingSaldo: 0, valinsDc: 97.22, valinsVisit: 98.33, ttrCompSqm4h: 68.09, unspecNonWarranty: 0.14, closedSqm: 68.42, sccInet: 89.25, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 95.11, rank: 12 },
      { serviceArea: 'MAGETAN', sektor: 'NGAWI', asgar: 86.11, serviceAvailability: 96.78, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 66.67, ttr12hGold: 86.43, outstandingSaldo: 2, valinsDc: 96.78, valinsVisit: 96.92, ttrCompSqm4h: 59.49, unspecNonWarranty: 0.38, closedSqm: 44.74, sccInet: 81.82, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 89.93, rank: 15 },
      { serviceArea: 'KEDIRI', sektor: 'KEDIRI', asgar: 90.26, serviceAvailability: 96.38, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 98.81, ttr6hPlatinum: 100.00, ttr12hGold: 86.94, outstandingSaldo: 2, valinsDc: 98.22, valinsVisit: 50.05, ttrCompSqm4h: 78.95, unspecNonWarranty: 0.03, closedSqm: 85.29, sccInet: 97.10, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 96.40, rank: 11 },
      { serviceArea: 'KEDIRI', sektor: 'MOJOROTO', asgar: 96.59, serviceAvailability: 96.90, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 99.10, outstandingSaldo: 0, valinsDc: 99.32, valinsVisit: 99.91, ttrCompSqm4h: 90.00, unspecNonWarranty: 0.02, closedSqm: 87.50, sccInet: 97.84, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.87, rank: 6 },
      { serviceArea: 'KEDIRI', sektor: 'NGADILUWIH', asgar: 98.34, serviceAvailability: 94.16, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 96.97, ttr6hPlatinum: 100.00, ttr12hGold: 96.90, outstandingSaldo: 1, valinsDc: 99.59, valinsVisit: 100.00, ttrCompSqm4h: 100.00, unspecNonWarranty: 0.00, closedSqm: 73.68, sccInet: 98.08, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.65, rank: 8 },
      { serviceArea: 'PARE', sektor: 'GURAH', asgar: 93.55, serviceAvailability: 97.93, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 96.08, outstandingSaldo: 0, valinsDc: 98.66, valinsVisit: 99.70, ttrCompSqm4h: 74.19, unspecNonWarranty: 0.00, closedSqm: 73.33, sccInet: 96.08, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.95, rank: 4 },
      { serviceArea: 'PARE', sektor: 'PARE', asgar: 92.81, serviceAvailability: 98.02, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 96.30, outstandingSaldo: 0, valinsDc: 99.07, valinsVisit: 99.89, ttrCompSqm4h: 100.00, unspecNonWarranty: 0.00, closedSqm: 90.48, sccInet: 97.37, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.96, rank: 2 },
      { serviceArea: 'NGANJUK', sektor: 'NGANJUK', asgar: 94.29, serviceAvailability: 97.97, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 97.96, ttr6hPlatinum: 100.00, ttr12hGold: 93.60, outstandingSaldo: 0, valinsDc: 98.99, valinsVisit: 99.66, ttrCompSqm4h: 80.36, unspecNonWarranty: 0.05, closedSqm: 80.00, sccInet: 94.81, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.96, rank: 3 },
      { serviceArea: 'NGANJUK', sektor: 'WARUJAYENG', asgar: 90.48, serviceAvailability: 97.90, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 96.77, outstandingSaldo: 1, valinsDc: 99.22, valinsVisit: 99.85, ttrCompSqm4h: 63.33, unspecNonWarranty: 0.00, closedSqm: 82.61, sccInet: 86.05, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.82, rank: 7 },
      { serviceArea: 'TRENGGALEK', sektor: 'TRENGGALEK', asgar: 97.78, serviceAvailability: 98.96, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 0, valinsDc: 98.73, valinsVisit: 98.88, ttrCompSqm4h: 82.61, unspecNonWarranty: 0.03, closedSqm: 76.19, sccInet: 96.77, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 100.00, rank: 1 },
    ],
    branchRow: {
      asgar: 91.03,
      serviceAvailability: 96.96,
      ttr24hNonHvc: 100.00,
      ttr3hDiamond: 100.00,
      ttr3hManja: 98.84,
      ttr6hPlatinum: 97.56,
      ttr12hGold: 92.81,
      outstandingSaldo: 13,
      valinsDc: 97.92,
      valinsVisit: 83.34,
      ttrCompSqm4h: 74.35,
      unspecNonWarranty: 0.11,
      closedSqm: 71.93,
      sccInet: 91.76,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 100.00,
      perf: 99.35,
    },
  },

  JUNI: {
    month: 'JUNI',
    monthLabel: 'JUNI 2026',
    range: 'B72:O93',
    timestampLabel: '01/07/2026 15:07',
    imageUrl: '/images/imbal-jasa/imbal_jasa_juni.png',
    targets: {
      asgar: 91.71,
      serviceAvailability: 98.52,
      ttr24hNonHvc: 99.04,
      ttr3hDiamond: 95.25,
      ttr3hManja: 94.79,
      ttr6hPlatinum: 95.00,
      ttr12hGold: 83.00,
      outstandingSaldoLabel: '10 (BRANCH)',
      outstandingSaldoBranchMax: 10,
      outstandingSaldoSectorPinkMin: 1,
      valinsDc: 95.00,
      valinsVisit: 86.82,
      ttrCompSqm4h: 47.00,
      unspecNonWarranty: 0.10,
      closedSqm: 65.00,
      sccInet: 70.00,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 65.00,
    },
    rows: [
      { serviceArea: 'MADIUN', sektor: 'MADIUN 1', asgar: 91.73, serviceAvailability: 97.26, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 98.31, ttr6hPlatinum: 100.00, ttr12hGold: 98.15, outstandingSaldo: 1, valinsDc: 96.19, valinsVisit: 97.55, ttrCompSqm4h: 71.74, unspecNonWarranty: 0.03, closedSqm: 60.87, sccInet: 83.94, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.39, rank: 7 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 2', asgar: 96.08, serviceAvailability: 97.88, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 97.37, outstandingSaldo: 0, valinsDc: 96.72, valinsVisit: 97.18, ttrCompSqm4h: 100.00, unspecNonWarranty: 0.08, closedSqm: 75.00, sccInet: 76.92, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.95, rank: 2 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 3', asgar: 92.63, serviceAvailability: 95.43, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 97.67, ttr6hPlatinum: 100.00, ttr12hGold: 96.43, outstandingSaldo: 1, valinsDc: 96.45, valinsVisit: 95.71, ttrCompSqm4h: 77.78, unspecNonWarranty: 0.06, closedSqm: 69.23, sccInet: 88.95, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 95.75, rank: 12 },
      { serviceArea: 'PONOROGO', sektor: 'PACITAN', asgar: 89.64, serviceAvailability: 96.07, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 98.59, ttr6hPlatinum: 100.00, ttr12hGold: 94.84, outstandingSaldo: 1, valinsDc: 88.84, valinsVisit: 93.55, ttrCompSqm4h: 83.33, unspecNonWarranty: 0.14, closedSqm: 66.67, sccInet: 69.85, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 94.60, rank: 13 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 1', asgar: 79.46, serviceAvailability: 96.30, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 98.90, ttr6hPlatinum: 100.00, ttr12hGold: 87.18, outstandingSaldo: 2, valinsDc: 97.52, valinsVisit: 96.99, ttrCompSqm4h: 62.22, unspecNonWarranty: 0.31, closedSqm: 30.00, sccInet: 80.18, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 85.08, rank: 16 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 2', asgar: 96.15, serviceAvailability: 97.92, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 86.84, outstandingSaldo: 0, valinsDc: 98.15, valinsVisit: 92.41, ttrCompSqm4h: 62.07, unspecNonWarranty: 0.16, closedSqm: 50.00, sccInet: 80.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 92.83, rank: 14 },
      { serviceArea: 'MAGETAN', sektor: 'MAGETAN', asgar: 92.38, serviceAvailability: 98.31, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 97.44, ttr6hPlatinum: 100.00, ttr12hGold: 96.49, outstandingSaldo: 0, valinsDc: 97.24, valinsVisit: 98.64, ttrCompSqm4h: 63.33, unspecNonWarranty: 0.08, closedSqm: 64.29, sccInet: 91.46, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 96.89, rank: 10 },
      { serviceArea: 'MAGETAN', sektor: 'NGAWI', asgar: 89.34, serviceAvailability: 96.98, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 90.24, ttr6hPlatinum: 100.00, ttr12hGold: 90.43, outstandingSaldo: 1, valinsDc: 97.06, valinsVisit: 97.94, ttrCompSqm4h: 50.56, unspecNonWarranty: 0.31, closedSqm: 53.57, sccInet: 64.04, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 90.34, rank: 15 },
      { serviceArea: 'KEDIRI', sektor: 'KEDIRI', asgar: 94.62, serviceAvailability: 97.32, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 97.26, outstandingSaldo: 1, valinsDc: 98.24, valinsVisit: 99.64, ttrCompSqm4h: 76.27, unspecNonWarranty: 0.22, closedSqm: 69.23, sccInet: 97.31, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 96.67, rank: 11 },
      { serviceArea: 'KEDIRI', sektor: 'MOJOROTO', asgar: 97.35, serviceAvailability: 97.37, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 97.78, outstandingSaldo: 0, valinsDc: 99.27, valinsVisit: 99.22, ttrCompSqm4h: 73.33, unspecNonWarranty: 0.02, closedSqm: 100.00, sccInet: 97.64, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.91, rank: 3 },
      { serviceArea: 'KEDIRI', sektor: 'NGADILUWIH', asgar: 94.23, serviceAvailability: 96.66, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 0, valinsDc: 99.47, valinsVisit: 100.00, ttrCompSqm4h: 40.00, unspecNonWarranty: 0.10, closedSqm: 75.00, sccInet: 97.30, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.40, rank: 6 },
      { serviceArea: 'PARE', sektor: 'GURAH', asgar: 96.43, serviceAvailability: 98.12, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 96.97, outstandingSaldo: 0, valinsDc: 98.63, valinsVisit: 99.00, ttrCompSqm4h: 83.33, unspecNonWarranty: 0.00, closedSqm: 55.56, sccInet: 91.84, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 98.81, rank: 8 },
      { serviceArea: 'PARE', sektor: 'PARE', asgar: 91.80, serviceAvailability: 98.27, ttr24hNonHvc: 80.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 99.02, outstandingSaldo: 0, valinsDc: 99.05, valinsVisit: 99.75, ttrCompSqm4h: 76.19, unspecNonWarranty: 0.00, closedSqm: 94.44, sccInet: 93.33, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 98.44, rank: 9 },
      { serviceArea: 'NGANJUK', sektor: 'NGANJUK', asgar: 87.68, serviceAvailability: 98.40, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 97.37, outstandingSaldo: 1, valinsDc: 98.94, valinsVisit: 99.67, ttrCompSqm4h: 53.23, unspecNonWarranty: 0.00, closedSqm: 71.43, sccInet: 95.58, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.55, rank: 5 },
      { serviceArea: 'NGANJUK', sektor: 'WARUJAYENG', asgar: 90.48, serviceAvailability: 98.26, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 93.75, outstandingSaldo: 1, valinsDc: 99.16, valinsVisit: 99.32, ttrCompSqm4h: 48.39, unspecNonWarranty: 0.00, closedSqm: 70.59, sccInet: 89.29, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.84, rank: 4 },
      { serviceArea: 'TRENGGALEK', sektor: 'TRENGGALEK', asgar: 96.97, serviceAvailability: 99.21, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 96.00, outstandingSaldo: 0, valinsDc: 98.72, valinsVisit: 99.47, ttrCompSqm4h: 91.67, unspecNonWarranty: 0.00, closedSqm: 93.75, sccInet: 100.00, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 100.00, rank: 1 },
    ],
    branchRow: {
      asgar: 90.94,
      serviceAvailability: 97.46,
      ttr24hNonHvc: 99.34,
      ttr3hDiamond: 100.00,
      ttr3hManja: 98.49,
      ttr6hPlatinum: 100.00,
      ttr12hGold: 94.94,
      outstandingSaldo: 9,
      valinsDc: 97.47,
      valinsVisit: 98.41,
      ttrCompSqm4h: 68.67,
      unspecNonWarranty: 0.10,
      closedSqm: 67.45,
      sccInet: 85.33,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 100.00,
      perf: 99.59,
    },
  },

  MEI: {
    month: 'MEI',
    monthLabel: 'MEI 2026',
    range: 'B95:O116',
    timestampLabel: '03/06/2026 10:32',
    imageUrl: '/images/imbal-jasa/imbal_jasa_mei.png',
    targets: {
      asgar: 91.71,
      serviceAvailability: 98.52,
      ttr24hNonHvc: 99.04,
      ttr3hDiamond: 95.25,
      ttr3hManja: 94.79,
      ttr6hPlatinum: 95.00,
      ttr12hGold: 83.00,
      outstandingSaldoLabel: '10 (BRANCH)',
      outstandingSaldoBranchMax: 10,
      outstandingSaldoSectorPinkMin: 1,
      valinsDc: 95.00,
      valinsVisit: 84.09,
      ttrCompSqm4h: 47.00,
      unspecNonWarranty: 0.10,
      closedSqm: 60.00,
      sccInet: 70.00,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 65.00,
    },
    rows: [
      { serviceArea: 'MADIUN', sektor: 'MADIUN 1', asgar: 93.00, serviceAvailability: 97.25, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 95.88, outstandingSaldo: 1, valinsDc: 96.45, valinsVisit: 96.69, ttrCompSqm4h: 70.18, unspecNonWarranty: 0.00, closedSqm: 74.71, sccInet: 78.21, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.90, rank: 4 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 2', asgar: 92.65, serviceAvailability: 97.13, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 95.65, ttr6hPlatinum: 100.00, ttr12hGold: 93.33, outstandingSaldo: 0, valinsDc: 97.12, valinsVisit: 99.09, ttrCompSqm4h: 62.16, unspecNonWarranty: 0.04, closedSqm: 78.79, sccInet: 70.77, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.89, rank: 5 },
      { serviceArea: 'MADIUN', sektor: 'MADIUN 3', asgar: 89.33, serviceAvailability: 96.84, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 94.92, outstandingSaldo: 1, valinsDc: 96.67, valinsVisit: 93.68, ttrCompSqm4h: 82.14, unspecNonWarranty: 0.02, closedSqm: 88.00, sccInet: 87.16, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 95.60, rank: 12 },
      { serviceArea: 'PONOROGO', sektor: 'PACITAN', asgar: 88.17, serviceAvailability: 96.97, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 92.59, outstandingSaldo: 0, valinsDc: 96.78, valinsVisit: 95.85, ttrCompSqm4h: 68.22, unspecNonWarranty: 0.21, closedSqm: 66.67, sccInet: 70.19, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 93.30, rank: 14 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 1', asgar: 86.57, serviceAvailability: 96.89, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 98.55, ttr6hPlatinum: 100.00, ttr12hGold: 84.28, outstandingSaldo: 1, valinsDc: 97.82, valinsVisit: 96.65, ttrCompSqm4h: 39.58, unspecNonWarranty: 0.21, closedSqm: 23.68, sccInet: 82.69, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 87.79, rank: 15 },
      { serviceArea: 'PONOROGO', sektor: 'PONOROGO 2', asgar: 100.00, serviceAvailability: 98.00, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 66.67, ttr12hGold: 94.44, outstandingSaldo: 0, valinsDc: 98.49, valinsVisit: 95.54, ttrCompSqm4h: 50.00, unspecNonWarranty: 0.04, closedSqm: 88.89, sccInet: 79.17, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 94.57, rank: 13 },
      { serviceArea: 'MAGETAN', sektor: 'MAGETAN', asgar: 92.17, serviceAvailability: 98.15, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 84.75, outstandingSaldo: 0, valinsDc: 97.11, valinsVisit: 95.68, ttrCompSqm4h: 62.79, unspecNonWarranty: 0.05, closedSqm: 50.98, sccInet: 82.08, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 95.77, rank: 11 },
      { serviceArea: 'MAGETAN', sektor: 'NGAWI', asgar: 85.55, serviceAvailability: 96.83, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 96.92, ttr6hPlatinum: 71.43, ttr12hGold: 84.29, outstandingSaldo: 2, valinsDc: 97.25, valinsVisit: 95.68, ttrCompSqm4h: 54.05, unspecNonWarranty: 0.42, closedSqm: 39.13, sccInet: 57.67, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 0.00, perf: 86.15, rank: 16 },
      { serviceArea: 'KEDIRI', sektor: 'KEDIRI', asgar: 93.44, serviceAvailability: 98.12, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 98.31, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 0, valinsDc: 98.32, valinsVisit: 99.14, ttrCompSqm4h: 74.39, unspecNonWarranty: 0.08, closedSqm: 79.59, sccInet: 88.82, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.97, rank: 3 },
      { serviceArea: 'KEDIRI', sektor: 'MOJOROTO', asgar: 92.31, serviceAvailability: 98.19, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 93.94, outstandingSaldo: 1, valinsDc: 99.36, valinsVisit: 99.51, ttrCompSqm4h: 78.95, unspecNonWarranty: 0.04, closedSqm: 93.75, sccInet: 85.71, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 95.97, rank: 10 },
      { serviceArea: 'KEDIRI', sektor: 'NGADILUWIH', asgar: 92.65, serviceAvailability: 97.82, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 75.00, ttr12hGold: 90.70, outstandingSaldo: 0, valinsDc: 99.38, valinsVisit: 99.24, ttrCompSqm4h: 78.57, unspecNonWarranty: 0.06, closedSqm: 91.30, sccInet: 76.27, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 98.26, rank: 8 },
      { serviceArea: 'PARE', sektor: 'GURAH', asgar: 95.65, serviceAvailability: 98.49, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 50.00, ttr12hGold: 93.33, outstandingSaldo: 0, valinsDc: 98.85, valinsVisit: 100.00, ttrCompSqm4h: 72.00, unspecNonWarranty: 0.00, closedSqm: 70.59, sccInet: 90.91, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 96.21, rank: 9 },
      { serviceArea: 'PARE', sektor: 'PARE', asgar: 93.39, serviceAvailability: 98.29, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 98.86, outstandingSaldo: 0, valinsDc: 99.18, valinsVisit: 99.72, ttrCompSqm4h: 72.37, unspecNonWarranty: 0.00, closedSqm: 83.82, sccInet: 78.64, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.98, rank: 2 },
      { serviceArea: 'NGANJUK', sektor: 'NGANJUK', asgar: 93.87, serviceAvailability: 98.16, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 90.00, ttr12hGold: 92.63, outstandingSaldo: 1, valinsDc: 99.11, valinsVisit: 99.85, ttrCompSqm4h: 63.25, unspecNonWarranty: 0.00, closedSqm: 63.16, sccInet: 84.56, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.55, rank: 7 },
      { serviceArea: 'NGANJUK', sektor: 'WARUJAYENG', asgar: 91.06, serviceAvailability: 97.93, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 96.77, ttr6hPlatinum: 100.00, ttr12hGold: 91.75, outstandingSaldo: 1, valinsDc: 99.25, valinsVisit: 99.44, ttrCompSqm4h: 65.91, unspecNonWarranty: 0.00, closedSqm: 83.78, sccInet: 77.78, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 99.88, rank: 6 },
      { serviceArea: 'TRENGGALEK', sektor: 'TRENGGALEK', asgar: 100.00, serviceAvailability: 99.37, ttr24hNonHvc: 100.00, ttr3hDiamond: 100.00, ttr3hManja: 100.00, ttr6hPlatinum: 100.00, ttr12hGold: 100.00, outstandingSaldo: 0, valinsDc: 98.62, valinsVisit: 97.68, ttrCompSqm4h: 81.36, unspecNonWarranty: 0.00, closedSqm: 91.30, sccInet: 90.48, cekFungsiSplicer: 100.00, jumlahArcCount: 100.00, rasioInuseToInstock: 100.00, perf: 100.00, rank: 1 },
    ],
    branchRow: {
      asgar: 91.02,
      serviceAvailability: 97.74,
      ttr24hNonHvc: 100.00,
      ttr3hDiamond: 100.00,
      ttr3hManja: 99.06,
      ttr6hPlatinum: 91.67,
      ttr12hGold: 91.89,
      outstandingSaldo: 9,
      valinsDc: 98.09,
      valinsVisit: 97.82,
      ttrCompSqm4h: 66.96,
      unspecNonWarranty: 0.08,
      closedSqm: 71.31,
      sccInet: 78.55,
      cekFungsiSplicer: 100.00,
      jumlahArcCount: 100.00,
      rasioInuseToInstock: 100.00,
      perf: 99.58,
    },
  },
};
