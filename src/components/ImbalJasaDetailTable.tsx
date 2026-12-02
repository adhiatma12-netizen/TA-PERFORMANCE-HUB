import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  Download,
  Eye,
  Filter,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  IMBAL_JASA_DETAIL_DATASETS,
  IMBAL_JASA_DETAIL_MONTH_OPTIONS,
  IMBAL_JASA_SA_ORDER,
  ImbalJasaDetailMonth,
  ImbalJasaDetailSectorRow,
} from '../data/imbalJasaDetailDatabase';
import { KpiMonth } from '../lib/kpiSpreadsheetService';
import KpiReasonModal from './KpiReasonModal';
import { useKpiReasons } from '../lib/useKpiReasons';
import { KpiCellContext } from '../lib/kpiReasonService';

interface ImbalJasaDetailTableProps {
  initialMonth: KpiMonth;
  onSyncParentMonth?: (month: KpiMonth) => void;
}

const KPI_WEIGHTS = [10, 8, 8, 10, 10, 8, 8, 4, 3, 3, 3, 6, 8, 4, 2, 2, 3] as const;

const KPI_HEADERS: { key: keyof ImbalJasaDetailSectorRow; label: string; minWidth: string }[] = [
  { key: 'asgar', label: 'ASGAR', minWidth: 'min-w-[66px]' },
  { key: 'serviceAvailability', label: 'SERVICE AVAILABILITY', minWidth: 'min-w-[92px]' },
  { key: 'ttr24hNonHvc', label: 'TTR 24H (NON HVC)', minWidth: 'min-w-[82px]' },
  { key: 'ttr3hDiamond', label: 'TTR 3H (DIAMOND)', minWidth: 'min-w-[82px]' },
  { key: 'ttr3hManja', label: 'TTR 3H MANJA', minWidth: 'min-w-[78px]' },
  { key: 'ttr6hPlatinum', label: 'TTR 6H (PLATINUM)', minWidth: 'min-w-[84px]' },
  { key: 'ttr12hGold', label: 'TTR 12H (GOLD)', minWidth: 'min-w-[76px]' },
  { key: 'outstandingSaldo', label: 'OUTSTANDING SALDO INDIHOME', minWidth: 'min-w-[106px]' },
  { key: 'valinsDc', label: 'VALINS DC QR CODE & SERVICE', minWidth: 'min-w-[96px]' },
  { key: 'valinsVisit', label: 'VALINS VISIT ODP', minWidth: 'min-w-[82px]' },
  { key: 'ttrCompSqm4h', label: 'TTR COMP SQM 4H', minWidth: 'min-w-[84px]' },
  { key: 'unspecNonWarranty', label: 'UNSPEC NON WARRANTY', minWidth: 'min-w-[86px]' },
  { key: 'closedSqm', label: 'CLOSED SQM', minWidth: 'min-w-[72px]' },
  { key: 'sccInet', label: 'SCC INET', minWidth: 'min-w-[68px]' },
  { key: 'cekFungsiSplicer', label: 'CEK FUNGSI SPLICER', minWidth: 'min-w-[82px]' },
  { key: 'jumlahArcCount', label: 'JUMLAH ARC COUNT', minWidth: 'min-w-[82px]' },
  { key: 'rasioInuseToInstock', label: 'RASIO INUSE TO INSTOCK', minWidth: 'min-w-[88px]' },
];

const RANK_COLOR_MAP: Record<number, string> = {
  1: 'bg-slate-700 text-white',
  2: 'bg-slate-700/90 text-white',
  3: 'bg-slate-600 text-white',
  4: 'bg-slate-600/85 text-white',
  5: 'bg-slate-500 text-white',
  6: 'bg-slate-400/75 text-slate-900',
  7: 'bg-slate-300 text-slate-900',
  8: 'bg-slate-300/80 text-slate-800',
  9: 'bg-slate-200 text-slate-800',
  10: 'bg-slate-200/80 text-slate-800',
  11: 'bg-slate-100 text-slate-700',
  12: 'bg-slate-100/80 text-slate-700',
  13: 'bg-slate-50 text-slate-600',
  14: 'bg-slate-50 text-slate-600',
  15: 'bg-slate-50/70 text-slate-500',
  16: 'bg-slate-50/70 text-slate-500',
};

function formatIdDecimal(value: number): string {
  return value.toFixed(2).replace('.', ',');
}

function isParentSyncableMonth(month: ImbalJasaDetailMonth): month is KpiMonth {
  return (
    month === 'NOVEMBER' ||
    month === 'OKTOBER' ||
    month === 'SEPTEMBER' ||
    month === 'AGUSTUS' ||
    month === 'JULI' ||
    month === 'JUNI' ||
    month === 'MEI'
  );
}

export default function ImbalJasaDetailTable({
  initialMonth,
  onSyncParentMonth,
}: ImbalJasaDetailTableProps) {
  const [selectedMonth, setSelectedMonth] = useState<ImbalJasaDetailMonth>(initialMonth);
  const [selectedSa, setSelectedSa] = useState<string>('ALL');
  const [collapsedSas, setCollapsedSas] = useState<Record<string, boolean>>({});
  const [isImageModalOpen, setIsImageModalOpen] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const {
    activeCell,
    activeRecord,
    getReasonRecord,
    openReasonModal,
    closeReasonModal,
    handleSaveReason,
  } = useKpiReasons(selectedMonth);

  useEffect(() => {
    setSelectedMonth(initialMonth);
  }, [initialMonth]);

  const dataset = IMBAL_JASA_DETAIL_DATASETS[selectedMonth];

  const handleMonthChange = (nextMonth: ImbalJasaDetailMonth) => {
    setSelectedMonth(nextMonth);
    if (isParentSyncableMonth(nextMonth) && onSyncParentMonth) {
      onSyncParentMonth(nextMonth);
    }
  };

  const visibleSaList = useMemo(() => {
    if (selectedSa === 'ALL') return IMBAL_JASA_SA_ORDER;
    return IMBAL_JASA_SA_ORDER.filter((sa) => sa === selectedSa);
  }, [selectedSa]);

  const groupedBySa = useMemo(() => {
    return visibleSaList.map((sa) => ({
      sa,
      rows: dataset.rows.filter((r) => r.serviceArea === sa),
    }));
  }, [dataset.rows, visibleSaList]);

  const areAllVisibleCollapsed = useMemo(() => {
    if (visibleSaList.length === 0) return false;
    return visibleSaList.every((sa) => Boolean(collapsedSas[sa]));
  }, [visibleSaList, collapsedSas]);

  const toggleSingleSa = (sa: string) => {
    setCollapsedSas((prev) => ({
      ...prev,
      [sa]: !prev[sa],
    }));
  };

  const toggleAllVisibleSas = () => {
    const nextCollapsed = !areAllVisibleCollapsed;
    setCollapsedSas((prev) => {
      const updated = { ...prev };
      visibleSaList.forEach((sa) => {
        updated[sa] = nextCollapsed;
      });
      return updated;
    });
  };

  const isCellBelowTarget = (
    key: keyof ImbalJasaDetailSectorRow,
    value: number | 'Z',
    isBranch = false
  ): boolean => {
    if (value === 'Z') return false;
    const t = dataset.targets;
    switch (key) {
      case 'asgar':
        return value < t.asgar;
      case 'serviceAvailability':
        return value < t.serviceAvailability;
      case 'ttr24hNonHvc':
        return value < t.ttr24hNonHvc;
      case 'ttr3hDiamond':
        return value < t.ttr3hDiamond;
      case 'ttr3hManja':
        return value < t.ttr3hManja;
      case 'ttr6hPlatinum':
        return value < t.ttr6hPlatinum;
      case 'ttr12hGold':
        return value < t.ttr12hGold;
      case 'outstandingSaldo':
        return isBranch
          ? value > t.outstandingSaldoBranchMax
          : value >= t.outstandingSaldoSectorPinkMin;
      case 'valinsDc':
        return value < t.valinsDc;
      case 'valinsVisit':
        return value < t.valinsVisit;
      case 'ttrCompSqm4h':
        return value < t.ttrCompSqm4h;
      case 'unspecNonWarranty':
        return value > t.unspecNonWarranty;
      case 'closedSqm':
        return value < t.closedSqm;
      case 'sccInet':
        return value < t.sccInet;
      case 'cekFungsiSplicer':
        return value < t.cekFungsiSplicer;
      case 'jumlahArcCount':
        return value < t.jumlahArcCount;
      case 'rasioInuseToInstock':
        return value < t.rasioInuseToInstock;
      default:
        return false;
    }
  };

  const getTargetDisplay = (key: keyof ImbalJasaDetailSectorRow): string => {
    const t = dataset.targets;
    switch (key) {
      case 'asgar':
        return formatIdDecimal(t.asgar);
      case 'serviceAvailability':
        return formatIdDecimal(t.serviceAvailability);
      case 'ttr24hNonHvc':
        return formatIdDecimal(t.ttr24hNonHvc);
      case 'ttr3hDiamond':
        return formatIdDecimal(t.ttr3hDiamond);
      case 'ttr3hManja':
        return formatIdDecimal(t.ttr3hManja);
      case 'ttr6hPlatinum':
        return formatIdDecimal(t.ttr6hPlatinum);
      case 'ttr12hGold':
        return formatIdDecimal(t.ttr12hGold);
      case 'outstandingSaldo':
        return t.outstandingSaldoLabel;
      case 'valinsDc':
        return formatIdDecimal(t.valinsDc);
      case 'valinsVisit':
        return formatIdDecimal(t.valinsVisit);
      case 'ttrCompSqm4h':
        return formatIdDecimal(t.ttrCompSqm4h);
      case 'unspecNonWarranty':
        return formatIdDecimal(t.unspecNonWarranty);
      case 'closedSqm':
        return String(t.closedSqm);
      case 'sccInet':
        return String(t.sccInet);
      case 'cekFungsiSplicer':
        return String(t.cekFungsiSplicer);
      case 'jumlahArcCount':
        return String(t.jumlahArcCount);
      case 'rasioInuseToInstock':
        return String(t.rasioInuseToInstock);
      default:
        return '-';
    }
  };

  const renderMetricDisplay = (
    key: keyof ImbalJasaDetailSectorRow,
    value: number | 'Z'
  ): string => {
    if (value === 'Z') return 'Z';
    if (key === 'outstandingSaldo') return String(Math.round(value));
    return formatIdDecimal(value);
  };

  const buildCellContext = (
    serviceArea: string,
    sektor: string,
    indicatorName: string,
    indicatorCode: string,
    valueDisplay: string,
    targetDisplay: string,
    belowTarget: boolean | null
  ): KpiCellContext => ({
    sourcePage: 'KPI IMBAL JASA - Detil ACH',
    tahun: '2026',
    bulan: selectedMonth,
    serviceArea,
    sektor,
    indicatorName,
    indicatorCode,
    valueDisplay,
    targetDisplay,
    status: belowTarget === null ? 'INFO' : belowTarget ? 'TIDAK TERCAPAI' : 'TERCAPAI',
  });

  const computeCollapsedSaSummary = (rows: ImbalJasaDetailSectorRow[]) => {
    const count = rows.length || 1;
    const avg = (k: keyof ImbalJasaDetailSectorRow): number => {
      const sum = rows.reduce((acc, r) => acc + Number(r[k] ?? 0), 0);
      return sum / count;
    };
    const numericUnspec = rows
      .map((r) => r.unspecNonWarranty)
      .filter((v): v is number => typeof v === 'number');
    const unspecAvg: number | 'Z' =
      numericUnspec.length > 0
        ? numericUnspec.reduce((a, b) => a + b, 0) / numericUnspec.length
        : 'Z';
    const saldoSum = rows.reduce((acc, r) => acc + r.outstandingSaldo, 0);

    return {
      asgar: avg('asgar'),
      serviceAvailability: avg('serviceAvailability'),
      ttr24hNonHvc: avg('ttr24hNonHvc'),
      ttr3hDiamond: avg('ttr3hDiamond'),
      ttr3hManja: avg('ttr3hManja'),
      ttr6hPlatinum: avg('ttr6hPlatinum'),
      ttr12hGold: avg('ttr12hGold'),
      outstandingSaldo: saldoSum,
      valinsDc: avg('valinsDc'),
      valinsVisit: avg('valinsVisit'),
      ttrCompSqm4h: avg('ttrCompSqm4h'),
      unspecNonWarranty: unspecAvg,
      closedSqm: avg('closedSqm'),
      sccInet: avg('sccInet'),
      cekFungsiSplicer: avg('cekFungsiSplicer'),
      jumlahArcCount: avg('jumlahArcCount'),
      rasioInuseToInstock: avg('rasioInuseToInstock'),
      perf: avg('perf'),
    };
  };

  const handleExportCsv = () => {
    const visibleRows = groupedBySa.flatMap((g) => g.rows);
    const headers = [
      'SERVICE AREA',
      'SEKTOR',
      ...KPI_HEADERS.map((h) => h.label),
      'PERF',
      'RANK SEKTOR',
    ];

    const dataRows = visibleRows.map((row) => [
      `"${row.serviceArea}"`,
      `"${row.sektor}"`,
      ...KPI_HEADERS.map((h) => renderMetricDisplay(h.key, row[h.key] as number | 'Z')),
      formatIdDecimal(row.perf),
      row.rank,
    ]);

    const b = dataset.branchRow;
    const branchCsvRow = [
      '""',
      '"BRANCH"',
      ...KPI_HEADERS.map((h) =>
        renderMetricDisplay(h.key, b[h.key as keyof typeof b] as number)
      ),
      formatIdDecimal(b.perf),
      '-',
    ];

    const csv = [headers.join(','), ...dataRows.map((r) => r.join(',')), branchCsvRow.join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Detil_ACH_Imbal_Jasa_${selectedMonth}_${selectedSa}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden"
      id="detil-ach-imbal-jasa-section"
    >
      {/* IN-TABLE HEADER TOOLBAR WITH BULAN & SERVICE AREA DROPDOWNS */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/80 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm sm:text-base font-bold text-slate-800 tracking-tight uppercase">
              PERFORMANSI KPI IMBAL JASA IOAN BRANCH MADIUN ({dataset.monthLabel})
            </h3>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Sheet Imbal Jasa · Range <span className="font-mono font-semibold text-slate-700">{dataset.range}</span> · Update{' '}
            <span className="font-mono font-semibold text-slate-700">{dataset.timestampLabel}</span>
          </p>
        </div>

        {/* FILTER DROPDOWNS INSIDE THE TABLE CONTAINER */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Dropdown Bulan */}
          <label className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">Bulan:</span>
            <select
              id="detil-ach-filter-bulan"
              aria-label="Filter Bulan Detil ACH Imbal Jasa"
              value={selectedMonth}
              onChange={(e) => handleMonthChange(e.target.value as ImbalJasaDetailMonth)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer"
            >
              {IMBAL_JASA_DETAIL_MONTH_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          {/* Dropdown Service Area */}
          <label className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-2xs">
            <Filter className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap">Service Area:</span>
            <select
              id="detil-ach-filter-sa"
              aria-label="Filter Service Area Detil ACH Imbal Jasa"
              value={selectedSa}
              onChange={(e) => setSelectedSa(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="ALL">Semua SA (7 Area)</option>
              {IMBAL_JASA_SA_ORDER.map((sa) => (
                <option key={sa} value={sa}>
                  {sa}
                </option>
              ))}
            </select>
          </label>

          {/* Toggle Snapshot Asli */}
          <button
            type="button"
            onClick={() => {
              setZoomLevel(1);
              setIsImageModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-all shadow-2xs cursor-pointer whitespace-nowrap shrink-0"
            title="Lihat screenshot tabel asli dari sheet imbal jasa"
          >
            <Eye className="w-3.5 h-3.5 text-slate-600" />
            <span>Sheet Asli</span>
          </button>

          {/* Export CSV */}
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-700 text-white hover:bg-slate-800 transition-all shadow-2xs cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* SHEET IMBAL JASA TABLE - SOFT SLATE & CHARCOAL PALETTE */}
      <div className="overflow-x-auto max-h-[760px] overflow-y-auto relative">
        <table
          className="w-full border-collapse text-[11px] font-sans"
          id="table-detil-ach-imbal-jasa"
        >
          {/* 3-ROW STICKY HEADER: DARK SLATE + SOFT GRAY TARGET + LIGHT GRAY BOBOT */}
          <thead className="sticky top-0 z-30 shadow-xs">
            {/* ROW 1: SOFT CHARCOAL / DARK GRAY COLUMN TITLES */}
            <tr className="bg-slate-700 text-slate-50 font-bold text-[10px] uppercase tracking-wide">
              <th
                rowSpan={3}
                className="px-2.5 py-2.5 text-center border border-slate-600/80 sticky left-0 z-40 bg-slate-700 min-w-[126px] align-middle"
              >
                <div className="inline-flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleAllVisibleSas}
                    className="inline-flex items-center justify-center w-4 h-4 rounded bg-white/15 hover:bg-white/25 text-slate-100 transition-colors cursor-pointer shrink-0"
                    title={
                      areAllVisibleCollapsed
                        ? 'Tampilkan semua sektor di Service Area'
                        : 'Sembunyikan semua sektor di Service Area'
                    }
                    aria-label={
                      areAllVisibleCollapsed
                        ? 'Unhide semua Service Area'
                        : 'Hide semua Service Area'
                    }
                    aria-expanded={!areAllVisibleCollapsed}
                  >
                    {areAllVisibleCollapsed ? (
                      <ChevronRight className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                  </button>
                  <span>SERVICE AREA</span>
                </div>
              </th>
              <th className="px-2.5 py-2.5 text-center border border-slate-600/80 sticky left-[126px] z-40 bg-slate-700 min-w-[148px]">
                SEKTOR
              </th>
              {KPI_HEADERS.map((col) => (
                <th
                  key={col.key}
                  className={`px-2 py-2.5 text-center border border-slate-600/80 leading-tight align-middle ${col.minWidth}`}
                >
                  {col.label}
                </th>
              ))}
              <th
                rowSpan={3}
                className="px-2.5 py-2.5 text-center border border-slate-600/80 bg-slate-700 min-w-[74px] align-middle"
              >
                PERF
              </th>
              <th
                rowSpan={3}
                className="px-2.5 py-2.5 text-center border border-slate-600/80 bg-slate-700 min-w-[68px] align-middle"
              >
                RANK SEKTOR
              </th>
            </tr>

            {/* ROW 2: SOFT MEDIUM GRAY TARGET ROW */}
            <tr className="bg-slate-200 text-slate-800 font-bold text-[10px]">
              <th className="px-2.5 py-1.5 text-center border border-slate-300 sticky left-[126px] z-40 bg-slate-200 uppercase">
                TARGET
              </th>
              {KPI_HEADERS.map((col) => (
                <th
                  key={col.key}
                  className="px-2 py-1.5 text-center border border-slate-300 font-mono tabular-nums whitespace-nowrap"
                >
                  {getTargetDisplay(col.key)}
                </th>
              ))}
            </tr>

            {/* ROW 3: SOFT LIGHT GRAY BOBOT ROW */}
            <tr className="bg-slate-100 text-slate-600 font-semibold text-[10px]">
              <th className="px-2.5 py-1.5 text-center border border-slate-300 sticky left-[126px] z-40 bg-slate-100 uppercase">
                BOBOT
              </th>
              {KPI_WEIGHTS.map((weight, idx) => (
                <th
                  key={KPI_HEADERS[idx].key}
                  className="px-2 py-1.5 text-center border border-slate-300 font-mono tabular-nums"
                >
                  {weight}
                </th>
              ))}
            </tr>
          </thead>

          {/* TABLE BODY GROUPED BY SERVICE AREA */}
          <tbody>
            {groupedBySa.map(({ sa, rows }, saGroupIdx) => {
              const isCollapsed = Boolean(collapsedSas[sa]);
              const isEvenGroup = saGroupIdx % 2 === 1;

              if (isCollapsed) {
                const summary = computeCollapsedSaSummary(rows);
                return (
                  <tr
                    key={`${sa}-collapsed`}
                    className="bg-slate-50 hover:bg-slate-100/90 transition-colors"
                  >
                    <td className="px-2 py-2 border border-slate-200 sticky left-0 z-10 bg-slate-200/80 text-slate-800 font-bold align-middle">
                      <button
                        type="button"
                        onClick={() => toggleSingleSa(sa)}
                        className="w-full inline-flex items-center justify-center gap-1.5 text-left cursor-pointer hover:text-slate-950 transition-colors"
                        title={`Tampilkan ${rows.length} sektor di SA ${sa}`}
                        aria-label={`Unhide Service Area ${sa}`}
                        aria-expanded={false}
                      >
                        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-600" />
                        <span>{sa}</span>
                      </button>
                    </td>
                    <td className="px-2.5 py-2 border border-slate-200 sticky left-[126px] z-10 bg-slate-100 text-slate-600 font-medium italic">
                      <button
                        type="button"
                        onClick={() => toggleSingleSa(sa)}
                        className="text-left hover:text-slate-900 cursor-pointer transition-colors"
                      >
                        {rows.length} sektor tersembunyi
                      </button>
                    </td>
                    {KPI_HEADERS.map((col) => {
                      const val = summary[col.key as keyof typeof summary] as number | 'Z';
                      const displayVal = renderMetricDisplay(col.key, val);
                      const cellCtx = buildCellContext(
                        sa,
                        `SUBTOTAL SA ${sa}`,
                        col.label,
                        String(col.key),
                        displayVal,
                        getTargetDisplay(col.key),
                        isCellBelowTarget(col.key, val, false)
                      );
                      const hasReason = Boolean(getReasonRecord(cellCtx)?.reason?.trim());
                      return (
                        <td
                          key={col.key}
                          onClick={() => openReasonModal(cellCtx)}
                          title="Klik untuk lihat / tambah reason KPI"
                          className="px-2 py-2 border border-slate-200 text-center font-mono tabular-nums text-slate-500 bg-slate-50/90 cursor-pointer hover:bg-slate-200/70 hover:ring-1 hover:ring-inset hover:ring-slate-400 transition-colors relative"
                        >
                          {displayVal}
                          {hasReason && (
                            <span
                              className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-indigo-500"
                              title="Memiliki reason tersimpan"
                            />
                          )}
                        </td>
                      );
                    })}
                    {(() => {
                      const perfDisplay = formatIdDecimal(summary.perf);
                      const perfCtx = buildCellContext(
                        sa,
                        `SUBTOTAL SA ${sa}`,
                        'PERF',
                        'perf',
                        perfDisplay,
                        '100,00',
                        summary.perf < 100
                      );
                      const hasPerfReason = Boolean(getReasonRecord(perfCtx)?.reason?.trim());
                      return (
                        <td
                          onClick={() => openReasonModal(perfCtx)}
                          title="Klik untuk lihat / tambah reason KPI"
                          className="px-2 py-2 border border-slate-200 text-center font-mono tabular-nums font-bold text-slate-700 bg-slate-100/70 cursor-pointer hover:bg-slate-200 hover:ring-1 hover:ring-inset hover:ring-slate-400 transition-colors relative"
                        >
                          {perfDisplay}
                          {hasPerfReason && (
                            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-indigo-500" />
                          )}
                        </td>
                      );
                    })()}
                    <td className="px-2 py-2 border border-slate-200 text-center font-mono text-slate-400 bg-slate-50">
                      —
                    </td>
                  </tr>
                );
              }

              return rows.map((row, idx) => (
                <tr
                  key={`${sa}-${row.sektor}`}
                  className={`${
                    isEvenGroup ? 'bg-slate-50/45' : 'bg-white'
                  } hover:bg-slate-100/70 transition-colors`}
                >
                  {idx === 0 && (
                    <td
                      rowSpan={rows.length}
                      className="px-2 py-2 border border-slate-200 sticky left-0 z-10 bg-slate-100 text-slate-800 font-bold align-middle text-center"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSingleSa(sa)}
                        className="w-full inline-flex items-center justify-center gap-1 cursor-pointer hover:text-slate-950 transition-colors"
                        title={`Sembunyikan ${rows.length} sektor di SA ${sa}`}
                        aria-label={`Hide Service Area ${sa}`}
                        aria-expanded={true}
                      >
                        <ChevronDown className="w-3.5 h-3.5 shrink-0 text-slate-600" />
                        <span>{sa}</span>
                      </button>
                    </td>
                  )}

                  {/* Sektor Name */}
                  <td
                    className={`px-2.5 py-2 border border-slate-200 sticky left-[126px] z-10 font-semibold text-slate-800 whitespace-nowrap ${
                      isEvenGroup ? 'bg-slate-50/95' : 'bg-white'
                    }`}
                  >
                    {row.sektor}
                  </td>

                  {/* 17 KPI Cells */}
                  {KPI_HEADERS.map((col) => {
                    const val = row[col.key] as number | 'Z';
                    const belowTarget = isCellBelowTarget(col.key, val, false);
                    const isSplicerOrArc =
                      (col.key === 'cekFungsiSplicer' || col.key === 'jumlahArcCount') &&
                      val === 100;
                    const displayVal = renderMetricDisplay(col.key, val);
                    const cellCtx = buildCellContext(
                      sa,
                      row.sektor,
                      col.label,
                      String(col.key),
                      displayVal,
                      getTargetDisplay(col.key),
                      val === 'Z' ? null : belowTarget
                    );
                    const hasReason = Boolean(getReasonRecord(cellCtx)?.reason?.trim());

                    return (
                      <td
                        key={col.key}
                        onClick={() => openReasonModal(cellCtx)}
                        title="Klik untuk lihat / tambah reason KPI"
                        className={`px-2 py-2 border border-slate-200 text-center font-mono tabular-nums whitespace-nowrap cursor-pointer hover:ring-1 hover:ring-inset hover:ring-slate-500 transition-colors relative ${
                          belowTarget
                            ? 'bg-rose-50/90 hover:bg-rose-100/90 text-rose-800 font-semibold'
                            : isSplicerOrArc
                            ? 'text-slate-600 hover:bg-slate-100'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {displayVal}
                        {hasReason && (
                          <span
                            className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-indigo-500"
                            title="Memiliki reason tersimpan"
                          />
                        )}
                      </td>
                    );
                  })}

                  {/* PERF */}
                  {(() => {
                    const perfDisplay = formatIdDecimal(row.perf);
                    const perfCtx = buildCellContext(
                      sa,
                      row.sektor,
                      'PERF',
                      'perf',
                      perfDisplay,
                      '100,00',
                      row.perf < 100
                    );
                    const hasPerfReason = Boolean(getReasonRecord(perfCtx)?.reason?.trim());
                    return (
                      <td
                        onClick={() => openReasonModal(perfCtx)}
                        title="Klik untuk lihat / tambah reason KPI"
                        className="px-2 py-2 border border-slate-200 text-center font-mono tabular-nums font-bold text-slate-800 bg-slate-50/70 hover:bg-slate-200/70 cursor-pointer hover:ring-1 hover:ring-inset hover:ring-slate-500 transition-colors relative"
                      >
                        {perfDisplay}
                        {hasPerfReason && (
                          <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-indigo-500" />
                        )}
                      </td>
                    );
                  })()}

                  {/* RANK SEKTOR WITH SOFT SLATE TONAL SCALE */}
                  <td
                    className={`px-2 py-2 border border-slate-200 text-center font-mono tabular-nums font-bold ${
                      RANK_COLOR_MAP[row.rank] ?? 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {row.rank}
                  </td>
                </tr>
              ));
            })}
          </tbody>

          {/* BRANCH FOOTER ROW - DARK GRAY ANCHOR */}
          <tfoot className="sticky bottom-0 z-20 shadow-sm">
            <tr className="bg-slate-700 text-slate-50 font-bold text-[11px]">
              <td className="px-2 py-2.5 border border-slate-600/80 sticky left-0 z-30 bg-slate-700" />
              <td className="px-2.5 py-2.5 border border-slate-600/80 sticky left-[126px] z-30 bg-slate-700 text-center font-bold tracking-wide uppercase text-slate-100">
                BRANCH
              </td>
              {KPI_HEADERS.map((col) => {
                const val = dataset.branchRow[col.key as keyof typeof dataset.branchRow] as number;
                const belowTarget = isCellBelowTarget(col.key, val, true);
                const displayVal = renderMetricDisplay(col.key, val);
                const cellCtx = buildCellContext(
                  'BRANCH',
                  'BRANCH MADIUN',
                  col.label,
                  String(col.key),
                  displayVal,
                  getTargetDisplay(col.key),
                  belowTarget
                );
                const hasReason = Boolean(getReasonRecord(cellCtx)?.reason?.trim());
                return (
                  <td
                    key={col.key}
                    onClick={() => openReasonModal(cellCtx)}
                    title="Klik untuk lihat / tambah reason KPI"
                    className={`px-2 py-2.5 border border-slate-600/80 text-center font-mono tabular-nums whitespace-nowrap cursor-pointer hover:ring-1 hover:ring-inset hover:ring-white/80 transition-colors relative ${
                      belowTarget
                        ? 'bg-rose-100 hover:bg-rose-200 text-rose-900 font-bold'
                        : 'bg-slate-700 hover:bg-slate-600 text-slate-50 font-semibold'
                    }`}
                  >
                    {displayVal}
                    {hasReason && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" />
                    )}
                  </td>
                );
              })}
              {(() => {
                const perfDisplay = formatIdDecimal(dataset.branchRow.perf);
                const perfCtx = buildCellContext(
                  'BRANCH',
                  'BRANCH MADIUN',
                  'PERF',
                  'perf',
                  perfDisplay,
                  '100,00',
                  dataset.branchRow.perf < 100
                );
                const hasPerfReason = Boolean(getReasonRecord(perfCtx)?.reason?.trim());
                return (
                  <td
                    onClick={() => openReasonModal(perfCtx)}
                    title="Klik untuk lihat / tambah reason KPI"
                    className="px-2 py-2.5 border border-slate-600/80 text-center font-mono tabular-nums font-bold bg-slate-800 hover:bg-slate-600 text-white cursor-pointer hover:ring-1 hover:ring-inset hover:ring-white/80 transition-colors relative"
                  >
                    {perfDisplay}
                    {hasPerfReason && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-400" />
                    )}
                  </td>
                );
              })()}
              <td className="px-2 py-2.5 border border-slate-600/80 text-center bg-slate-700 text-slate-300">
                —
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* LEGEND & FOOTER INFO */}
      <div className="p-3.5 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="font-semibold text-slate-700">Keterangan:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-xs bg-rose-50 border border-rose-200 inline-block" />
            <span className="text-[11px]">Sel Nilai Di Bawah Target</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-xs bg-slate-100 border border-slate-300 inline-block" />
            <span className="text-[11px]">Klik panah di kolom SERVICE AREA untuk hide/unhide sektor</span>
          </div>
        </div>
        <div className="text-[11px] text-slate-500 font-mono">
          Perf Branch {dataset.monthLabel}: <strong className="text-slate-800">{formatIdDecimal(dataset.branchRow.perf)}</strong> · Total Bobot: <strong className="text-slate-800">100</strong>
        </div>
      </div>

      {/* ORIGINAL SHEET SNAPSHOT MODAL */}
      {isImageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex flex-col p-4">
          <div className="flex items-center justify-between pb-3 text-white border-b border-slate-800">
            <div>
              <h3 className="text-sm font-black">
                Sheet Asli Imbal Jasa — {dataset.monthLabel} ({dataset.range})
              </h3>
              <p className="text-xs text-slate-400">
                Snapshot Google Spreadsheet · Update {dataset.timestampLabel}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                aria-label="Perkecil gambar"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono font-bold px-2">{Math.round(zoomLevel * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(3, z + 0.25))}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                aria-label="Perbesar gambar"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                aria-label="Reset zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsImageModalOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer ml-2"
              >
                <X className="w-3.5 h-3.5" />
                <span>Tutup</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
            <img
              src={dataset.imageUrl}
              alt={`Sheet Imbal Jasa ${dataset.monthLabel}`}
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: 'center center',
              }}
              className="max-w-full max-h-full object-contain rounded-lg transition-transform duration-150 shadow-2xl"
            />
          </div>
        </div>
      )}

      <KpiReasonModal
        isOpen={Boolean(activeCell)}
        cell={activeCell}
        existingRecord={activeRecord}
        onClose={closeReasonModal}
        onSaveReason={handleSaveReason}
      />
    </div>
  );
}
