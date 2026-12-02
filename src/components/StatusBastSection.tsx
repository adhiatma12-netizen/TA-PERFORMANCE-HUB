import React, { useState, useEffect, useMemo } from 'react';
import {
  AlertTriangle,
  Award,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Filter,
  RefreshCw,
  RotateCcw,
  Search,
  TrendingUp,
  X,
  ZoomIn,
  ZoomOut,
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
} from 'recharts';
import { BastDetailRow, BastMonthKey, BastSheetDataset } from '../types/statusBast';
import { BAST_SPREADSHEET_CONFIG, STATUS_BAST_DATASET } from '../data/statusBastDatabase';
import { fetchBastSheetData } from '../lib/statusBastService';
import AIEvaluationModal, { AIEvaluationButton } from './AIEvaluationModal';
import KpiReasonModal from './KpiReasonModal';
import { useKpiReasons } from '../lib/useKpiReasons';
import { KpiCellContext } from '../lib/kpiReasonService';

type BastTableViewMode = 'sheet_detail' | 'sa_summary';

const MONTH_COLUMNS: { key: BastMonthKey; label: string }[] = [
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

function formatRp(val: number): string {
  return val.toLocaleString('id-ID');
}

function formatCompactRp(val: number): string {
  if (val >= 1_000_000_000) {
    return `Rp ${(val / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (val >= 1_000_000) {
    return `Rp ${(val / 1_000_000).toFixed(1).replace('.', ',')} Jt`;
  }
  return `Rp ${val.toLocaleString('id-ID')}`;
}

function getStatusBadgeClass(statusPo: string): string {
  const s = statusPo.toUpperCase();
  if (s === 'SUDAH BAST') {
    return 'bg-emerald-50 text-emerald-800 border border-emerald-200';
  }
  if (s === 'BELUM BAST') {
    return 'bg-amber-50 text-amber-800 border border-amber-200';
  }
  if (s === 'DROP') {
    return 'bg-red-50 text-red-700 border border-red-200';
  }
  return 'bg-slate-100 text-slate-800 border border-slate-200';
}

function getStatusDotClass(statusPo: string): string {
  const s = statusPo.toUpperCase();
  if (s === 'SUDAH BAST') return 'bg-emerald-500';
  if (s === 'BELUM BAST') return 'bg-amber-500';
  if (s === 'DROP') return 'bg-red-500';
  return 'bg-slate-500';
}

export default function StatusBastSection() {
  const [selectedSaFilter, setSelectedSaFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<BastTableViewMode>('sheet_detail');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [dataset, setDataset] = useState<BastSheetDataset>(() => STATUS_BAST_DATASET);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [syncTimestamp, setSyncTimestamp] = useState<string>('09:45:00');

  const [isImageModalOpen, setIsImageModalOpen] = useState<boolean>(false);
  const [useRemoteImage, setUseRemoteImage] = useState<boolean>(false);
  const [imageSrcError, setImageSrcError] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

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
    const res = await fetchBastSheetData();
    setDataset(res.data);
    setSyncTimestamp(res.timestamp);
    setIsLoading(false);
  };

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    fetchBastSheetData().then((res) => {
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
    () => dataset.saSummaries.map((s) => s.serviceArea),
    [dataset.saSummaries]
  );

  // Scoped metrics for KPI strip
  const scopedMetrics = useMemo(() => {
    if (selectedSaFilter === 'ALL') {
      const total = dataset.totalGrand || 1;
      return {
        label: 'BRANCH MADIUN (7 SA)',
        total: dataset.totalGrand,
        sudahBast: dataset.totalSudahBast,
        belumBast: dataset.totalBelumBast,
        drop: dataset.totalDrop,
        sudahBastPct: Number(((dataset.totalSudahBast / total) * 100).toFixed(2)),
        belumBastPct: Number(((dataset.totalBelumBast / total) * 100).toFixed(2)),
        sharePct: 100,
        rankBastPct: null as number | null,
      };
    }

    const sa = dataset.saSummaries.find((s) => s.serviceArea === selectedSaFilter);
    if (!sa) {
      return {
        label: selectedSaFilter,
        total: 0,
        sudahBast: 0,
        belumBast: 0,
        drop: 0,
        sudahBastPct: 0,
        belumBastPct: 0,
        sharePct: 0,
        rankBastPct: null as number | null,
      };
    }

    return {
      label: `SA ${sa.serviceArea}`,
      total: sa.total,
      sudahBast: sa.sudahBast,
      belumBast: sa.belumBast,
      drop: sa.drop,
      sudahBastPct: sa.sudahBastPct,
      belumBastPct: sa.belumBastPct,
      sharePct: sa.sharePct,
      rankBastPct: sa.rankBastPct,
    };
  }, [dataset, selectedSaFilter]);

  const topBastSa = useMemo(
    () => [...dataset.saSummaries].sort((a, b) => a.rankBastPct - b.rankBastPct)[0],
    [dataset.saSummaries]
  );

  // Filtered table rows (B3:L24)
  const filteredRows = useMemo(() => {
    return dataset.rows.filter((r) => {
      if (selectedSaFilter !== 'ALL' && r.serviceArea !== selectedSaFilter) return false;
      if (selectedStatusFilter !== 'ALL') {
        if (r.rowType !== 'status') return false;
        if (r.statusPo !== selectedStatusFilter) return false;
      }
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        if (
          !r.serviceArea.toLowerCase().includes(q) &&
          !r.statusPo.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [dataset.rows, selectedSaFilter, selectedStatusFilter, searchQuery]);

  // Scoped Grand Total / SA Total footer row
  const activeFooterRow: BastDetailRow = useMemo(() => {
    if (selectedSaFilter === 'ALL' && selectedStatusFilter === 'ALL') {
      return dataset.grandTotalRow;
    }

    const statusRows = filteredRows.filter((r) => r.rowType === 'status');
    const sumMonth = (key: BastMonthKey) => {
      const total = statusRows.reduce((s, r) => s + (r[key] ?? 0), 0);
      return total === 0 ? null : total;
    };
    const grandTotal = statusRows.reduce((s, r) => s + r.grandTotal, 0);

    return {
      id: 'bast-filtered-total',
      rowType: 'grand_total',
      serviceArea: selectedSaFilter === 'ALL' ? 'BRANCH MADIUN' : `SA ${selectedSaFilter}`,
      statusPo:
        selectedStatusFilter === 'ALL'
          ? 'Total Terfilter'
          : `Total (${selectedStatusFilter})`,
      jan: sumMonth('jan'),
      feb: sumMonth('feb'),
      mar: sumMonth('mar'),
      apr: sumMonth('apr'),
      mei: sumMonth('mei'),
      jun: sumMonth('jun'),
      jul: sumMonth('jul'),
      agu: sumMonth('agu'),
      sep: sumMonth('sep'),
      okt: sumMonth('okt'),
      nov: sumMonth('nov'),
      grandTotal,
      sharePct: Number(((grandTotal / (dataset.totalGrand || 1)) * 100).toFixed(2)),
    };
  }, [dataset, filteredRows, selectedSaFilter, selectedStatusFilter]);

  // Chart 1: Komposisi Status PO per Service Area
  const saChartData = useMemo(() => {
    return dataset.saSummaries.map((s) => ({
      serviceArea: s.serviceArea,
      sudahBast: s.sudahBast,
      belumBast: s.belumBast,
      drop: s.drop,
      sudahBastPct: s.sudahBastPct,
    }));
  }, [dataset.saSummaries]);

  // Chart 2: Distribusi Bulanan Status BAST (Jan - Nov) scoped by SA
  const monthlyChartData = useMemo(() => {
    const scopedRows = dataset.rows.filter(
      (r) =>
        r.rowType === 'status' &&
        (selectedSaFilter === 'ALL' || r.serviceArea === selectedSaFilter)
    );
    return MONTH_COLUMNS.map((m) => {
      const sudahBast = scopedRows
        .filter((r) => r.statusPo === 'SUDAH BAST')
        .reduce((sum, r) => sum + (r[m.key] ?? 0), 0);
      const belumBast = scopedRows
        .filter((r) => r.statusPo === 'BELUM BAST')
        .reduce((sum, r) => sum + (r[m.key] ?? 0), 0);
      const drop = scopedRows
        .filter((r) => r.statusPo === 'DROP')
        .reduce((sum, r) => sum + (r[m.key] ?? 0), 0);
      return {
        month: m.label,
        sudahBast,
        belumBast,
        drop,
      };
    });
  }, [dataset.rows, selectedSaFilter]);

  // Filtered SA Summary rows (sorted by % SUDAH BAST descending)
  const filteredSaSummaries = useMemo(() => {
    return [...dataset.saSummaries]
      .filter((s) => {
        if (selectedSaFilter !== 'ALL' && s.serviceArea !== selectedSaFilter) return false;
        if (searchQuery.trim() !== '') {
          return s.serviceArea.toLowerCase().includes(searchQuery.toLowerCase());
        }
        return true;
      })
      .sort((a, b) => a.rankBastPct - b.rankBastPct);
  }, [dataset.saSummaries, selectedSaFilter, searchQuery]);

  const handleExportCsv = () => {
    const headers = [
      'SERVICE AREA',
      'STATUS PO',
      ...MONTH_COLUMNS.map((m) => m.label),
      'GRAND TOTAL',
      'SHARE %',
    ];
    const rows = [...filteredRows, activeFooterRow].map((r) => [
      `"${r.serviceArea}"`,
      `"${r.statusPo}"`,
      ...MONTH_COLUMNS.map((m) => r[m.key] ?? ''),
      r.grandTotal,
      `${r.sharePct.toFixed(2)}%`,
    ]);
    const csv = [headers.join(';'), ...rows.map((e) => e.join(';'))].join('\n');
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    link.download = `STATUS_BAST_B3_L24_${selectedSaFilter}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderClickableMoneyCell = (
    keyId: string,
    serviceArea: string,
    statusPo: string,
    indicatorName: string,
    indicatorCode: string,
    value: number | null,
    isFooter: boolean = false,
    isSubtotal: boolean = false,
    isTotalCol: boolean = false
  ) => {
    const displayVal = value === null ? '' : formatRp(value);
    const ctx: KpiCellContext = {
      sourcePage: 'QE - STATUS BAST (B3:L24)',
      tahun: '2026',
      bulan: indicatorName,
      serviceArea,
      sektor: statusPo,
      indicatorName,
      indicatorCode,
      valueDisplay: value === null ? '-' : `Rp ${displayVal}`,
      targetDisplay: '-',
      status: statusPo.includes('BELUM')
        ? 'TIDAK TERCAPAI'
        : statusPo.includes('SUDAH')
        ? 'TERCAPAI'
        : 'INFO',
    };
    const hasReason = Boolean(getReasonRecord(ctx)?.reason?.trim());

    return (
      <td
        key={keyId}
        onClick={() => openReasonModal(ctx)}
        title={`Klik untuk lihat / tambah reason (${serviceArea} - ${statusPo} - ${indicatorName})`}
        className={`px-2.5 py-2 text-right font-mono tabular-nums text-[11px] border-r border-slate-200 whitespace-nowrap cursor-pointer hover:ring-1 hover:ring-inset hover:ring-slate-400 transition-colors relative ${
          isFooter
            ? 'font-bold text-white hover:bg-slate-700'
            : isSubtotal
            ? 'font-bold text-slate-950 bg-slate-200/70 hover:bg-slate-300/60'
            : isTotalCol
            ? 'font-bold text-slate-900 bg-slate-50 hover:bg-slate-100'
            : value === null
            ? 'text-slate-300 hover:bg-slate-100'
            : value === 0
            ? 'text-slate-500 hover:bg-slate-100'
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
    selectedStatusFilter !== 'ALL' ||
    searchQuery.trim() !== '';

  return (
    <div className="space-y-6" id="status-bast-dashboard">
      {/* ===================================================================
          1. EXECUTIVE HEADER & SERVICE AREA DROPDOWN FILTER
         =================================================================== */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-red-600">Performansi QE</span>
              <span aria-hidden="true">·</span>
              <span>Sheet: {BAST_SPREADSHEET_CONFIG.sheetName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Range: {BAST_SPREADSHEET_CONFIG.range}</span>
              <span aria-hidden="true">·</span>
              <span>Snapshot: {dataset.snapshotTimestamp}</span>
              <span aria-hidden="true">·</span>
              <span>Sync: {syncTimestamp}</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              STATUS BAST — POTENSI REVENUE QE BRANCH MADIUN
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              Spreadsheet ID: {BAST_SPREADSHEET_CONFIG.spreadsheetId} · GID:{' '}
              {BAST_SPREADSHEET_CONFIG.gid}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Prominent Service Area Filter Dropdown */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50/80 hover:bg-red-100/70 border border-red-200 rounded-xl transition-colors focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-400 shadow-2xs">
              <Building2 className="w-4 h-4 text-red-600 shrink-0" />
              <label
                htmlFor="bast-sa-filter-select"
                className="text-xs font-bold text-red-700 whitespace-nowrap"
              >
                Service Area:
              </label>
              <select
                id="bast-sa-filter-select"
                value={selectedSaFilter}
                onChange={(e) => setSelectedSaFilter(e.target.value)}
                aria-label="Filter Service Area Status BAST"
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
              title="Ekspor Tabel Status BAST ke CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Export CSV</span>
            </button>

            <a
              href={BAST_SPREADSHEET_CONFIG.editUrl}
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

        {/* 4-Card Executive Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5 pt-5 border-t border-slate-100">
          {/* Card 1: Total Potensi Revenue */}
          <div className="p-4 bg-slate-900 text-white rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Potensi Revenue ({scopedMetrics.label})</span>
              <Award className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-2 text-xl font-black font-mono tabular-nums text-amber-300">
              Rp {formatRp(scopedMetrics.total)}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-300 font-mono tabular-nums">
              <span>Periode: Jan – Nov</span>
              <span>Share: {scopedMetrics.sharePct.toFixed(2)}%</span>
            </div>
          </div>

          {/* Card 2: SUDAH BAST */}
          <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-200/80">
            <div className="flex items-center justify-between text-xs text-emerald-800 font-semibold">
              <span>SUDAH BAST</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-xl font-black font-mono tabular-nums text-emerald-900">
              Rp {formatRp(scopedMetrics.sudahBast)}
            </div>
            <div className="mt-2 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-emerald-800">
                <span>Progres BAST Selesai</span>
                <strong>{scopedMetrics.sudahBastPct.toFixed(2)}%</strong>
              </div>
              <div className="w-full bg-emerald-200/70 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, scopedMetrics.sudahBastPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Card 3: BELUM BAST */}
          <div className="p-4 bg-amber-50/70 rounded-xl border border-amber-200/80">
            <div className="flex items-center justify-between text-xs text-amber-900 font-semibold">
              <span>BELUM BAST (Outstanding)</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-2 text-xl font-black font-mono tabular-nums text-amber-950">
              Rp {formatRp(scopedMetrics.belumBast)}
            </div>
            <div className="mt-2 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono text-amber-900">
                <span>Porsi Belum BAST</span>
                <strong>{scopedMetrics.belumBastPct.toFixed(2)}%</strong>
              </div>
              <div className="w-full bg-amber-200/70 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, scopedMetrics.belumBastPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Card 4: DROP & Highlight Rank % BAST */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-600 font-semibold">
              <span>Status DROP &amp; Rasio BAST</span>
              <AlertTriangle className="w-4 h-4 text-red-500" />
            </div>
            <div className="mt-2 text-xl font-black font-mono tabular-nums text-slate-900">
              Rp {formatRp(scopedMetrics.drop)}
            </div>
            <div className="mt-1.5 text-[11px] text-slate-600 font-mono">
              {selectedSaFilter === 'ALL' ? (
                <span>
                  Tertinggi:{' '}
                  <strong className="text-emerald-700">
                    {topBastSa?.serviceArea} ({topBastSa?.sudahBastPct.toFixed(1)}%)
                  </strong>
                </span>
              ) : (
                <span>
                  Rank % BAST:{' '}
                  <strong className="text-slate-900">
                    #{scopedMetrics.rankBastPct} dari 7 SA
                  </strong>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
          2. VISUAL ANALYTICS CHARTS (STATUS PO BY SA & MONTHLY TREND)
         =================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Chart: Komposisi Status BAST per Service Area */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Komposisi Status PO per Service Area</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Perbandingan nilai SUDAH BAST, BELUM BAST, dan DROP di seluruh 7 Service Area.
            </p>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={saChartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="serviceArea"
                  tick={{ fontSize: 10.5, fontWeight: 700, fill: '#334155' }}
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
                  formatter={(val: any, name: any) => [
                    `Rp ${formatRp(Number(val))}`,
                    String(name),
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                <Bar
                  dataKey="sudahBast"
                  name="SUDAH BAST"
                  stackId="bast"
                  fill="#059669"
                  barSize={26}
                />
                <Bar
                  dataKey="belumBast"
                  name="BELUM BAST"
                  stackId="bast"
                  fill="#f59e0b"
                  barSize={26}
                />
                <Bar
                  dataKey="drop"
                  name="DROP"
                  stackId="bast"
                  fill="#dc2626"
                  radius={[4, 4, 0, 0]}
                  barSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Chart: Distribusi Bulanan Status BAST (Jan - Nov) */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-red-600" />
              <span>
                Distribusi Status BAST Bulanan (Jan – Nov) —{' '}
                {selectedSaFilter === 'ALL' ? 'BRANCH MADIUN' : `SA ${selectedSaFilter}`}
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pergerakan nilai SUDAH BAST vs BELUM BAST berdasarkan periode rekon (Range B3:L24).
            </p>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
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
                  formatter={(val: any, name: any) => [
                    `Rp ${formatRp(Number(val))}`,
                    String(name),
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                <Bar
                  dataKey="sudahBast"
                  name="SUDAH BAST"
                  stackId="m"
                  fill="#059669"
                  barSize={22}
                />
                <Bar
                  dataKey="belumBast"
                  name="BELUM BAST"
                  stackId="m"
                  fill="#f59e0b"
                  barSize={22}
                />
                <Bar
                  dataKey="drop"
                  name="DROP"
                  stackId="m"
                  fill="#dc2626"
                  radius={[4, 4, 0, 0]}
                  barSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ===================================================================
          3. MAIN TABLE: SHEET BAST (RANGE B3:L24)
         =================================================================== */}
      <div
        className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs"
        id="table-status-bast"
      >
        {/* Table Header Banner */}
        <div className="px-5 py-3.5 bg-slate-900 text-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <FileSpreadsheet className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-sm font-bold tracking-wide text-white">
              POTENSI REVENUE QE BRANCH MADIUN — STATUS PO &amp; BAST (SHEET BAST · RANGE B3:L24)
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block" />
              <span>Klik angka untuk Reason KPI</span>
            </span>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <span>Filter:</span>
            </div>

            {/* Filter Service Area Dropdown */}
            <select
              value={selectedSaFilter}
              onChange={(e) => setSelectedSaFilter(e.target.value)}
              aria-label="Filter Service Area Tabel BAST"
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Semua Service Area (7 SA)</option>
              {serviceAreaOptions.map((sa) => (
                <option key={sa} value={sa}>
                  SA {sa}
                </option>
              ))}
            </select>

            {/* Filter Status PO Dropdown */}
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              aria-label="Filter Status PO"
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Semua Status PO</option>
              <option value="SUDAH BAST">SUDAH BAST</option>
              <option value="BELUM BAST">BELUM BAST</option>
              <option value="DROP">DROP</option>
            </select>

            {/* View Mode Dropdown */}
            <select
              value={viewMode}
              onChange={(e) => setViewMode(e.target.value as BastTableViewMode)}
              aria-label="Mode Tampilan Tabel BAST"
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="sheet_detail">Detail Bulanan per SA (Sesuai B3:L24)</option>
              <option value="sa_summary">Rekap Progres % BAST per Service Area</option>
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedSaFilter('ALL');
                  setSelectedStatusFilter('ALL');
                  setSearchQuery('');
                }}
                className="text-xs font-bold text-red-600 hover:text-red-700 underline cursor-pointer ml-1"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Service Area / Status..."
                className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none"
              />
            </div>
            <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
              {viewMode === 'sheet_detail'
                ? `${filteredRows.length} baris · Rp ${formatCompactRp(activeFooterRow.grandTotal).replace('Rp ', '')}`
                : `${filteredSaSummaries.length} Service Area`}
            </span>
          </div>
        </div>

        {/* Table Content */}
        {viewMode === 'sheet_detail' ? (
          <div className="overflow-x-auto max-h-[680px]">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-20 shadow-xs bg-slate-800 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                <tr>
                  <th className="sticky left-0 z-30 bg-slate-800 px-3 py-2.5 border-r border-b border-slate-700 text-left min-w-[120px]">
                    SERVICE AREA
                  </th>
                  <th className="sticky left-[120px] z-30 bg-slate-800 px-3 py-2.5 border-r border-b border-slate-700 text-left min-w-[140px]">
                    STATUS PO
                  </th>
                  {MONTH_COLUMNS.map((m) => (
                    <th
                      key={m.key}
                      className="px-2.5 py-2.5 border-r border-b border-slate-700 text-right min-w-[92px]"
                    >
                      {m.label}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 border-r border-b border-slate-700 text-right min-w-[116px] bg-slate-900">
                    Grand Total
                  </th>
                  <th className="px-2.5 py-2.5 border-b border-slate-700 text-right min-w-[74px] bg-slate-900">
                    Share %
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={15} className="py-10 px-4 text-center text-xs text-slate-500">
                      Tidak ada data Status BAST yang sesuai dengan filter saat ini.
                    </td>
                  </tr>
                ) : (
                  <>
                    {filteredRows.map((row) => {
                      const isSaTotal = row.rowType === 'sa_total';
                      const rowBg = isSaTotal
                        ? 'bg-slate-200/80 font-bold text-slate-950'
                        : 'bg-white hover:bg-slate-50/90 text-slate-800';
                      const stickyBg = isSaTotal
                        ? 'bg-slate-200 text-slate-950'
                        : 'bg-white text-slate-900';

                      return (
                        <tr key={row.id} className={`${rowBg} transition-colors`}>
                          <td
                            className={`sticky left-0 z-10 px-3 py-2 text-[11px] border-r border-slate-200 whitespace-nowrap ${stickyBg} ${
                              isSaTotal ? 'font-extrabold' : 'font-bold text-slate-800'
                            }`}
                          >
                            {isSaTotal ? '' : row.serviceArea}
                          </td>

                          <td
                            className={`sticky left-[120px] z-10 px-3 py-2 text-[11px] border-r border-slate-200 whitespace-nowrap ${stickyBg}`}
                          >
                            {isSaTotal ? (
                              <span className="font-extrabold text-slate-950">{row.statusPo}</span>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${getStatusBadgeClass(
                                  row.statusPo
                                )}`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${getStatusDotClass(
                                    row.statusPo
                                  )}`}
                                />
                                <span>{row.statusPo}</span>
                              </span>
                            )}
                          </td>

                          {MONTH_COLUMNS.map((m) =>
                            renderClickableMoneyCell(
                              `${row.id}-${m.key}`,
                              row.serviceArea,
                              row.statusPo,
                              m.label,
                              `bast_b3_l24_${m.key}`,
                              row[m.key],
                              false,
                              isSaTotal,
                              false
                            )
                          )}

                          {renderClickableMoneyCell(
                            `${row.id}-grandTotal`,
                            row.serviceArea,
                            row.statusPo,
                            'Grand Total',
                            'bast_b3_l24_grand_total',
                            row.grandTotal,
                            false,
                            isSaTotal,
                            true
                          )}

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
                      <td className="sticky left-0 z-10 bg-slate-900 px-3 py-2.5 text-xs font-extrabold border-r border-slate-700 text-amber-300 whitespace-nowrap">
                        {activeFooterRow.serviceArea}
                      </td>
                      <td className="sticky left-[120px] z-10 bg-slate-900 px-3 py-2.5 text-xs font-extrabold border-r border-slate-700 text-amber-300 whitespace-nowrap">
                        {activeFooterRow.statusPo}
                      </td>

                      {MONTH_COLUMNS.map((m) =>
                        renderClickableMoneyCell(
                          `footer-${m.key}`,
                          activeFooterRow.serviceArea,
                          activeFooterRow.statusPo,
                          m.label,
                          `bast_b3_l24_gt_${m.key}`,
                          activeFooterRow[m.key],
                          true,
                          false,
                          false
                        )
                      )}

                      {renderClickableMoneyCell(
                        'footer-grand-total',
                        activeFooterRow.serviceArea,
                        activeFooterRow.statusPo,
                        'Grand Total Revenue',
                        'bast_b3_l24_gt_total',
                        activeFooterRow.grandTotal,
                        true,
                        false,
                        true
                      )}

                      <td className="px-2.5 py-2.5 text-right font-mono tabular-nums text-[11px] font-extrabold text-amber-300 whitespace-nowrap">
                        {activeFooterRow.sharePct.toFixed(2).replace('.', ',')}%
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Alternate Clean View: SA Summary ranked by % SUDAH BAST */
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="bg-slate-800 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 border-r border-slate-700 text-center w-24">
                    RANK % BAST
                  </th>
                  <th className="px-4 py-3 border-r border-slate-700 text-left">SERVICE AREA</th>
                  <th className="px-4 py-3 border-r border-slate-700 text-right">SUDAH BAST</th>
                  <th className="px-4 py-3 border-r border-slate-700 text-right">BELUM BAST</th>
                  <th className="px-4 py-3 border-r border-slate-700 text-right">DROP</th>
                  <th className="px-4 py-3 border-r border-slate-700 text-right bg-slate-900">
                    TOTAL REVENUE
                  </th>
                  <th className="px-4 py-3 border-r border-slate-700 text-right min-w-[160px]">
                    % SUDAH BAST
                  </th>
                  <th className="px-4 py-3 text-right">SHARE BRANCH</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {filteredSaSummaries.map((sa) => (
                  <tr key={sa.serviceArea} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-center border-r border-slate-200 font-mono">
                      <span
                        className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[11px] font-bold ${
                          sa.rankBastPct === 1
                            ? 'bg-emerald-600 text-white'
                            : sa.rankBastPct <= 3
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        #{sa.rankBastPct}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900 border-r border-slate-200">
                      {sa.serviceArea}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-emerald-700 border-r border-slate-200">
                      Rp {formatRp(sa.sudahBast)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-amber-700 border-r border-slate-200">
                      Rp {formatRp(sa.belumBast)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-red-600 border-r border-slate-200">
                      Rp {formatRp(sa.drop)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-bold text-slate-950 bg-slate-50 border-r border-slate-200">
                      Rp {formatRp(sa.total)}
                    </td>
                    <td className="px-4 py-3 border-r border-slate-200">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-24 bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-emerald-600 h-full rounded-full"
                            style={{ width: `${Math.min(100, sa.sudahBastPct)}%` }}
                          />
                        </div>
                        <span className="font-mono font-bold text-emerald-700 w-14 text-right">
                          {sa.sudahBastPct.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-slate-700">
                      {sa.sharePct.toFixed(2).replace('.', ',')}%
                    </td>
                  </tr>
                ))}

                <tr className="bg-slate-900 text-white font-bold">
                  <td className="px-4 py-3 text-center border-r border-slate-700 text-amber-300 font-mono">
                    TOTAL
                  </td>
                  <td className="px-4 py-3 border-r border-slate-700 text-amber-300">
                    BRANCH MADIUN
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-300 border-r border-slate-700">
                    Rp {formatRp(dataset.totalSudahBast)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-amber-300 border-r border-slate-700">
                    Rp {formatRp(dataset.totalBelumBast)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-red-300 border-r border-slate-700">
                    Rp {formatRp(dataset.totalDrop)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-white border-r border-slate-700">
                    Rp {formatRp(dataset.totalGrand)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-emerald-300 border-r border-slate-700">
                    {((dataset.totalSudahBast / dataset.totalGrand) * 100).toFixed(2)}%
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-amber-300">100,00%</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ===================================================================
          4. IMAGE SNAPSHOT MODAL (ORIGINAL GOOGLE SHEET TABLE)
         =================================================================== */}
      {isImageModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold">
                  Snapshot Asli Google Sheets — Sheet BAST (Range B3:L24)
                </h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  Sheet: {BAST_SPREADSHEET_CONFIG.sheetName} · ID:{' '}
                  {BAST_SPREADSHEET_CONFIG.spreadsheetId}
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
                  src={
                    useRemoteImage
                      ? BAST_SPREADSHEET_CONFIG.remoteImage
                      : BAST_SPREADSHEET_CONFIG.localImage
                  }
                  alt="Snapshot Sheet BAST B3:L24"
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
          5. AI EVALUATION MODAL & CLICKABLE KPI REASON MODAL
         =================================================================== */}
      <AIEvaluationModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        tableName="STATUS BAST — POTENSI REVENUE QE BRANCH MADIUN (Sheet BAST B3:L24)"
        dashboardContext="Status PO & BAST Potensi Revenue QE Branch Madiun"
        filterContext={{
          ServiceArea: selectedSaFilter,
          StatusPO: selectedStatusFilter,
          ModeTampilan: viewMode,
        }}
        summaryMetrics={{
          TotalPotensiRevenue: `Rp ${formatRp(scopedMetrics.total)}`,
          SudahBast: `Rp ${formatRp(scopedMetrics.sudahBast)} (${scopedMetrics.sudahBastPct}%)`,
          BelumBast: `Rp ${formatRp(scopedMetrics.belumBast)} (${scopedMetrics.belumBastPct}%)`,
          Drop: `Rp ${formatRp(scopedMetrics.drop)}`,
        }}
        sampleRows={dataset.saSummaries.map((s) => ({
          ServiceArea: s.serviceArea,
          SudahBast: `Rp ${formatRp(s.sudahBast)}`,
          BelumBast: `Rp ${formatRp(s.belumBast)}`,
          Drop: `Rp ${formatRp(s.drop)}`,
          PersenSudahBast: `${s.sudahBastPct}%`,
        }))}
        promptNote="Evaluasi status BAST potensi revenue QE Branch Madiun di seluruh 7 Service Area. Fokuskan rekomendasi percepatan penagihan/pemberkasan pada Service Area dengan nilai BELUM BAST tertinggi (terutama bulan Mei–November)."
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
