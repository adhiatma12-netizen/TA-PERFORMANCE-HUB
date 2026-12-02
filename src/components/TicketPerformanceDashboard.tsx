import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Building2,
  Filter,
  Search,
  RefreshCw,
  Download,
  ExternalLink,
  Eye,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
  FileSpreadsheet,
  Award,
  Ticket,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart3,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell,
} from 'recharts';
import { PerfSektorDataset, PerfSektorMonth, PerfSektorRow } from '../types/perfSektor';
import {
  PERF_SEKTOR_DATASETS,
  PERF_SEKTOR_MONTH_OPTIONS,
  PERF_SEKTOR_SERVICE_AREAS,
  PERF_SEKTOR_SPREADSHEET_CONFIG,
} from '../data/perfSektorDatabase';
import { fetchPerfSektorData } from '../lib/perfSektorService';
import AIEvaluationModal, { AIEvaluationButton } from './AIEvaluationModal';
import KpiReasonModal from './KpiReasonModal';
import { useKpiReasons } from '../lib/useKpiReasons';
import { KpiAchievementStatus, KpiCellContext } from '../lib/kpiReasonService';

type ChartDisplayMode = 'perf' | 'volume';
type StatusFilterMode = 'ALL' | 'COMPLY_101' | 'COMPLY_100' | 'UNDER_101';

function formatComma(n: number, decimals: number = 2): string {
  return n.toFixed(decimals).replace('.', ',');
}

function formatInt(n: number): string {
  return n.toLocaleString('id-ID');
}

function computeSubtotalRow(
  id: string,
  label: string,
  serviceArea: string,
  rows: PerfSektorRow[],
  target100: number,
  target101: number
): PerfSektorRow {
  const totalTiket = rows.reduce((s, r) => s + r.totalTiket, 0);
  const gaulPrevMonth = rows.reduce((s, r) => s + r.gaulPrevMonth, 0);
  const gaulCurrMonth = rows.reduce((s, r) => s + r.gaulCurrMonth, 0);
  const totalGaul = rows.reduce((s, r) => s + r.totalGaul, 0);
  const noGaul = rows.reduce((s, r) => s + r.noGaul, 0);
  const perf = totalTiket > 0 ? Number(((noGaul / totalTiket) * 100).toFixed(2)) : 0;
  const targetGaulTeknis = rows.reduce((s, r) => s + r.targetGaulTeknis, 0);
  const sisaToleransiGaul = rows.reduce((s, r) => s + r.sisaToleransiGaul, 0);
  const targetMaxGaulPerHari = rows.reduce((s, r) => s + r.targetMaxGaulPerHari, 0);
  const improveValues = rows.map((r) => r.improveTiket).filter((v): v is number => v !== null);
  const improveTiket =
    improveValues.length > 0 ? improveValues.reduce((s, v) => s + v, 0) : null;

  return {
    id,
    rowIndex: 999,
    rowType: 'sa_subtotal',
    serviceArea,
    sektor: label,
    totalTiket,
    gaulPrevMonth,
    gaulCurrMonth,
    totalGaul,
    noGaul,
    perfAsgar30Hari: perf,
    target100,
    target101,
    targetGaulTeknis,
    sisaToleransiGaul,
    targetMaxGaulPerHari,
    perfAsgarOnlyMonth: perf,
    improveTiket,
    perfAsgar30HariAfterImprove: perf,
    perfAsgarMonthAfterImprove: perf,
  };
}

export default function TicketPerformanceDashboard() {
  // 1. Dropdown Filters
  const [selectedMonth, setSelectedMonth] = useState<PerfSektorMonth>('NOVEMBER');
  const [selectedSaFilter, setSelectedSaFilter] = useState<string>('ALL');
  const [selectedSektorFilter, setSelectedSektorFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<StatusFilterMode>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 2. Data & Sync States
  const [dataset, setDataset] = useState<PerfSektorDataset>(() => PERF_SEKTOR_DATASETS.NOVEMBER);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [syncTimestamp, setSyncTimestamp] = useState<string>('09:00:00');
  const [syncMessage, setSyncMessage] = useState<string>('');

  // 3. Chart & Modal States
  const [chartDisplayMode, setChartDisplayMode] = useState<ChartDisplayMode>('perf');
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isImageModalOpen, setIsImageModalOpen] = useState<boolean>(false);
  const [useRemoteImage, setUseRemoteImage] = useState<boolean>(false);
  const [imageSrcError, setImageSrcError] = useState<boolean>(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

  // 4. Clickable KPI Reasons Integration
  const {
    activeCell,
    activeRecord,
    getReasonRecord,
    openReasonModal,
    closeReasonModal,
    handleSaveReason,
  } = useKpiReasons(selectedMonth);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setUseRemoteImage(false);
    setImageSrcError(false);

    fetchPerfSektorData(selectedMonth).then((res) => {
      if (mounted) {
        setDataset(res.data);
        setSyncTimestamp(res.timestamp);
        setSyncMessage(res.message);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, [selectedMonth]);

  const handleRefresh = async () => {
    setIsLoading(true);
    const res = await fetchPerfSektorData(selectedMonth);
    setDataset(res.data);
    setSyncTimestamp(res.timestamp);
    setSyncMessage(res.message);
    setIsLoading(false);
  };

  // Other month dataset for MoM comparison
  const comparisonMonth: PerfSektorMonth = selectedMonth === 'NOVEMBER' ? 'OKTOBER' : 'NOVEMBER';
  const prevDataset = PERF_SEKTOR_DATASETS.OKTOBER;
  const novDataset = PERF_SEKTOR_DATASETS.NOVEMBER;

  // Available Sektors filtered by selected Service Area
  const availableSektorNames = useMemo(() => {
    const rows =
      selectedSaFilter === 'ALL'
        ? dataset.sektorRows
        : dataset.sektorRows.filter((r) => r.serviceArea === selectedSaFilter);
    return rows.map((r) => r.sektor);
  }, [dataset.sektorRows, selectedSaFilter]);

  // Scoped Sektor rows (filtered by Service Area only — used for Summary Cards & Charts)
  const saScopedRows = useMemo(() => {
    return selectedSaFilter === 'ALL'
      ? dataset.sektorRows
      : dataset.sektorRows.filter((r) => r.serviceArea === selectedSaFilter);
  }, [dataset.sektorRows, selectedSaFilter]);

  // Active summary row (BRANCH if ALL, or aggregated selected Service Area)
  const activeSummaryRow = useMemo(() => {
    if (selectedSaFilter === 'ALL') return dataset.branchRow;
    return computeSubtotalRow(
      `subtotal-${selectedMonth}-${selectedSaFilter}`,
      `SUBTOTAL SA ${selectedSaFilter}`,
      selectedSaFilter,
      saScopedRows,
      dataset.branchRow.target100,
      dataset.branchRow.target101
    );
  }, [dataset.branchRow, saScopedRows, selectedMonth, selectedSaFilter]);

  // Previous month summary row for MoM delta (when viewing NOVEMBER, compare with OKTOBER)
  const prevSummaryRow = useMemo(() => {
    if (selectedMonth !== 'NOVEMBER') return null;
    if (selectedSaFilter === 'ALL') return prevDataset.branchRow;
    const prevRows = prevDataset.sektorRows.filter((r) => r.serviceArea === selectedSaFilter);
    return computeSubtotalRow(
      `subtotal-OKTOBER-${selectedSaFilter}`,
      `SUBTOTAL SA ${selectedSaFilter}`,
      selectedSaFilter,
      prevRows,
      prevDataset.branchRow.target100,
      prevDataset.branchRow.target101
    );
  }, [prevDataset, selectedMonth, selectedSaFilter]);

  const momDeltaPerf = useMemo(() => {
    if (!prevSummaryRow) return null;
    return Number((activeSummaryRow.perfAsgar30Hari - prevSummaryRow.perfAsgar30Hari).toFixed(2));
  }, [activeSummaryRow, prevSummaryRow]);

  // Filtered table rows (Service Area + Sektor + Status + Search)
  const filteredSektorRows = useMemo(() => {
    return dataset.sektorRows.filter((r) => {
      if (selectedSaFilter !== 'ALL' && r.serviceArea !== selectedSaFilter) return false;
      if (selectedSektorFilter !== 'ALL' && r.sektor !== selectedSektorFilter) return false;
      if (selectedStatusFilter === 'COMPLY_101' && r.perfAsgar30Hari < r.target101) return false;
      if (selectedStatusFilter === 'COMPLY_100' && r.perfAsgar30Hari < r.target100) return false;
      if (selectedStatusFilter === 'UNDER_101' && r.perfAsgar30Hari >= r.target101) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        if (
          !r.sektor.toLowerCase().includes(q) &&
          !r.serviceArea.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    dataset.sektorRows,
    selectedSaFilter,
    selectedSektorFilter,
    selectedStatusFilter,
    searchQuery,
  ]);

  // Summary metrics for scoped sectors
  const comply101Count = useMemo(
    () => saScopedRows.filter((r) => r.perfAsgar30Hari >= r.target101).length,
    [saScopedRows]
  );

  const sortedByPerf = useMemo(
    () => [...saScopedRows].sort((a, b) => b.perfAsgar30Hari - a.perfAsgar30Hari),
    [saScopedRows]
  );
  const topSektor = sortedByPerf[0] || dataset.branchRow;
  const bottomSektor = sortedByPerf[sortedByPerf.length - 1] || dataset.branchRow;

  // Chart 1 data: Sektor Performance / Ticket Volume
  const sektorChartData = useMemo(() => {
    const rows =
      filteredSektorRows.length > 0 ? filteredSektorRows : saScopedRows;
    return rows.map((r) => ({
      sektor: r.sektor,
      serviceArea: r.serviceArea,
      perfAsgar30Hari: r.perfAsgar30Hari,
      target100: r.target100,
      target101: r.target101,
      totalTiket: r.totalTiket,
      noGaul: r.noGaul,
      totalGaul: r.totalGaul,
      sisaToleransi: r.sisaToleransiGaul,
    }));
  }, [filteredSektorRows, saScopedRows]);

  // Chart 2 data: Oktober (B22:O40) vs November (B2:O20) comparison
  const monthComparisonData = useMemo(() => {
    const oktRows =
      selectedSaFilter === 'ALL'
        ? prevDataset.sektorRows
        : prevDataset.sektorRows.filter((r) => r.serviceArea === selectedSaFilter);
    const novRows =
      selectedSaFilter === 'ALL'
        ? novDataset.sektorRows
        : novDataset.sektorRows.filter((r) => r.serviceArea === selectedSaFilter);

    const oktMap = new Map(oktRows.map((r) => [r.sektor, r]));
    return novRows.map((novRow) => {
      const oktRow = oktMap.get(novRow.sektor);
      return {
        sektor: novRow.sektor,
        oktober: oktRow ? oktRow.perfAsgar30Hari : 0,
        november: novRow.perfAsgar30Hari,
        delta: oktRow
          ? Number((novRow.perfAsgar30Hari - oktRow.perfAsgar30Hari).toFixed(2))
          : 0,
      };
    });
  }, [prevDataset.sektorRows, novDataset.sektorRows, selectedSaFilter]);

  const hasActiveFilter =
    selectedSaFilter !== 'ALL' ||
    selectedSektorFilter !== 'ALL' ||
    selectedStatusFilter !== 'ALL' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setSelectedSaFilter('ALL');
    setSelectedSektorFilter('ALL');
    setSelectedStatusFilter('ALL');
    setSearchQuery('');
  };

  // Export CSV
  const handleExportCsv = () => {
    const headers = [
      'SERVICE AREA',
      'SEKTOR',
      'TOTAL TIKET',
      `JUMLAH GAUL ${dataset.prevMonthColLabel}`,
      `JUMLAH GAUL ${dataset.currMonthColLabel}`,
      'TOTAL GAUL',
      'NO GAUL',
      'PERF ASGAR 30 HARI',
      'TARGET 100%',
      'TARGET 101%',
      'TARGET GAUL TEKNIS (92,63%)',
      'SISA TOLERANSI GAUL',
      'TARGET MAX GAUL /HARI',
      dataset.perfOnlyColLabel,
      'IMPROVE TIKET',
      'PERF ASGAR 30 HARI AFTER IMPROVE TIKET',
      dataset.perfAfterMonthColLabel,
    ];

    const exportRows = [...filteredSektorRows, dataset.branchRow];
    const csvRows = exportRows.map((r) => [
      `"${r.serviceArea}"`,
      `"${r.sektor}"`,
      r.totalTiket,
      r.gaulPrevMonth,
      r.gaulCurrMonth,
      r.totalGaul,
      r.noGaul,
      formatComma(r.perfAsgar30Hari),
      formatComma(r.target100),
      formatComma(r.target101),
      r.targetGaulTeknis,
      r.sisaToleransiGaul,
      r.targetMaxGaulPerHari,
      formatComma(r.perfAsgarOnlyMonth),
      r.improveTiket === null ? '' : r.improveTiket,
      formatComma(r.perfAsgar30HariAfterImprove),
      formatComma(r.perfAsgarMonthAfterImprove),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(';'), ...csvRows.map((e) => e.join(';'))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `PERF_SEKTOR_ASGAR_${selectedMonth}_${selectedSaFilter}_${dataset.range.replace(':', '_')}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Render clickable numeric cell integrated with KpiReasonModal (REASON KPI sheet)
  const renderClickableCell = (
    row: PerfSektorRow,
    indicatorName: string,
    indicatorCode: string,
    valueDisplay: string,
    targetDisplay: string,
    status: KpiAchievementStatus,
    extraClass: string = '',
    align: 'right' | 'center' = 'right'
  ) => {
    const ctx: KpiCellContext = {
      sourcePage: 'PERF SEKTOR (ASGAR)',
      tahun: '2026',
      bulan: selectedMonth,
      serviceArea: row.serviceArea,
      sektor: row.sektor,
      indicatorName,
      indicatorCode,
      valueDisplay,
      targetDisplay,
      status,
    };
    const hasReason = Boolean(getReasonRecord(ctx)?.reason?.trim());

    return (
      <td
        key={`${row.id}-${indicatorCode}`}
        onClick={() => openReasonModal(ctx)}
        title={`Klik untuk lihat / tambah reason (${row.sektor} - ${indicatorName})`}
        className={`px-2.5 py-1.5 font-mono tabular-nums text-[11px] border-r border-slate-200 whitespace-nowrap cursor-pointer hover:ring-1 hover:ring-inset hover:ring-slate-400 transition-colors relative ${
          align === 'center' ? 'text-center' : 'text-right'
        } ${extraClass}`}
      >
        {valueDisplay}
        {hasReason && (
          <span
            className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-indigo-500"
            title="Sudah ada reason tersimpan"
          />
        )}
      </td>
    );
  };

  const renderDataRow = (row: PerfSektorRow) => {
    const isBranch = row.rowType === 'branch';
    const isSubtotal = row.rowType === 'sa_subtotal';
    const isSummary = isBranch || isSubtotal;
    const isPerfComply = row.perfAsgar30Hari >= row.target101;
    const isOnlyComply = row.perfAsgarOnlyMonth >= row.target101;
    const isAfter30Comply = row.perfAsgar30HariAfterImprove >= row.target101;
    const isAfterMonthComply = row.perfAsgarMonthAfterImprove >= row.target101;

    const perfStatus: KpiAchievementStatus = isPerfComply ? 'TERCAPAI' : 'TIDAK TERCAPAI';
    const gaulStatus: KpiAchievementStatus =
      row.sisaToleransiGaul >= 0 ? 'TERCAPAI' : 'TIDAK TERCAPAI';

    const baseRowClass = isBranch
      ? 'bg-slate-800 text-white font-bold'
      : isSubtotal
      ? 'bg-slate-100 text-slate-900 font-bold'
      : 'bg-white hover:bg-slate-50/90 text-slate-800';

    const stickyCellBg = isBranch
      ? 'bg-slate-800 text-white font-bold'
      : isSubtotal
      ? 'bg-slate-100 text-slate-900 font-bold'
      : 'bg-white text-slate-900';

    const standardCellClass = isBranch
      ? 'text-slate-100 hover:bg-slate-700'
      : isSubtotal
      ? 'text-slate-900 font-bold hover:bg-slate-200/70'
      : 'text-slate-700 hover:bg-slate-100';

    const perfCellColor = (comply: boolean) =>
      comply
        ? isBranch
          ? 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-800/70 font-bold'
          : 'bg-emerald-50/95 text-emerald-800 hover:bg-emerald-100/90 font-semibold'
        : isBranch
        ? 'bg-rose-900/65 text-rose-200 hover:bg-rose-800/70 font-bold'
        : 'bg-rose-50/95 text-rose-800 hover:bg-rose-100/90 font-semibold';

    const sisaColor = isBranch
      ? 'bg-amber-400/20 text-amber-200 hover:bg-amber-400/30 font-bold'
      : row.sisaToleransiGaul < 0
      ? 'bg-amber-100/80 text-rose-700 hover:bg-amber-200/80 font-bold'
      : 'bg-amber-50/90 text-slate-900 hover:bg-amber-100 font-semibold';

    return (
      <tr key={row.id} className={`${baseRowClass} transition-colors`}>
        {/* Col 1: SEKTOR (sticky left) */}
        <td
          className={`sticky left-0 z-10 px-3 py-1.5 text-[11px] border-r border-slate-200 whitespace-nowrap min-w-[140px] ${stickyCellBg} ${
            isSummary ? 'font-bold' : 'font-semibold'
          }`}
        >
          {row.sektor}
        </td>

        {/* Col 2: SERVICE AREA */}
        <td
          className={`sticky left-[140px] z-10 px-2.5 py-1.5 text-[10px] text-center border-r border-slate-200 whitespace-nowrap min-w-[105px] ${stickyCellBg}`}
        >
          {isBranch ? (
            <span className="px-2 py-0.5 rounded-md bg-slate-700 text-slate-100 font-bold">
              ALL SA
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-bold">
              SA {row.serviceArea}
            </span>
          )}
        </td>

        {/* Col 3: TOTAL TIKET */}
        {renderClickableCell(
          row,
          'TOTAL TIKET',
          'totalTiket',
          formatInt(row.totalTiket),
          '-',
          'INFO',
          standardCellClass,
          'center'
        )}

        {/* Col 4: JUMLAH GAUL - BULAN SEBELUMNYA */}
        {renderClickableCell(
          row,
          `JUMLAH GAUL (${dataset.prevMonthColLabel})`,
          'gaulPrevMonth',
          formatInt(row.gaulPrevMonth),
          '-',
          'INFO',
          standardCellClass,
          'center'
        )}

        {/* Col 5: JUMLAH GAUL - BULAN AKTIF */}
        {renderClickableCell(
          row,
          `JUMLAH GAUL (${dataset.currMonthColLabel})`,
          'gaulCurrMonth',
          formatInt(row.gaulCurrMonth),
          String(row.targetGaulTeknis),
          gaulStatus,
          standardCellClass,
          'center'
        )}

        {/* Col 6: TOTAL GAUL */}
        {renderClickableCell(
          row,
          'TOTAL GAUL',
          'totalGaul',
          formatInt(row.totalGaul),
          String(row.targetGaulTeknis),
          gaulStatus,
          standardCellClass,
          'center'
        )}

        {/* Col 7: NO GAUL */}
        {renderClickableCell(
          row,
          'NO GAUL',
          'noGaul',
          formatInt(row.noGaul),
          '-',
          'INFO',
          standardCellClass,
          'center'
        )}

        {/* Col 8: PERF ASGAR 30 HARI */}
        {renderClickableCell(
          row,
          'PERF ASGAR 30 HARI',
          'perfAsgar30Hari',
          formatComma(row.perfAsgar30Hari),
          `${formatComma(row.target101)}%`,
          perfStatus,
          perfCellColor(isPerfComply),
          'center'
        )}

        {/* Col 9: TARGET 100% */}
        {renderClickableCell(
          row,
          'TARGET 100%',
          'target100',
          formatComma(row.target100),
          `${formatComma(row.target100)}%`,
          'INFO',
          standardCellClass,
          'center'
        )}

        {/* Col 10: TARGET 101% */}
        {renderClickableCell(
          row,
          'TARGET 101%',
          'target101',
          formatComma(row.target101),
          `${formatComma(row.target101)}%`,
          'INFO',
          standardCellClass,
          'center'
        )}

        {/* Col 11: TARGET GAUL TEKNIS (92,63%) */}
        {renderClickableCell(
          row,
          'TARGET GAUL TEKNIS (92,63%)',
          'targetGaulTeknis',
          formatInt(row.targetGaulTeknis),
          '-',
          'INFO',
          standardCellClass,
          'center'
        )}

        {/* Col 12: SISA TOLERANSI GAUL */}
        {renderClickableCell(
          row,
          'SISA TOLERANSI GAUL',
          'sisaToleransiGaul',
          String(row.sisaToleransiGaul),
          '>= 0',
          gaulStatus,
          sisaColor,
          'center'
        )}

        {/* Col 13: TARGET MAX GAUL /HARI */}
        {renderClickableCell(
          row,
          'TARGET MAX GAUL /HARI',
          'targetMaxGaulPerHari',
          String(row.targetMaxGaulPerHari),
          '<= 0',
          row.targetMaxGaulPerHari <= 0 ? 'TERCAPAI' : 'TIDAK TERCAPAI',
          standardCellClass,
          'center'
        )}

        {/* Col 14: PERF ASGAR ONLY [MONTH] */}
        {renderClickableCell(
          row,
          dataset.perfOnlyColLabel,
          'perfAsgarOnlyMonth',
          formatComma(row.perfAsgarOnlyMonth),
          `${formatComma(row.target101)}%`,
          isOnlyComply ? 'TERCAPAI' : 'TIDAK TERCAPAI',
          perfCellColor(isOnlyComply),
          'center'
        )}

        {/* Col 15: IMPROVE TIKET */}
        {renderClickableCell(
          row,
          'IMPROVE TIKET',
          'improveTiket',
          row.improveTiket === null ? '-' : formatInt(row.improveTiket),
          '-',
          'INFO',
          standardCellClass,
          'center'
        )}

        {/* Col 16: PERF ASGAR 30 HARI AFTER IMPROVE TIKET */}
        {renderClickableCell(
          row,
          'PERF ASGAR 30 HARI AFTER IMPROVE TIKET',
          'perfAsgar30HariAfterImprove',
          formatComma(row.perfAsgar30HariAfterImprove),
          `${formatComma(row.target101)}%`,
          isAfter30Comply ? 'TERCAPAI' : 'TIDAK TERCAPAI',
          perfCellColor(isAfter30Comply),
          'center'
        )}

        {/* Col 17: PERF ASGAR [MONTH] AFTER IMPROVE TIKET */}
        {renderClickableCell(
          row,
          dataset.perfAfterMonthColLabel,
          'perfAsgarMonthAfterImprove',
          formatComma(row.perfAsgarMonthAfterImprove),
          `${formatComma(row.target101)}%`,
          isAfterMonthComply ? 'TERCAPAI' : 'TIDAK TERCAPAI',
          perfCellColor(isAfterMonthComply),
          'center'
        )}
      </tr>
    );
  };

  return (
    <div className="space-y-6" id="ticket-performance-dashboard-container">
      {/* ===================================================================
          1. HEADER, DROPDOWN FILTERS (BULAN & SERVICE AREA) & SUMMARY STRIP
         =================================================================== */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-red-600">Performansi Assurance</span>
              <span aria-hidden="true">·</span>
              <span>Sheet: {PERF_SEKTOR_SPREADSHEET_CONFIG.sheetName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Range Aktif: {dataset.range}</span>
              <span aria-hidden="true">·</span>
              <span>{dataset.sourceNote}</span>
              <span aria-hidden="true">·</span>
              <span>Sync: {syncTimestamp}</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              ASSURANCE GUARANTEE — PERF SEKTOR ({selectedMonth})
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              Spreadsheet ID: {PERF_SEKTOR_SPREADSHEET_CONFIG.spreadsheetId} · GID:{' '}
              {PERF_SEKTOR_SPREADSHEET_CONFIG.gid}
            </p>
          </div>

          {/* Dropdown Filters (Bulan & Service Area) + Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dropdown Filter Bulan */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50/80 hover:bg-red-100/70 border border-red-200 rounded-xl transition-colors focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-400 shadow-2xs">
              <Calendar className="w-4 h-4 text-red-600 shrink-0" />
              <label
                htmlFor="perf-sektor-month-select"
                className="text-xs font-bold text-red-700 whitespace-nowrap"
              >
                Filter Bulan:
              </label>
              <select
                id="perf-sektor-month-select"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value as PerfSektorMonth)}
                aria-label="Filter Bulan PERF SEKTOR"
                className="bg-transparent text-xs font-extrabold text-slate-900 pr-1 py-0.5 focus:outline-none cursor-pointer"
              >
                {PERF_SEKTOR_MONTH_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Dropdown Filter Service Area */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-xl transition-colors focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-400">
              <Building2 className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <label
                htmlFor="perf-sektor-sa-select"
                className="text-xs font-semibold text-slate-500 whitespace-nowrap"
              >
                Service Area:
              </label>
              <select
                id="perf-sektor-sa-select"
                value={selectedSaFilter}
                onChange={(e) => {
                  setSelectedSaFilter(e.target.value);
                  setSelectedSektorFilter('ALL');
                }}
                aria-label="Filter Service Area PERF SEKTOR"
                className="bg-transparent text-xs font-bold text-slate-900 pr-1 py-0.5 focus:outline-none cursor-pointer"
              >
                <option value="ALL">Semua Service Area (7 SA)</option>
                {PERF_SEKTOR_SERVICE_AREAS.map((sa) => (
                  <option key={sa} value={sa}>
                    SA {sa}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setIsImageModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Lihat Gambar Tabel Asli dari Google Sheets"
            >
              <Eye className="w-3.5 h-3.5 text-red-600" />
              <span>Gambar Tabel Asli</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Unduh Data PERF SEKTOR ke CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Export CSV</span>
            </button>

            <a
              href={PERF_SEKTOR_SPREADSHEET_CONFIG.editUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
              <span>Buka Sheet</span>
            </a>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Sinkron...' : 'Sinkronkan'}</span>
            </button>

            <AIEvaluationButton onClick={() => setIsAiModalOpen(true)} />
          </div>
        </div>

        {/* 4-Card Executive Summary Strip (Klik angka langsung membuka Reason KPI) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100">
          {/* Card 1: Perf Asgar 30 Hari */}
          <div
            onClick={() =>
              openReasonModal({
                sourcePage: 'PERF SEKTOR (ASGAR)',
                tahun: '2026',
                bulan: selectedMonth,
                serviceArea: activeSummaryRow.serviceArea,
                sektor: activeSummaryRow.sektor,
                indicatorName: 'PERF ASGAR 30 HARI',
                indicatorCode: 'perfAsgar30Hari',
                valueDisplay: `${formatComma(activeSummaryRow.perfAsgar30Hari)}%`,
                targetDisplay: `${formatComma(activeSummaryRow.target101)}%`,
                status:
                  activeSummaryRow.perfAsgar30Hari >= activeSummaryRow.target101
                    ? 'TERCAPAI'
                    : 'TIDAK TERCAPAI',
              })
            }
            title="Klik untuk lihat / tambah reason KPI"
            className="p-4 bg-slate-50/80 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 cursor-pointer transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Perf Asgar 30 Hari ({selectedSaFilter === 'ALL' ? 'BRANCH' : `SA ${selectedSaFilter}`})
              </span>
              <Award className="w-4 h-4 text-red-600" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span
                className={`text-2xl font-bold font-mono tabular-nums ${
                  activeSummaryRow.perfAsgar30Hari >= activeSummaryRow.target101
                    ? 'text-emerald-700'
                    : 'text-rose-700'
                }`}
              >
                {formatComma(activeSummaryRow.perfAsgar30Hari)}%
              </span>
              <span className="text-xs font-mono text-slate-500">
                Target 101%: {formatComma(activeSummaryRow.target101)}%
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-600 font-mono tabular-nums">
              <span>Target 100%: {formatComma(activeSummaryRow.target100)}%</span>
              {momDeltaPerf !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      momDeltaPerf >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {momDeltaPerf >= 0 ? '+' : ''}
                    {formatComma(momDeltaPerf)}% vs OKT
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Card 2: Total Tiket, No Gaul & Total Gaul */}
          <div
            onClick={() =>
              openReasonModal({
                sourcePage: 'PERF SEKTOR (ASGAR)',
                tahun: '2026',
                bulan: selectedMonth,
                serviceArea: activeSummaryRow.serviceArea,
                sektor: activeSummaryRow.sektor,
                indicatorName: 'TOTAL TIKET & JUMLAH GAUL',
                indicatorCode: 'totalTiket',
                valueDisplay: `${formatInt(activeSummaryRow.totalTiket)} Tiket (${formatInt(
                  activeSummaryRow.totalGaul
                )} Gaul)`,
                targetDisplay: `Max Gaul: ${formatInt(activeSummaryRow.targetGaulTeknis)}`,
                status:
                  activeSummaryRow.sisaToleransiGaul >= 0 ? 'TERCAPAI' : 'TIDAK TERCAPAI',
              })
            }
            title="Klik untuk lihat / tambah reason KPI"
            className="p-4 bg-slate-50/80 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 cursor-pointer transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Volume Tiket &amp; Status Gaul</span>
              <Ticket className="w-4 h-4 text-sky-700" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {formatInt(activeSummaryRow.totalTiket)}
              </span>
              <span className="text-xs font-mono text-slate-500">Total Tiket</span>
            </div>
            <div className="mt-1.5 flex items-center gap-3 text-xs font-mono tabular-nums">
              <span className="text-emerald-700 font-semibold">
                No Gaul: {formatInt(activeSummaryRow.noGaul)}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                |
              </span>
              <span className="text-rose-700 font-semibold">
                Total Gaul: {formatInt(activeSummaryRow.totalGaul)}
              </span>
            </div>
          </div>

          {/* Card 3: Target Gaul Teknis & Sisa Toleransi */}
          <div
            onClick={() =>
              openReasonModal({
                sourcePage: 'PERF SEKTOR (ASGAR)',
                tahun: '2026',
                bulan: selectedMonth,
                serviceArea: activeSummaryRow.serviceArea,
                sektor: activeSummaryRow.sektor,
                indicatorName: 'SISA TOLERANSI GAUL',
                indicatorCode: 'sisaToleransiGaul',
                valueDisplay: String(activeSummaryRow.sisaToleransiGaul),
                targetDisplay: `Target Gaul Teknis: ${formatInt(activeSummaryRow.targetGaulTeknis)}`,
                status:
                  activeSummaryRow.sisaToleransiGaul >= 0 ? 'TERCAPAI' : 'TIDAK TERCAPAI',
              })
            }
            title="Klik untuk lihat / tambah reason KPI"
            className="p-4 bg-slate-50/80 hover:bg-slate-100/80 rounded-xl border border-slate-200/80 cursor-pointer transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Toleransi Gaul Teknis (92,63%)</span>
              <BarChart3 className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span
                className={`text-2xl font-bold font-mono tabular-nums ${
                  activeSummaryRow.sisaToleransiGaul >= 0 ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {activeSummaryRow.sisaToleransiGaul > 0
                  ? `+${activeSummaryRow.sisaToleransiGaul}`
                  : activeSummaryRow.sisaToleransiGaul}
              </span>
              <span className="text-xs text-slate-500">Sisa Toleransi Gaul</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-600 font-mono tabular-nums">
              <span>Target Teknis: {formatInt(activeSummaryRow.targetGaulTeknis)}</span>
              <span aria-hidden="true">·</span>
              <span>Max/Hari: {activeSummaryRow.targetMaxGaulPerHari}</span>
            </div>
          </div>

          {/* Card 4: Kepatuhan Sektor */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Kepatuhan Sektor ({selectedSaFilter === 'ALL' ? 'Branch' : `SA ${selectedSaFilter}`})
              </span>
              <Layers className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
                {comply101Count}/{saScopedRows.length}
              </span>
              <span className="text-xs text-slate-500">Sektor ≥ 92,63%</span>
            </div>
            <div className="mt-1.5 text-xs text-slate-600 truncate">
              <span>
                Top: <strong className="text-slate-900">{topSektor.sektor}</strong> (
                <span className="font-mono">{formatComma(topSektor.perfAsgar30Hari)}%</span>)
              </span>
              <span className="mx-1.5 text-slate-300">·</span>
              <span>
                Min: <strong className="text-rose-700">{bottomSektor.sektor}</strong> (
                <span className="font-mono">{formatComma(bottomSektor.perfAsgar30Hari)}%</span>)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
          2. INTERACTIVE CHARTS SECTION
         =================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Chart (7 cols): Perf Asgar 30 Hari / Volume Tiket per Sektor */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {chartDisplayMode === 'perf'
                  ? `Komparasi Perf Asgar 30 Hari per Sektor (${selectedMonth})`
                  : `Volume Tiket & Jumlah Gaul per Sektor (${selectedMonth})`}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {chartDisplayMode === 'perf'
                  ? 'Perbandingan capaian Assurance Guarantee terhadap Target 100% (91,71%) dan Target 101% (92,63%).'
                  : 'Distribusi total tiket vs tiket gaul per sektor pada scope Service Area terpilih.'}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={chartDisplayMode}
                onChange={(e) => setChartDisplayMode(e.target.value as ChartDisplayMode)}
                aria-label="Mode Tampilan Grafik PERF SEKTOR"
                className="px-2.5 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="perf">Perf Asgar 30 Hari (%)</option>
                <option value="volume">Total Tiket vs Gaul</option>
              </select>
            </div>
          </div>

          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartDisplayMode === 'perf' ? (
                <BarChart
                  data={sektorChartData}
                  margin={{ top: 10, right: 16, left: -12, bottom: 52 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="sektor"
                    angle={-30}
                    textAnchor="end"
                    interval={0}
                    height={64}
                    tick={{ fontSize: 10, fontWeight: 600, fill: '#334155' }}
                  />
                  <YAxis domain={[65, 102]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`${formatComma(Number(val))}%`, 'Perf Asgar 30 Hari']}
                  />
                  <ReferenceLine
                    y={91.71}
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                    label={{ value: '100%: 91,71%', fill: '#d97706', fontSize: 10, position: 'insideBottomRight' }}
                  />
                  <ReferenceLine
                    y={92.63}
                    stroke="#dc2626"
                    strokeDasharray="4 4"
                    label={{ value: '101%: 92,63%', fill: '#dc2626', fontSize: 10, position: 'insideTopRight' }}
                  />
                  <Bar dataKey="perfAsgar30Hari" name="Perf Asgar 30 Hari (%)" radius={[5, 5, 0, 0]}>
                    {sektorChartData.map((entry) => (
                      <Cell
                        key={entry.sektor}
                        fill={entry.perfAsgar30Hari >= entry.target101 ? '#059669' : '#dc2626'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <BarChart
                  data={sektorChartData}
                  margin={{ top: 10, right: 16, left: -10, bottom: 52 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="sektor"
                    angle={-30}
                    textAnchor="end"
                    interval={0}
                    height={64}
                    tick={{ fontSize: 10, fontWeight: 600, fill: '#334155' }}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="noGaul" name="No Gaul" stackId="tiket" fill="#059669" />
                  <Bar
                    dataKey="totalGaul"
                    name="Total Gaul"
                    stackId="tiket"
                    fill="#dc2626"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Chart (5 cols): Oktober vs November Comparison */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  {momDeltaPerf !== null && momDeltaPerf < 0 ? (
                    <TrendingDown className="w-4 h-4 text-rose-600 shrink-0" />
                  ) : momDeltaPerf !== null && momDeltaPerf > 0 ? (
                    <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <Minus className="w-4 h-4 text-slate-600 shrink-0" />
                  )}
                  <span>Perbandingan Oktober vs November</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Range B22:O40 (Oktober) vs Range B2:O20 (November)
                </p>
              </div>

              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                {selectedSaFilter === 'ALL' ? 'BRANCH' : `SA ${selectedSaFilter}`}
              </span>
            </div>

            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthComparisonData}
                  margin={{ top: 10, right: 12, left: -14, bottom: 48 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="sektor"
                    angle={-30}
                    textAnchor="end"
                    interval={0}
                    height={60}
                    tick={{ fontSize: 9.5, fontWeight: 600, fill: '#334155' }}
                  />
                  <YAxis domain={[65, 102]} tick={{ fontSize: 10.5, fill: '#64748b' }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(val: any, name: string) => [`${formatComma(Number(val))}%`, name]}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <ReferenceLine y={92.63} stroke="#dc2626" strokeDasharray="4 4" />
                  <Bar
                    dataKey="oktober"
                    name="Oktober (B22:O40)"
                    fill="#94a3b8"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar
                    dataKey="november"
                    name="November (B2:O20)"
                    fill="#dc2626"
                    radius={[3, 3, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div
            className={`mt-3 p-3.5 rounded-xl text-xs border ${
              activeSummaryRow.perfAsgar30Hari >= activeSummaryRow.target101
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                : 'bg-amber-50/70 border-amber-200 text-amber-950'
            }`}
          >
            {activeSummaryRow.perfAsgar30Hari >= activeSummaryRow.target101 ? (
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Capaian <strong>{selectedSaFilter === 'ALL' ? 'BRANCH' : `SA ${selectedSaFilter}`}</strong>{' '}
                  bulan {selectedMonth} sebesar{' '}
                  <strong className="font-mono">{formatComma(activeSummaryRow.perfAsgar30Hari)}%</strong>{' '}
                  telah memenuhi Target 101% ({formatComma(activeSummaryRow.target101)}%).
                </span>
              </div>
            ) : (
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Fokus Perbaikan ({selectedMonth}):</strong>{' '}
                  {saScopedRows.filter((r) => r.perfAsgar30Hari < r.target101).length} sektor masih di
                  bawah Target 101% (92,63%), dengan defisit toleransi{' '}
                  <strong className="font-mono">{activeSummaryRow.sisaToleransiGaul}</strong> gaul. Klik
                  angka pada tabel di bawah untuk mengisi reason KPI.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===================================================================
          3. MAIN PERF SEKTOR DATA TABLE (B2:O20 & B22:O40) WITH CLICKABLE NUMBERS
         =================================================================== */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
        {/* Dark Table Banner */}
        <div className="px-5 py-3.5 bg-slate-800 text-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <FileSpreadsheet className="w-4 h-4 text-slate-200 shrink-0" />
            <h3 className="text-sm font-bold tracking-wide text-white">
              {dataset.title} — {dataset.sheetSectionTitle} (RANGE {dataset.range})
            </h3>
            <span className="text-[11px] font-mono text-slate-300 bg-slate-700 px-2 py-0.5 rounded-md">
              {dataset.sourceNote}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-200 font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-100 border border-emerald-400 inline-block" />
              <span>≥ 92,63% (Comply)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-100 border border-rose-300 inline-block" />
              <span>&lt; 92,63% (Under Target)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block" />
              <span>Klik angka untuk Reason KPI</span>
            </span>
          </div>
        </div>

        {/* Dropdown Filter Toolbar */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dropdown Filter Bulan (Tabel) */}
            <div className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-400">
              <Calendar className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value as PerfSektorMonth)}
                aria-label="Filter Bulan Tabel PERF SEKTOR"
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                {PERF_SEKTOR_MONTH_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Bulan {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Dropdown Filter Service Area */}
            <select
              value={selectedSaFilter}
              onChange={(e) => {
                setSelectedSaFilter(e.target.value);
                setSelectedSektorFilter('ALL');
              }}
              aria-label="Filter Service Area Tabel"
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400/25 cursor-pointer"
            >
              <option value="ALL">Semua Service Area (7 SA)</option>
              {PERF_SEKTOR_SERVICE_AREAS.map((sa) => (
                <option key={sa} value={sa}>
                  SA {sa}
                </option>
              ))}
            </select>

            {/* Dropdown Filter Sektor */}
            <select
              value={selectedSektorFilter}
              onChange={(e) => setSelectedSektorFilter(e.target.value)}
              aria-label="Filter Sektor Tabel"
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400/25 cursor-pointer"
            >
              <option value="ALL">Semua Sektor ({availableSektorNames.length})</option>
              {availableSektorNames.map((sek) => (
                <option key={sek} value={sek}>
                  {sek}
                </option>
              ))}
            </select>

            {/* Dropdown Filter Status */}
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value as StatusFilterMode)}
              aria-label="Filter Status Target"
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400/25 cursor-pointer"
            >
              <option value="ALL">Semua Status Capaian</option>
              <option value="COMPLY_101">Comply Target 101% (≥ 92,63%)</option>
              <option value="COMPLY_100">Comply Target 100% (≥ 91,71%)</option>
              <option value="UNDER_101">Di Bawah Target 101% (&lt; 92,63%)</option>
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-2.5 py-1.5 text-xs font-bold text-red-600 hover:text-red-700 underline cursor-pointer"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Sektor / Service Area..."
                className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400/25"
              />
            </div>
            <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
              {filteredSektorRows.length} sektor
            </span>
          </div>
        </div>

        {/* Exact Spreadsheet Grid Table */}
        <div className="overflow-x-auto max-h-[680px]">
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-20 shadow-xs">
              <tr className="text-white text-[10px] font-bold uppercase tracking-wider text-center">
                <th
                  rowSpan={2}
                  className="sticky left-0 z-30 bg-red-800 px-3 py-2.5 border-r border-b border-red-900/60 min-w-[140px] text-left"
                >
                  SEKTOR
                </th>
                <th
                  rowSpan={2}
                  className="sticky left-[140px] z-30 bg-red-800 px-2.5 py-2.5 border-r border-b border-red-900/60 min-w-[105px]"
                >
                  SERVICE AREA
                </th>
                <th
                  rowSpan={2}
                  className="bg-red-800 px-2.5 py-2.5 border-r border-b border-red-900/60 min-w-[82px]"
                >
                  TOTAL TIKET
                </th>
                <th
                  colSpan={2}
                  className="bg-red-800 px-2.5 py-1.5 border-r border-b border-red-900/60"
                >
                  JUMLAH GAUL
                </th>
                <th
                  rowSpan={2}
                  className="bg-red-800 px-2.5 py-2.5 border-r border-b border-red-900/60 min-w-[82px]"
                >
                  TOTAL GAUL
                </th>
                <th
                  rowSpan={2}
                  className="bg-red-800 px-2.5 py-2.5 border-r border-b border-red-900/60 min-w-[78px]"
                >
                  NO GAUL
                </th>
                <th
                  rowSpan={2}
                  className="bg-sky-700 px-2.5 py-2.5 border-r border-b border-sky-900/50 min-w-[104px]"
                >
                  PERF ASGAR 30 HARI
                </th>
                <th
                  rowSpan={2}
                  className="bg-red-800 px-2.5 py-2.5 border-r border-b border-red-900/60 min-w-[86px]"
                >
                  TARGET 100%
                </th>
                <th
                  rowSpan={2}
                  className="bg-red-800 px-2.5 py-2.5 border-r border-b border-red-900/60 min-w-[86px]"
                >
                  TARGET 101%
                </th>
                <th
                  rowSpan={2}
                  className="bg-red-800 px-2.5 py-2.5 border-r border-b border-red-900/60 min-w-[116px]"
                >
                  TARGET GAUL TEKNIS (92,63%)
                </th>
                <th
                  rowSpan={2}
                  className="bg-red-800 px-2.5 py-2.5 border-r border-b border-red-900/60 min-w-[104px]"
                >
                  SISA TOLERANSI GAUL
                </th>
                <th
                  rowSpan={2}
                  className="bg-red-800 px-2.5 py-2.5 border-r border-b border-red-900/60 min-w-[104px]"
                >
                  TARGET MAX GAUL /HARI
                </th>
                <th
                  rowSpan={2}
                  className="bg-sky-700 px-2.5 py-2.5 border-r border-b border-sky-900/50 min-w-[116px]"
                >
                  {dataset.perfOnlyColLabel}
                </th>
                <th
                  rowSpan={2}
                  className="bg-amber-800 px-2.5 py-2.5 border-r border-b border-amber-950/40 min-w-[88px]"
                >
                  IMPROVE TIKET
                </th>
                <th
                  rowSpan={2}
                  className="bg-amber-800 px-2.5 py-2.5 border-r border-b border-amber-950/40 min-w-[126px]"
                >
                  PERF ASGAR 30 HARI AFTER IMPROVE TIKET
                </th>
                <th
                  rowSpan={2}
                  className="bg-amber-800 px-2.5 py-2.5 border-b border-amber-950/40 min-w-[126px]"
                >
                  {dataset.perfAfterMonthColLabel}
                </th>
              </tr>
              <tr className="text-white text-[10px] font-bold uppercase tracking-wider text-center">
                <th className="bg-red-700 px-2.5 py-1.5 border-r border-b border-red-900/60 min-w-[84px]">
                  {dataset.prevMonthColLabel}
                </th>
                <th className="bg-red-700 px-2.5 py-1.5 border-r border-b border-red-900/60 min-w-[84px]">
                  {dataset.currMonthColLabel}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {filteredSektorRows.length === 0 ? (
                <tr>
                  <td colSpan={17} className="py-10 px-4 text-center text-xs text-slate-500">
                    Tidak ada data sektor yang sesuai dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                <>
                  {filteredSektorRows.map((row) => renderDataRow(row))}
                  {selectedSaFilter !== 'ALL' &&
                    filteredSektorRows.length > 0 &&
                    renderDataRow(activeSummaryRow)}
                  {renderDataRow(dataset.branchRow)}
                </>
              )}
            </tbody>
          </table>
        </div>

        {dataset.footerNote && (
          <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 text-xs font-mono text-slate-600">
            {dataset.footerNote}
          </div>
        )}
      </div>

      {/* ===================================================================
          4. IMAGE MODAL (ORIGINAL SPREADSHEET TABLE SNAPSHOT)
         =================================================================== */}
      {isImageModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold">
                  Snapshot Asli Google Sheets — {dataset.sheetSectionTitle} ({dataset.range})
                </h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  Sheet: {dataset.sheetName} · ID: {dataset.spreadsheetId}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  title="Perkecil"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono w-12 text-center">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  title="Perbesar"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel(1)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                  title="Reset Zoom"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsImageModalOpen(false)}
                  className="p-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white cursor-pointer ml-2"
                  title="Tutup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 p-4 flex items-start justify-center">
              {imageSrcError ? (
                <div className="p-8 text-center text-sm text-slate-600">
                  Gambar tabel tidak tersedia. Silakan buka langsung melalui Google Sheets.
                </div>
              ) : (
                <img
                  src={useRemoteImage ? dataset.remoteImageUrl : dataset.imageUrl}
                  alt={`Tabel Asli ${dataset.sheetSectionTitle}`}
                  referrerPolicy="no-referrer"
                  onError={() => {
                    if (!useRemoteImage) {
                      setUseRemoteImage(true);
                    } else {
                      setImageSrcError(true);
                    }
                  }}
                  style={{
                    transform: `scale(${zoomLevel})`,
                    transformOrigin: 'top center',
                  }}
                  className="max-w-full rounded-lg shadow-md transition-transform duration-150"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================
          5. AI EVALUATION MODAL & CLICKABLE REASON MODAL
         =================================================================== */}
      <AIEvaluationModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        tableName={`PERF SEKTOR (${dataset.sheetSectionTitle}) — Range ${dataset.range}`}
        dashboardContext={`Performansi Assurance Guarantee (ASGAR) per Sektor & Service Area dari Sheet PERF SEKTOR (${syncMessage || dataset.range})`}
        filterContext={{
          Bulan: selectedMonth,
          Range: dataset.range,
          ServiceArea: selectedSaFilter,
          Sektor: selectedSektorFilter,
          StatusFilter: selectedStatusFilter,
          BulanPembanding: comparisonMonth,
        }}
        summaryMetrics={{
          PerfAsgar30Hari: `${formatComma(activeSummaryRow.perfAsgar30Hari)}%`,
          Target100: `${formatComma(activeSummaryRow.target100)}%`,
          Target101: `${formatComma(activeSummaryRow.target101)}%`,
          TotalTiket: activeSummaryRow.totalTiket,
          TotalGaul: activeSummaryRow.totalGaul,
          NoGaul: activeSummaryRow.noGaul,
          TargetGaulTeknis: activeSummaryRow.targetGaulTeknis,
          SisaToleransiGaul: activeSummaryRow.sisaToleransiGaul,
          TargetMaxGaulPerHari: activeSummaryRow.targetMaxGaulPerHari,
          SektorComply101: `${comply101Count}/${saScopedRows.length}`,
        }}
        sampleRows={filteredSektorRows.map((r) => ({
          Sektor: r.sektor,
          ServiceArea: r.serviceArea,
          TotalTiket: r.totalTiket,
          TotalGaul: r.totalGaul,
          NoGaul: r.noGaul,
          PerfAsgar30Hari: `${formatComma(r.perfAsgar30Hari)}%`,
          Target101: `${formatComma(r.target101)}%`,
          SisaToleransiGaul: r.sisaToleransiGaul,
          TargetMaxGaulPerHari: r.targetMaxGaulPerHari,
        }))}
        promptNote="Evaluasi performa Assurance Guarantee (ASGAR) per sektor dan Service Area, identifikasi sektor penyumbang gaul tertinggi yang membuat sisa toleransi defisit, dan berikan rencana aksi penurunan gaul."
      />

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
