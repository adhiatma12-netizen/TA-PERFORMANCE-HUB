import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  BarChart3,
  Building2,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Filter,
  Layers,
  RefreshCw,
  RotateCcw,
  Search,
  TrendingUp,
  Trophy,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import {
  QeProgramDetailRow,
  QeServiceAreaMonthlyRow,
  QeSheetDataset,
} from '../types/qePotret';
import { QE_SHEET_DATASET, QE_SPREADSHEET_CONFIG } from '../data/qePotretDatabase';
import { fetchQeSheetData } from '../lib/qePotretService';
import AIEvaluationModal, { AIEvaluationButton } from './AIEvaluationModal';
import KpiReasonModal from './KpiReasonModal';
import { useKpiReasons } from '../lib/useKpiReasons';
import { KpiCellContext } from '../lib/kpiReasonService';

type QeMenuSection = 'all' | 'performansi' | 'detail_program';
type SaSortMode = 'rank_asc' | 'rank_desc' | 'sheet_order';
type DetailViewMode = 'grouped' | 'rank_asc' | 'programs_only';

function formatRp(val: number): string {
  return val.toLocaleString('id-ID');
}

function formatCompactJuta(val: number): string {
  if (val >= 1_000_000_000) {
    return `Rp ${(val / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (val >= 1_000_000) {
    return `Rp ${(val / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  }
  return `Rp ${val.toLocaleString('id-ID')}`;
}

const MONTH_COLUMNS: {
  key: keyof Pick<
    QeServiceAreaMonthlyRow,
    'jan' | 'feb' | 'mar' | 'apr' | 'mei' | 'jun' | 'jul' | 'agu' | 'sep' | 'okt' | 'nov' | 'des'
  >;
  label: string;
  shortLabel: string;
}[] = [
  { key: 'jan', label: '01.Januari', shortLabel: 'Jan' },
  { key: 'feb', label: '02.Februari', shortLabel: 'Feb' },
  { key: 'mar', label: '03.Maret', shortLabel: 'Mar' },
  { key: 'apr', label: '04.April', shortLabel: 'Apr' },
  { key: 'mei', label: '05.Mei', shortLabel: 'Mei' },
  { key: 'jun', label: '06.Juni', shortLabel: 'Jun' },
  { key: 'jul', label: '07.Juli', shortLabel: 'Jul' },
  { key: 'agu', label: '08.Agustus', shortLabel: 'Agu' },
  { key: 'sep', label: '09.September', shortLabel: 'Sep' },
  { key: 'okt', label: '10.Oktober', shortLabel: 'Okt' },
  { key: 'nov', label: '11.November', shortLabel: 'Nov' },
  { key: 'des', label: '12.Desember', shortLabel: 'Des' },
];

const DETAIL_MONTH_COLUMNS: {
  key: keyof Pick<
    QeProgramDetailRow,
    'jan' | 'feb' | 'mar' | 'apr' | 'mei' | 'jun' | 'jul' | 'agu' | 'sep' | 'okt' | 'nov'
  >;
  label: string;
}[] = [
  { key: 'jan', label: 'Jan' },
  { key: 'feb', label: 'Feb' },
  { key: 'mar', label: 'Mar' },
  { key: 'apr', label: 'Apr' },
  { key: 'mei', label: 'Mei' },
  { key: 'jun', label: 'Jun' },
  { key: 'jul', label: 'Jul' },
  { key: 'agu', label: 'Agu' },
  { key: 'sep', label: 'Sep' },
  { key: 'okt', label: 'Okt' },
  { key: 'nov', label: 'Nov' },
];

function getRankBadgeClass(rank: number | null, isSmall: boolean = false): string {
  if (rank === 1) {
    return 'bg-amber-400 text-amber-950 border border-amber-500 font-black shadow-2xs';
  }
  if (rank === 2) {
    return 'bg-slate-200 text-slate-900 border border-slate-300 font-bold';
  }
  if (rank === 3) {
    return 'bg-orange-100 text-orange-900 border border-orange-300 font-bold';
  }
  return isSmall
    ? 'bg-slate-100 text-slate-700 border border-slate-200 font-semibold'
    : 'bg-slate-100 text-slate-700 border border-slate-200 font-bold';
}

function getProgramDotColor(program: string): string {
  const p = program.toUpperCase();
  if (p.includes('RECOVERY')) return 'bg-red-500';
  if (p.includes('RELOK')) return 'bg-blue-500';
  if (p.includes('PREVENTIF')) return 'bg-emerald-500';
  if (p.includes('MAGU')) return 'bg-amber-500';
  return 'bg-slate-400';
}

export default function QePotretSection() {
  // Active menu switcher
  const [activeMenu, setActiveMenu] = useState<QeMenuSection>('all');

  // Shared & Table Filters (Dropdowns)
  const [selectedSaFilter, setSelectedSaFilter] = useState<string>('ALL');
  const [saSortMode, setSaSortMode] = useState<SaSortMode>('rank_asc');
  const [selectedProgramFilter, setSelectedProgramFilter] = useState<string>('ALL');
  const [detailViewMode, setDetailViewMode] = useState<DetailViewMode>('grouped');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Dataset & sync state
  const [dataset, setDataset] = useState<QeSheetDataset>(() => QE_SHEET_DATASET);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [syncTimestamp, setSyncTimestamp] = useState<string>('09:41:52');

  // Modals
  const [isImageModalOpen, setIsImageModalOpen] = useState<boolean>(false);
  const [activeImageTab, setActiveImageTab] = useState<'performansi' | 'detailProgram'>('performansi');
  const [useRemoteImage, setUseRemoteImage] = useState<boolean>(false);
  const [imageSrcError, setImageSrcError] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

  // Clickable KPI Reason modal integration
  const {
    activeCell,
    activeRecord,
    getReasonRecord,
    openReasonModal,
    closeReasonModal,
    handleSaveReason,
  } = useKpiReasons('2026');

  const handleRefresh = async () => {
    setIsLoading(true);
    const res = await fetchQeSheetData();
    setDataset(res.data);
    setSyncTimestamp(res.timestamp);
    setIsLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    fetchQeSheetData().then((res) => {
      if (mounted) {
        setDataset(res.data);
        setSyncTimestamp(res.timestamp);
        setIsLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const serviceAreaOptions = useMemo(
    () => dataset.serviceAreaRows.map((r) => r.serviceArea),
    [dataset.serviceAreaRows]
  );

  const programOptions = useMemo(() => ['RECOVERY', 'RELOK UTILITAS', 'PREVENTIF', 'MAGU'], []);

  // Scoped summary row for KPI strip (TOTAL or selected Service Area)
  const activeSaRow = useMemo(() => {
    if (selectedSaFilter === 'ALL') return dataset.serviceAreaTotalRow;
    return (
      dataset.serviceAreaRows.find((r) => r.serviceArea === selectedSaFilter) ||
      dataset.serviceAreaTotalRow
    );
  }, [dataset, selectedSaFilter]);

  // Menu 1 rows: PERFORMANSI BISNIS QE BRANCH MADIUN (B2:N23)
  const filteredServiceAreaRows = useMemo(() => {
    const base =
      selectedSaFilter === 'ALL'
        ? [...dataset.serviceAreaRows]
        : dataset.serviceAreaRows.filter((r) => r.serviceArea === selectedSaFilter);

    if (saSortMode === 'rank_asc') {
      return base.sort((a, b) => a.rank - b.rank);
    }
    if (saSortMode === 'rank_desc') {
      return base.sort((a, b) => b.rank - a.rank);
    }
    return base;
  }, [dataset.serviceAreaRows, selectedSaFilter, saSortMode]);

  // Menu 2 rows: DETAIL POTENSI REVENUE PER-PROGRAM BRANCH MADIUN (B25:O54)
  const filteredProgramDetailRows = useMemo(() => {
    let rows = dataset.programDetailRows.filter((r) => {
      if (selectedSaFilter !== 'ALL' && r.serviceArea !== selectedSaFilter) return false;

      if (detailViewMode === 'programs_only' || detailViewMode === 'rank_asc') {
        if (r.rowType !== 'program') return false;
      }

      if (selectedProgramFilter !== 'ALL') {
        if (r.rowType === 'sa_total') return false;
        if (r.program !== selectedProgramFilter) return false;
      }

      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        if (
          !r.serviceArea.toLowerCase().includes(q) &&
          !r.program.toLowerCase().includes(q)
        ) {
          return false;
        }
      }

      return true;
    });

    if (detailViewMode === 'rank_asc') {
      rows = [...rows].sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
    }

    return rows;
  }, [
    dataset.programDetailRows,
    selectedSaFilter,
    selectedProgramFilter,
    detailViewMode,
    searchQuery,
  ]);

  // Chart 1 data: Ranking Revenue Service Area (Rank #1 to #7)
  const saRankChartData = useMemo(() => {
    return [...dataset.serviceAreaRows]
      .sort((a, b) => a.rank - b.rank)
      .map((r) => ({
        name: `#${r.rank} ${r.serviceArea}`,
        serviceArea: r.serviceArea,
        rank: r.rank,
        jumlah: r.jumlah,
        sharePct: r.sharePct,
      }));
  }, [dataset.serviceAreaRows]);

  // Chart 2 data: Monthly Revenue Trend (Jan - Des) for active scope (ALL or selected SA)
  const monthlyTrendChartData = useMemo(() => {
    return MONTH_COLUMNS.map((m) => ({
      month: m.shortLabel,
      fullMonth: m.label,
      revenue: activeSaRow[m.key],
    }));
  }, [activeSaRow]);

  // Top 3 Service Areas by Revenue
  const top3Sa = useMemo(
    () => [...dataset.serviceAreaRows].sort((a, b) => a.rank - b.rank).slice(0, 3),
    [dataset.serviceAreaRows]
  );

  // Scoped Program totals when SA filter is active
  const scopedProgramBreakdown = useMemo(() => {
    const programs = dataset.programDetailRows.filter(
      (r) =>
        r.rowType === 'program' &&
        (selectedSaFilter === 'ALL' || r.serviceArea === selectedSaFilter)
    );
    const totalVal = programs.reduce((s, r) => s + r.grandTotal, 0) || 1;
    const byProg = new Map<string, number>();
    programs.forEach((p) => {
      byProg.set(p.program, (byProg.get(p.program) || 0) + p.grandTotal);
    });
    return ['RECOVERY', 'RELOK UTILITAS', 'PREVENTIF', 'MAGU'].map((prog) => {
      const val =
        selectedSaFilter === 'ALL'
          ? dataset.programSummary.find((s) => s.program === prog)?.nilai || 0
          : byProg.get(prog) || 0;
      const lop =
        selectedSaFilter === 'ALL'
          ? dataset.programSummary.find((s) => s.program === prog)?.lop || 0
          : null;
      return {
        program: prog,
        nilai: val,
        lop,
        sharePct: Number(((val / totalVal) * 100).toFixed(1)),
      };
    });
  }, [dataset, selectedSaFilter]);

  // Export CSV
  const handleExportCsv = () => {
    if (activeMenu === 'detail_program') {
      const headers = [
        'RANK',
        'SERVICE AREA',
        'PROGRAM / TEMATIK',
        ...DETAIL_MONTH_COLUMNS.map((m) => m.label),
        'GRAND TOTAL',
        'SHARE %',
      ];
      const rows = [...filteredProgramDetailRows, dataset.programGrandTotalRow].map((r) => [
        r.rank ?? '-',
        `"${r.serviceArea}"`,
        `"${r.program}"`,
        ...DETAIL_MONTH_COLUMNS.map((m) => r[m.key] ?? ''),
        r.grandTotal,
        `${r.sharePct.toFixed(2)}%`,
      ]);
      const csv = [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
      const link = document.createElement('a');
      link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
      link.download = `QE_DETAIL_POTENSI_REVENUE_B25_O54_${selectedSaFilter}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const headers = [
      'RANK',
      'SERVICE AREA',
      ...MONTH_COLUMNS.map((m) => m.label),
      'JUMLAH',
      'SHARE %',
    ];
    const rows = [...filteredServiceAreaRows, dataset.serviceAreaTotalRow].map((r) => [
      r.rank || '-',
      `"${r.serviceArea}"`,
      ...MONTH_COLUMNS.map((m) => r[m.key]),
      r.jumlah,
      `${r.sharePct.toFixed(2)}%`,
    ]);
    const csv = [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    link.download = `QE_PERFORMANSI_BISNIS_B2_N23_${selectedSaFilter}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper for clickable numeric cells (REASON KPI sheet)
  const renderClickableMoneyCell = (
    keyId: string,
    sourcePage: string,
    serviceArea: string,
    sektor: string,
    indicatorName: string,
    indicatorCode: string,
    value: number | null,
    isSummary: boolean = false,
    isTotalCol: boolean = false
  ) => {
    const displayVal = value === null ? '' : formatRp(value);
    const ctx: KpiCellContext = {
      sourcePage,
      tahun: '2026',
      bulan: indicatorName,
      serviceArea,
      sektor,
      indicatorName,
      indicatorCode,
      valueDisplay: value === null ? '-' : `Rp ${displayVal}`,
      targetDisplay: '-',
      status: 'INFO',
    };
    const hasReason = Boolean(getReasonRecord(ctx)?.reason?.trim());

    return (
      <td
        key={keyId}
        onClick={() => openReasonModal(ctx)}
        title={`Klik untuk lihat / tambah reason (${serviceArea} - ${sektor} - ${indicatorName})`}
        className={`px-2.5 py-2 text-right font-mono tabular-nums text-[11px] border-r border-slate-200 whitespace-nowrap cursor-pointer hover:ring-1 hover:ring-inset hover:ring-slate-400 transition-colors relative ${
          isSummary
            ? 'font-bold text-white hover:bg-slate-700'
            : isTotalCol
            ? 'font-bold text-slate-900 bg-slate-100/80 hover:bg-slate-200/70'
            : value === 0 || value === null
            ? 'text-slate-400 hover:bg-slate-100'
            : 'text-slate-800 hover:bg-slate-100'
        }`}
      >
        {displayVal}
        {hasReason && (
          <span
            className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-indigo-500"
            title="Sudah ada reason tersimpan"
          />
        )}
      </td>
    );
  };

  const hasActiveFilter =
    selectedSaFilter !== 'ALL' ||
    selectedProgramFilter !== 'ALL' ||
    searchQuery.trim() !== '';

  return (
    <div className="space-y-6" id="qe-potret-bisnis-dashboard">
      {/* ===================================================================
          1. EXECUTIVE HEADER, MENU SWITCHER & SERVICE AREA DROPDOWN
         =================================================================== */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-red-600">Performansi QE</span>
              <span aria-hidden="true">·</span>
              <span>Sheet: {QE_SPREADSHEET_CONFIG.sheetName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                Range: {QE_SPREADSHEET_CONFIG.ranges.performansi} &amp;{' '}
                {QE_SPREADSHEET_CONFIG.ranges.detailProgram}
              </span>
              <span aria-hidden="true">·</span>
              <span>Snapshot: {dataset.snapshotTimestamp}</span>
              <span aria-hidden="true">·</span>
              <span>Sync: {syncTimestamp}</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              POTRET BISNIS QE 2026 — BRANCH MADIUN
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              Spreadsheet ID: {QE_SPREADSHEET_CONFIG.spreadsheetId} · GID:{' '}
              {QE_SPREADSHEET_CONFIG.gid}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dropdown Filter Service Area */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50/80 hover:bg-red-100/70 border border-red-200 rounded-xl transition-colors focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-400 shadow-2xs">
              <Building2 className="w-4 h-4 text-red-600 shrink-0" />
              <label
                htmlFor="qe-sa-filter-select"
                className="text-xs font-bold text-red-700 whitespace-nowrap"
              >
                Service Area:
              </label>
              <select
                id="qe-sa-filter-select"
                value={selectedSaFilter}
                onChange={(e) => setSelectedSaFilter(e.target.value)}
                aria-label="Filter Service Area QE"
                className="bg-transparent text-xs font-extrabold text-slate-900 pr-1 py-0.5 focus:outline-none cursor-pointer"
              >
                <option value="ALL">Semua Service Area (7 SA)</option>
                {serviceAreaOptions.map((sa) => (
                  <option key={sa} value={sa}>
                    SA {sa}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveImageTab(
                  activeMenu === 'detail_program' ? 'detailProgram' : 'performansi'
                );
                setUseRemoteImage(false);
                setImageSrcError(false);
                setIsImageModalOpen(true);
              }}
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
              title="Ekspor Tabel Aktif ke CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Export CSV</span>
            </button>

            <a
              href={QE_SPREADSHEET_CONFIG.editUrl}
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

        {/* MENU SWITCHER (2 REQUIRED MENUS + COMBINED VIEW) */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveMenu('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeMenu === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Menu (2 Tabel)
            </button>
            <button
              type="button"
              onClick={() => setActiveMenu('performansi')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeMenu === 'performansi'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              PERFORMANSI BISNIS QE BRANCH MADIUN (B2:N23)
            </button>
            <button
              type="button"
              onClick={() => setActiveMenu('detail_program')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeMenu === 'detail_program'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              DETAIL POTENSI REVENUE PER-PROGRAM (B25:O54)
            </button>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setSelectedSaFilter('ALL');
                setSelectedProgramFilter('ALL');
                setSearchQuery('');
              }}
              className="text-xs font-bold text-red-600 hover:text-red-700 underline cursor-pointer self-start sm:self-center"
            >
              Reset Semua Filter
            </button>
          )}
        </div>

        {/* 4-CARD EXECUTIVE SUMMARY STRIP (FROM B2:N23 POTRET BISNIS QE 2026) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
          {/* Card 1: Total Nilai & Total LOP */}
          <div className="p-4 bg-slate-900 text-white rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                Total Nilai Revenue ({selectedSaFilter === 'ALL' ? 'BRANCH' : `SA ${selectedSaFilter}`})
              </span>
              <Award className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-2 text-xl font-black font-mono tabular-nums text-amber-300">
              Rp {formatRp(activeSaRow.jumlah)}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-300 font-mono tabular-nums">
              <span>
                {selectedSaFilter === 'ALL'
                  ? `Total LOP: ${dataset.totalLop}`
                  : `Rank SA: #${activeSaRow.rank} dari 7 SA`}
              </span>
              <span>Share: {activeSaRow.sharePct.toFixed(2)}%</span>
            </div>
          </div>

          {/* Card 2: Detail LOP Breakdown (624 LOP) */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Detail LOP Branch Madiun</span>
              <Layers className="w-4 h-4 text-sky-700" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {formatRp(dataset.totalLop)}
              </span>
              <span className="text-xs text-slate-500">Total LOP</span>
            </div>
            <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] font-mono tabular-nums text-slate-700">
              <span>Recovery: <strong>450</strong></span>
              <span>Relok: <strong>103</strong></span>
              <span>Preventif: <strong>70</strong></span>
              <span>MAGU: <strong>1</strong></span>
            </div>
          </div>

          {/* Card 3: Nilai Revenue per Program */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Komposisi Nilai ({selectedSaFilter === 'ALL' ? 'Branch' : `SA ${selectedSaFilter}`})
              </span>
              <BarChart3 className="w-4 h-4 text-emerald-700" />
            </div>
            <div className="mt-2 space-y-1 text-[11px] font-mono tabular-nums">
              {scopedProgramBreakdown.map((item) => (
                <div key={item.program} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-600 truncate">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${getProgramDotColor(item.program)}`} />
                    <span>{item.program}</span>
                  </span>
                  <span className="font-bold text-slate-900">{formatCompactJuta(item.nilai)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 4: Top 3 Rank Revenue Service Area */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Top 3 Rank Revenue SA</span>
              <Trophy className="w-4 h-4 text-amber-500" />
            </div>
            <div className="mt-2 space-y-1.5 text-xs font-mono tabular-nums">
              {top3Sa.map((sa) => (
                <div key={sa.serviceArea} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center justify-center w-5 h-5 rounded-md text-[10px] ${getRankBadgeClass(
                        sa.rank,
                        true
                      )}`}
                    >
                      #{sa.rank}
                    </span>
                    <span className="font-sans font-bold text-slate-800">{sa.serviceArea}</span>
                  </span>
                  <span className="font-bold text-slate-900">{formatCompactJuta(sa.jumlah)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
          2. VISUAL CHARTS STRIP (RANKING SERVICE AREA & TREN BULANAN)
         =================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Chart (6 cols): Rank Revenue Service Area */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Peringkat Revenue QE per Service Area (Rank #1 – #7)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Urutan kontribusi total revenue QE 2026 dari tertinggi hingga terendah.
              </p>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={saRankChartData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 20, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}Jt`}
                  tick={{ fontSize: 10.5, fill: '#64748b' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={108}
                  tick={{ fontSize: 11, fontWeight: 700, fill: '#1e293b' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val: any, _name: any, item: any) => [
                    `Rp ${formatRp(Number(val))} (${item?.payload?.sharePct}%)`,
                    'Total Revenue',
                  ]}
                />
                <Bar dataKey="jumlah" name="Total Revenue" radius={[0, 6, 6, 0]} barSize={22}>
                  {saRankChartData.map((entry) => (
                    <Cell
                      key={entry.serviceArea}
                      fill={
                        selectedSaFilter !== 'ALL' && entry.serviceArea === selectedSaFilter
                          ? '#dc2626'
                          : entry.rank === 1
                          ? '#d97706'
                          : entry.rank <= 3
                          ? '#0f172a'
                          : '#475569'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Chart (6 cols): Tren Revenue Bulanan (Jan - Des) */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-red-600" />
                <span>
                  Tren Revenue Bulanan 2026 —{' '}
                  {selectedSaFilter === 'ALL' ? 'BRANCH MADIUN' : `SA ${selectedSaFilter}`}
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribusi realisasi revenue QE bulan Januari s.d. Desember 2026 (Range B2:N23).
              </p>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={monthlyTrendChartData}
                margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fontWeight: 600, fill: '#334155' }}
                />
                <YAxis
                  tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}Jt`}
                  tick={{ fontSize: 10.5, fill: '#64748b' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                  formatter={(val: any) => [`Rp ${formatRp(Number(val))}`, 'Revenue']}
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue Bulanan"
                  fill="#0f172a"
                  radius={[5, 5, 0, 0]}
                  barSize={24}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Garis Tren"
                  stroke="#dc2626"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#dc2626' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ===================================================================
          3. MENU 1: PERFORMANSI BISNIS QE BRANCH MADIUN (RANGE B2:N23)
         =================================================================== */}
      {(activeMenu === 'all' || activeMenu === 'performansi') && (
        <div
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs"
          id="menu-performansi-bisnis-qe"
        >
          {/* Table Header Banner */}
          <div className="px-5 py-3.5 bg-slate-900 text-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <FileSpreadsheet className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-sm font-bold tracking-wide text-white">
                PERFORMANSI BISNIS QE BRANCH MADIUN — REVENUE BY SERVICE AREA (RANGE B2:N23)
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block" />
                <span>Klik angka untuk Reason KPI</span>
              </span>
            </div>
          </div>

          {/* Filter & Rank Sort Toolbar */}
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <span>Urutan Rank Revenue:</span>
              </div>
              <select
                value={saSortMode}
                onChange={(e) => setSaSortMode(e.target.value as SaSortMode)}
                aria-label="Urutan Rank Revenue Service Area"
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="rank_asc">Rank Tertinggi (#1 → #7)</option>
                <option value="rank_desc">Rank Terendah (#7 → #1)</option>
                <option value="sheet_order">Urutan Asli Sheet (MADIUN → TRENGGALEK)</option>
              </select>

              <select
                value={selectedSaFilter}
                onChange={(e) => setSelectedSaFilter(e.target.value)}
                aria-label="Filter Service Area Tabel 1"
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="ALL">Semua Service Area (7 SA)</option>
                {serviceAreaOptions.map((sa) => (
                  <option key={sa} value={sa}>
                    SA {sa}
                  </option>
                ))}
              </select>
            </div>

            <span className="text-xs font-mono text-slate-500">
              {filteredServiceAreaRows.length} Service Area · Total Rp{' '}
              {formatRp(activeSaRow.jumlah)}
            </span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="bg-slate-800 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                <tr>
                  <th className="sticky left-0 z-20 bg-slate-800 px-3 py-2.5 border-r border-b border-slate-700 text-center min-w-[76px]">
                    RANK REV
                  </th>
                  <th className="sticky left-[76px] z-20 bg-slate-800 px-3 py-2.5 border-r border-b border-slate-700 text-left min-w-[125px]">
                    SERVICE AREA
                  </th>
                  {MONTH_COLUMNS.map((m) => (
                    <th
                      key={m.key}
                      className="px-2.5 py-2.5 border-r border-b border-slate-700 text-right min-w-[96px]"
                    >
                      {m.label}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 border-r border-b border-slate-700 text-right min-w-[116px] bg-slate-900">
                    JUMLAH
                  </th>
                  <th className="px-2.5 py-2.5 border-b border-slate-700 text-right min-w-[74px] bg-slate-900">
                    SHARE %
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {filteredServiceAreaRows.map((row) => (
                  <tr key={row.id} className="bg-white hover:bg-slate-50/90 transition-colors">
                    <td className="sticky left-0 z-10 bg-white px-3 py-2 text-center border-r border-slate-200 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[11px] font-mono ${getRankBadgeClass(
                          row.rank
                        )}`}
                      >
                        #{row.rank}
                      </span>
                    </td>
                    <td className="sticky left-[76px] z-10 bg-white px-3 py-2 text-xs font-bold text-slate-900 border-r border-slate-200 whitespace-nowrap">
                      {row.serviceArea}
                    </td>

                    {MONTH_COLUMNS.map((m) =>
                      renderClickableMoneyCell(
                        `${row.id}-${m.key}`,
                        'QE - PERFORMANSI BISNIS (B2:N23)',
                        row.serviceArea,
                        row.serviceArea,
                        m.label,
                        `qe_b2_n23_${m.key}`,
                        row[m.key],
                        false,
                        false
                      )
                    )}

                    {renderClickableMoneyCell(
                      `${row.id}-jumlah`,
                      'QE - PERFORMANSI BISNIS (B2:N23)',
                      row.serviceArea,
                      row.serviceArea,
                      'JUMLAH REVENUE',
                      'qe_b2_n23_jumlah',
                      row.jumlah,
                      false,
                      true
                    )}

                    <td className="px-2.5 py-2 text-right font-mono tabular-nums text-[11px] font-semibold text-slate-700 bg-slate-50/70 whitespace-nowrap">
                      {row.sharePct.toFixed(2).replace('.', ',')}%
                    </td>
                  </tr>
                ))}

                {/* TOTAL ROW */}
                <tr className="bg-slate-900 text-white font-bold">
                  <td className="sticky left-0 z-10 bg-slate-900 px-3 py-2.5 text-center border-r border-slate-700 text-[10px] font-mono text-amber-300">
                    TOTAL
                  </td>
                  <td className="sticky left-[76px] z-10 bg-slate-900 px-3 py-2.5 text-xs font-extrabold border-r border-slate-700 text-amber-300 whitespace-nowrap">
                    BRANCH MADIUN
                  </td>

                  {MONTH_COLUMNS.map((m) =>
                    renderClickableMoneyCell(
                      `total-${m.key}`,
                      'QE - PERFORMANSI BISNIS (B2:N23)',
                      'BRANCH',
                      'TOTAL BRANCH MADIUN',
                      m.label,
                      `qe_b2_n23_total_${m.key}`,
                      dataset.serviceAreaTotalRow[m.key],
                      true,
                      false
                    )
                  )}

                  {renderClickableMoneyCell(
                    'total-jumlah',
                    'QE - PERFORMANSI BISNIS (B2:N23)',
                    'BRANCH',
                    'TOTAL BRANCH MADIUN',
                    'TOTAL JUMLAH REVENUE',
                    'qe_b2_n23_total_jumlah',
                    dataset.serviceAreaTotalRow.jumlah,
                    true,
                    true
                  )}

                  <td className="px-2.5 py-2.5 text-right font-mono tabular-nums text-[11px] font-extrabold text-amber-300 whitespace-nowrap">
                    100,00%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================
          4. MENU 2: DETAIL POTENSI REVENUE PER-PROGRAM BRANCH MADIUN (B25:O54)
         =================================================================== */}
      {(activeMenu === 'all' || activeMenu === 'detail_program') && (
        <div
          className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs"
          id="menu-detail-potensi-revenue-qe"
        >
          {/* Table Header Banner */}
          <div className="px-5 py-3.5 bg-slate-800 text-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <FileSpreadsheet className="w-4 h-4 text-sky-300 shrink-0" />
              <h3 className="text-sm font-bold tracking-wide text-white">
                DETAIL POTENSI REVENUE PER-PROGRAM BRANCH MADIUN — PERIODE REKON (RANGE B25:O54)
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 font-mono">
              <span>Rank #1–#19 per Program &amp; Rank SA #1–#7</span>
            </div>
          </div>

          {/* Dropdown Filter Toolbar */}
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Dropdown Filter Service Area */}
              <select
                value={selectedSaFilter}
                onChange={(e) => setSelectedSaFilter(e.target.value)}
                aria-label="Filter Service Area Detail Program"
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="ALL">Semua Service Area (7 SA)</option>
                {serviceAreaOptions.map((sa) => (
                  <option key={sa} value={sa}>
                    SA {sa}
                  </option>
                ))}
              </select>

              {/* Dropdown Filter Program / Tematik */}
              <select
                value={selectedProgramFilter}
                onChange={(e) => setSelectedProgramFilter(e.target.value)}
                aria-label="Filter Program Tematik"
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="ALL">Semua Program / Tematik</option>
                {programOptions.map((prog) => (
                  <option key={prog} value={prog}>
                    {prog}
                  </option>
                ))}
              </select>

              {/* Dropdown View / Rank Sort */}
              <select
                value={detailViewMode}
                onChange={(e) => setDetailViewMode(e.target.value as DetailViewMode)}
                aria-label="Mode Tampilan dan Ranking Program"
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="grouped">Grouping per Service Area (Sesuai Sheet)</option>
                <option value="rank_asc">Urutkan Rank Revenue Program (#1 → #19)</option>
                <option value="programs_only">Hanya Baris Program (Tanpa Subtotal SA)</option>
              </select>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari Service Area / Program..."
                  className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none"
                />
              </div>
              <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
                {filteredProgramDetailRows.length} baris
              </span>
            </div>
          </div>

          {/* Detail Pivot Table */}
          <div className="overflow-x-auto max-h-[680px]">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-20 shadow-xs bg-slate-700 text-white text-[11px] font-bold uppercase tracking-wider">
                <tr>
                  <th className="sticky left-0 z-30 bg-slate-700 px-3 py-2.5 border-r border-b border-slate-600 text-center min-w-[82px]">
                    RANK REV
                  </th>
                  <th className="sticky left-[82px] z-30 bg-slate-700 px-3 py-2.5 border-r border-b border-slate-600 text-left min-w-[116px]">
                    SERVICE AREA
                  </th>
                  <th className="sticky left-[198px] z-30 bg-slate-700 px-3 py-2.5 border-r border-b border-slate-600 text-left min-w-[148px]">
                    PROGRAM / TEMATIK
                  </th>
                  {DETAIL_MONTH_COLUMNS.map((m) => (
                    <th
                      key={m.key}
                      className="px-2.5 py-2.5 border-r border-b border-slate-600 text-right min-w-[92px]"
                    >
                      {m.label}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 border-r border-b border-slate-600 text-right min-w-[114px] bg-slate-800">
                    Grand Total
                  </th>
                  <th className="px-2.5 py-2.5 border-b border-slate-600 text-right min-w-[74px] bg-slate-800">
                    Share %
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {filteredProgramDetailRows.length === 0 ? (
                  <tr>
                    <td colSpan={16} className="py-10 px-4 text-center text-xs text-slate-500">
                      Tidak ada baris program QE yang sesuai dengan filter saat ini.
                    </td>
                  </tr>
                ) : (
                  <>
                    {filteredProgramDetailRows.map((row) => {
                      const isSaTotal = row.rowType === 'sa_total';
                      const rowBg = isSaTotal
                        ? 'bg-slate-200/80 font-bold text-slate-900'
                        : 'bg-white hover:bg-slate-50/90 text-slate-800';
                      const stickyBg = isSaTotal ? 'bg-slate-200 text-slate-900' : 'bg-white text-slate-900';

                      return (
                        <tr key={row.id} className={`${rowBg} transition-colors`}>
                          {/* Col 1: RANK REVENUE */}
                          <td
                            className={`sticky left-0 z-10 px-3 py-2 text-center border-r border-slate-200 whitespace-nowrap ${stickyBg}`}
                          >
                            {isSaTotal ? (
                              <span
                                className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[10px] font-mono ${getRankBadgeClass(
                                  row.rank,
                                  true
                                )}`}
                                title={`Peringkat Revenue Service Area ${row.serviceArea}`}
                              >
                                SA #{row.rank}
                              </span>
                            ) : (
                              <span
                                className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[10px] font-mono ${getRankBadgeClass(
                                  row.rank,
                                  true
                                )}`}
                                title={`Peringkat Revenue Program #${row.rank} dari 19`}
                              >
                                #{row.rank}
                              </span>
                            )}
                          </td>

                          {/* Col 2: SERVICE AREA */}
                          <td
                            className={`sticky left-[82px] z-10 px-3 py-2 text-[11px] border-r border-slate-200 whitespace-nowrap ${stickyBg} ${
                              isSaTotal ? 'font-bold' : 'font-semibold text-slate-700'
                            }`}
                          >
                            {isSaTotal ? '' : row.serviceArea}
                          </td>

                          {/* Col 3: PROGRAM / TEMATIK */}
                          <td
                            className={`sticky left-[198px] z-10 px-3 py-2 text-[11px] border-r border-slate-200 whitespace-nowrap ${stickyBg} ${
                              isSaTotal ? 'font-extrabold text-slate-950' : 'font-semibold'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {!isSaTotal && (
                                <span
                                  className={`w-2 h-2 rounded-full shrink-0 ${getProgramDotColor(
                                    row.program
                                  )}`}
                                />
                              )}
                              <span>{row.program}</span>
                            </div>
                          </td>

                          {/* Monthly columns Jan..Nov */}
                          {DETAIL_MONTH_COLUMNS.map((m) =>
                            renderClickableMoneyCell(
                              `${row.id}-${m.key}`,
                              'QE - DETAIL POTENSI REVENUE (B25:O54)',
                              row.serviceArea,
                              row.program,
                              m.label,
                              `qe_b25_o54_${m.key}`,
                              row[m.key],
                              false,
                              false
                            )
                          )}

                          {/* Grand Total */}
                          {renderClickableMoneyCell(
                            `${row.id}-grandTotal`,
                            'QE - DETAIL POTENSI REVENUE (B25:O54)',
                            row.serviceArea,
                            row.program,
                            'Grand Total',
                            'qe_b25_o54_grand_total',
                            row.grandTotal,
                            false,
                            true
                          )}

                          {/* Share % */}
                          <td
                            className={`px-2.5 py-2 text-right font-mono tabular-nums text-[11px] whitespace-nowrap ${
                              isSaTotal ? 'font-bold text-slate-900' : 'text-slate-600'
                            }`}
                          >
                            {row.sharePct.toFixed(2).replace('.', ',')}%
                          </td>
                        </tr>
                      );
                    })}

                    {/* GRAND TOTAL ROW */}
                    <tr className="bg-slate-900 text-white font-bold">
                      <td className="sticky left-0 z-10 bg-slate-900 px-3 py-2.5 text-center border-r border-slate-700 text-[10px] font-mono text-amber-300">
                        TOTAL
                      </td>
                      <td className="sticky left-[82px] z-10 bg-slate-900 px-3 py-2.5 text-xs font-extrabold border-r border-slate-700 text-amber-300 whitespace-nowrap">
                        BRANCH MADIUN
                      </td>
                      <td className="sticky left-[198px] z-10 bg-slate-900 px-3 py-2.5 text-xs font-extrabold border-r border-slate-700 text-amber-300 whitespace-nowrap">
                        Grand Total
                      </td>

                      {DETAIL_MONTH_COLUMNS.map((m) =>
                        renderClickableMoneyCell(
                          `grand-${m.key}`,
                          'QE - DETAIL POTENSI REVENUE (B25:O54)',
                          'BRANCH MADIUN',
                          'Grand Total',
                          m.label,
                          `qe_b25_o54_gt_${m.key}`,
                          dataset.programGrandTotalRow[m.key],
                          true,
                          false
                        )
                      )}

                      {renderClickableMoneyCell(
                        'grand-total-val',
                        'QE - DETAIL POTENSI REVENUE (B25:O54)',
                        'BRANCH MADIUN',
                        'Grand Total',
                        'Grand Total Revenue',
                        'qe_b25_o54_gt_total',
                        dataset.programGrandTotalRow.grandTotal,
                        true,
                        true
                      )}

                      <td className="px-2.5 py-2.5 text-right font-mono tabular-nums text-[11px] font-extrabold text-amber-300 whitespace-nowrap">
                        100,00%
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ===================================================================
          5. IMAGE SNAPSHOT MODAL (ORIGINAL GOOGLE SHEET TABLES)
         =================================================================== */}
      {isImageModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold">
                  Snapshot Asli Google Sheets — Sheet QE (
                  {activeImageTab === 'performansi' ? 'Range B2:N23' : 'Range B25:O54'})
                </h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  Sheet: {QE_SPREADSHEET_CONFIG.sheetName} · ID: {QE_SPREADSHEET_CONFIG.spreadsheetId}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 p-1 bg-slate-800 rounded-lg mr-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveImageTab('performansi');
                      setUseRemoteImage(false);
                      setImageSrcError(false);
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                      activeImageTab === 'performansi'
                        ? 'bg-red-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    B2:N23 (Performansi)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveImageTab('detailProgram');
                      setUseRemoteImage(false);
                      setImageSrcError(false);
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                      activeImageTab === 'detailProgram'
                        ? 'bg-red-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    B25:O54 (Per-Program)
                  </button>
                </div>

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
                  src={
                    useRemoteImage
                      ? QE_SPREADSHEET_CONFIG.remoteImages[activeImageTab]
                      : QE_SPREADSHEET_CONFIG.localImages[activeImageTab]
                  }
                  alt={`Snapshot Sheet QE ${activeImageTab}`}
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
          6. AI EVALUATION MODAL & CLICKABLE KPI REASON MODAL
         =================================================================== */}
      <AIEvaluationModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        tableName="POTRET BISNIS QE 2026 BRANCH MADIUN — Sheet QE (B2:N23 & B25:O54)"
        dashboardContext="Performansi Bisnis QE 2026 & Detail Potensi Revenue Per-Program Branch Madiun"
        filterContext={{
          MenuAktif: activeMenu,
          ServiceArea: selectedSaFilter,
          ProgramFilter: selectedProgramFilter,
        }}
        summaryMetrics={{
          TotalLOP: dataset.totalLop,
          TotalNilaiRevenue: `Rp ${formatRp(dataset.totalNilai)}`,
          TopServiceArea: `#1 ${top3Sa[0]?.serviceArea} (Rp ${formatRp(top3Sa[0]?.jumlah || 0)})`,
          RecoveryRevenue: `Rp ${formatRp(dataset.programSummary[0]?.nilai || 0)}`,
          RelokRevenue: `Rp ${formatRp(dataset.programSummary[1]?.nilai || 0)}`,
          PreventifRevenue: `Rp ${formatRp(dataset.programSummary[2]?.nilai || 0)}`,
        }}
        sampleRows={saRankChartData.map((r) => ({
          Rank: `#${r.rank}`,
          ServiceArea: r.serviceArea,
          TotalRevenue: `Rp ${formatRp(r.jumlah)}`,
          Share: `${r.sharePct}%`,
        }))}
        promptNote="Evaluasi performa revenue QE Branch Madiun per Service Area dan per program (Recovery, Relok Utilitas, Preventif, MAGU), analisis tren penurunan/kenaikan bulanan, dan berikan rekomendasi akselerasi revenue pada semester akhir."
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
