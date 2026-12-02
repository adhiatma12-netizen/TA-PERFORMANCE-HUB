import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  RefreshCw,
  Search,
  Eye,
  FileSpreadsheet,
  TrendingUp,
  TrendingDown,
  Minus,
  Building2,
  MapPin,
  Filter,
  X,
  Activity,
  Award,
  CheckCircle2,
  AlertTriangle,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Trophy,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
  CartesianGrid,
  Cell,
  LabelList,
} from 'recharts';
import {
  WisaMonth,
  WisaMonthDataset,
  WisaMetricPair,
  WisaIndicatorSpec,
} from '../types/kpiWisa';
import {
  WISA_DATASETS,
  WISA_MONTH_OPTIONS,
  WISA_SPREADSHEET_CONFIG,
} from '../data/kpiWisaDatabase';
import { fetchKpiWisaData } from '../lib/kpiWisaService';
import AIEvaluationModal, { AIEvaluationButton } from './AIEvaluationModal';
import KpiReasonModal from './KpiReasonModal';
import { useKpiReasons } from '../lib/useKpiReasons';
import { KpiCellContext } from '../lib/kpiReasonService';

type ChartViewMode = 'unit_comparison' | 'indicator_profile';
type ChartMetricMode = 'ach' | 'real';

function getPreviousWisaMonth(month: WisaMonth): WisaMonth | null {
  if (month === 'NOVEMBER') return 'OKTOBER';
  if (month === 'OKTOBER') return 'SEPTEMBER';
  return null;
}

function formatNum(n: number, decimals: number = 2): string {
  return n.toFixed(decimals).replace('.', ',');
}

export default function KpiWisaDashboard() {
  // 1. Primary Filter States (Bulan & Service Area)
  const [selectedMonth, setSelectedMonth] = useState<WisaMonth>('NOVEMBER');
  const [selectedSaFilter, setSelectedSaFilter] = useState<string>('ALL');
  const [rowTypeFilter, setRowTypeFilter] = useState<'ALL' | 'SA_ONLY' | 'STO_ONLY'>('ALL');
  const [selectedSektorFilter, setSelectedSektorFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [collapsedSas, setCollapsedSas] = useState<Record<string, boolean>>({});

  // 2. Data & Sync States
  const [dataset, setDataset] = useState<WisaMonthDataset>(() => WISA_DATASETS.NOVEMBER);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [syncTimestamp, setSyncTimestamp] = useState<string>('09:00:00');

  // 3. Interactive Chart States
  const [chartViewMode, setChartViewMode] = useState<ChartViewMode>('unit_comparison');
  const [chartMetricMode, setChartMetricMode] = useState<ChartMetricMode>('ach');
  const [selectedIndicatorFocus, setSelectedIndicatorFocus] = useState<
    'KEY_MIX' | WisaIndicatorSpec['code']
  >('KEY_MIX');

  // 4. Modals
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isImageModalOpen, setIsImageModalOpen] = useState<boolean>(false);
  const [imageSrcError, setImageSrcError] = useState<boolean>(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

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
    setImageSrcError(false);

    fetchKpiWisaData(selectedMonth).then((res) => {
      if (mounted) {
        setDataset(res.data);
        setSyncTimestamp(res.timestamp);
        setIsLoading(false);
      }
    });

    return () => {
      mounted = false;
    };
  }, [selectedMonth]);

  const handleRefresh = async () => {
    setIsLoading(true);
    const res = await fetchKpiWisaData(selectedMonth);
    setDataset(res.data);
    setSyncTimestamp(res.timestamp);
    setIsLoading(false);
  };

  // Previous month dataset for MoM delta
  const prevMonthKey = getPreviousWisaMonth(selectedMonth);
  const prevDataset = prevMonthKey ? WISA_DATASETS[prevMonthKey] : null;

  // Service Area options (7 SA)
  const serviceAreaNames = useMemo(() => {
    return dataset.saRows.map((r) => r.saCode);
  }, [dataset]);

  // Sektor options filtered by selected Service Area
  const availableSektorNames = useMemo(() => {
    const rows =
      selectedSaFilter === 'ALL'
        ? dataset.stoRows
        : dataset.stoRows.filter((r) => r.serviceArea === selectedSaFilter);
    return Array.from(new Set(rows.map((r) => r.sektor)));
  }, [dataset, selectedSaFilter]);

  // Active reference row for summary cards (DISTRIC if ALL, or the selected SA subtotal row)
  const activeSummaryRow = useMemo(() => {
    if (selectedSaFilter === 'ALL') return dataset.districRow;
    return dataset.saRows.find((r) => r.saCode === selectedSaFilter) || dataset.districRow;
  }, [dataset, selectedSaFilter]);

  const prevSummaryRow = useMemo(() => {
    if (!prevDataset) return null;
    if (selectedSaFilter === 'ALL') return prevDataset.districRow;
    return prevDataset.saRows.find((r) => r.saCode === selectedSaFilter) || prevDataset.districRow;
  }, [prevDataset, selectedSaFilter]);

  // Filtered STO rows for selected Service Area
  const scopedStoRows = useMemo(() => {
    return selectedSaFilter === 'ALL'
      ? dataset.stoRows
      : dataset.stoRows.filter((r) => r.serviceArea === selectedSaFilter);
  }, [dataset, selectedSaFilter]);

  const fullComplyStoScoped = useMemo(
    () => scopedStoRows.filter((r) => r.complyCount === 10).length,
    [scopedStoRows]
  );

  // Top 3 Ranking list (Service Areas when ALL, or STOs inside selected SA)
  const top3RankingItems = useMemo(() => {
    if (selectedSaFilter === 'ALL') {
      return [...dataset.saRows]
        .sort((a, b) => b.avgAch - a.avgAch || b.complyCount - a.complyCount)
        .slice(0, 3)
        .map((r) => ({
          id: r.id,
          label: r.saCode,
          detail: `SA ${r.saCode} · ${r.complyCount}/10 Comply`,
          avgAch: r.avgAch,
        }));
    }

    return [...scopedStoRows]
      .sort((a, b) => b.avgAch - a.avgAch || b.complyCount - a.complyCount)
      .slice(0, 3)
      .map((r) => ({
        id: r.id,
        label: r.sektor ? `${r.saCode} (${r.sektor})` : r.saCode,
        detail: `STO ${r.saCode} · Sektor ${r.sektor} · ${r.complyCount}/10 Comply`,
        avgAch: r.avgAch,
      }));
  }, [selectedSaFilter, dataset.saRows, scopedStoRows]);

  const stoCountBySa = useMemo(() => {
    const counts: Record<string, number> = {};
    dataset.stoRows.forEach((r) => {
      counts[r.serviceArea] = (counts[r.serviceArea] || 0) + 1;
    });
    return counts;
  }, [dataset.stoRows]);

  const visibleSaNames = useMemo(
    () => (selectedSaFilter === 'ALL' ? serviceAreaNames : [selectedSaFilter]),
    [selectedSaFilter, serviceAreaNames]
  );

  const isHeaderCollapsed = useMemo(() => {
    if (rowTypeFilter === 'SA_ONLY') return true;
    if (rowTypeFilter === 'STO_ONLY') return false;
    return visibleSaNames.length > 0 && visibleSaNames.every((sa) => Boolean(collapsedSas[sa]));
  }, [rowTypeFilter, visibleSaNames, collapsedSas]);

  const toggleSaCollapse = (saName: string) => {
    if (rowTypeFilter === 'SA_ONLY') {
      const next: Record<string, boolean> = {};
      serviceAreaNames.forEach((sa) => {
        next[sa] = sa !== saName;
      });
      setCollapsedSas(next);
      setRowTypeFilter('ALL');
      return;
    }
    setCollapsedSas((prev) => ({
      ...prev,
      [saName]: !prev[saName],
    }));
  };

  const toggleAllSasCollapse = () => {
    if (rowTypeFilter === 'SA_ONLY') {
      const next: Record<string, boolean> = { ...collapsedSas };
      visibleSaNames.forEach((sa) => {
        next[sa] = false;
      });
      setCollapsedSas(next);
      setRowTypeFilter('ALL');
      return;
    }
    if (rowTypeFilter === 'STO_ONLY') {
      const next: Record<string, boolean> = { ...collapsedSas };
      visibleSaNames.forEach((sa) => {
        next[sa] = true;
      });
      setCollapsedSas(next);
      setRowTypeFilter('ALL');
      return;
    }
    const targetCollapsed = !isHeaderCollapsed;
    const next: Record<string, boolean> = { ...collapsedSas };
    visibleSaNames.forEach((sa) => {
      next[sa] = targetCollapsed;
    });
    setCollapsedSas(next);
  };

  // Filtered rows for the WISA Table
  const filteredTableRows = useMemo(() => {
    return dataset.rows.filter((r) => {
      if (rowTypeFilter === 'SA_ONLY' && r.rowType !== 'sa' && r.rowType !== 'distric') {
        return false;
      }
      if (rowTypeFilter === 'STO_ONLY' && r.rowType !== 'sto') {
        return false;
      }
      if (rowTypeFilter !== 'STO_ONLY' && r.rowType === 'sto' && collapsedSas[r.serviceArea]) {
        return false;
      }
      if (selectedSaFilter !== 'ALL' && r.serviceArea !== selectedSaFilter) {
        return false;
      }
      if (selectedSektorFilter !== 'ALL' && r.sektor !== selectedSektorFilter) {
        return false;
      }
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchSektor = r.sektor.toLowerCase().includes(q);
        const matchSaCode = r.saCode.toLowerCase().includes(q);
        const matchParentSa = r.serviceArea.toLowerCase().includes(q);
        if (!matchSektor && !matchSaCode && !matchParentSa) return false;
      }
      return true;
    });
  }, [dataset, rowTypeFilter, collapsedSas, selectedSaFilter, selectedSektorFilter, searchQuery]);

  // Interactive Chart 1 Data: Unit comparison (7 SA when ALL, or STOs inside selected SA)
  const unitChartData = useMemo(() => {
    const sourceRows =
      selectedSaFilter === 'ALL'
        ? [...dataset.saRows, dataset.districRow]
        : [
            ...dataset.stoRows.filter((r) => r.serviceArea === selectedSaFilter),
            ...dataset.saRows.filter((r) => r.saCode === selectedSaFilter),
          ];

    return sourceRows.map((row) => {
      const val = (pair: WisaMetricPair) => (chartMetricMode === 'ach' ? pair.ach : pair.real);
      const focusedSpec =
        selectedIndicatorFocus !== 'KEY_MIX'
          ? dataset.indicators.find((ind) => ind.code === selectedIndicatorFocus)
          : null;
      const focusedValue = focusedSpec ? val(row[focusedSpec.code]) : row.avgAch;

      return {
        name: row.rowType === 'distric' ? 'DISTRIC' : row.saCode,
        rowType: row.rowType,
        sektor: row.sektor || (row.rowType === 'distric' ? 'TOTAL BRANCH' : 'SUBTOTAL SA'),
        assuranceGuarantee: val(row.assuranceGuarantee),
        serviceAvailability: val(row.serviceAvailability),
        ttrc12JamGold: val(row.ttrc12JamGold),
        ttic3x24Jam: val(row.ttic3x24Jam),
        ffgIh: val(row.ffgIh),
        ttrFfgIh: val(row.ttrFfgIh),
        avgAch: row.avgAch,
        avgReal: row.avgReal,
        focusedValue,
        complyCount: row.complyCount,
      };
    });
  }, [dataset, selectedSaFilter, chartMetricMode, selectedIndicatorFocus]);

  // Interactive Chart 1 (Alternative Mode): All 10 Indicators Profile for active scope (DISTRIC or selected SA)
  const indicatorProfileData = useMemo(() => {
    const prevRow = prevSummaryRow;
    return dataset.indicators.map((ind) => {
      const currPair = activeSummaryRow[ind.code];
      const prevPair = prevRow ? prevRow[ind.code] : null;
      return {
        name: ind.shortName,
        fullName: ind.name,
        category: ind.category,
        target: ind.target,
        targetDisplay: ind.targetDisplay,
        currentValue: chartMetricMode === 'ach' ? currPair.ach : currPair.real,
        prevValue: prevPair ? (chartMetricMode === 'ach' ? prevPair.ach : prevPair.real) : null,
        real: currPair.real,
        ach: currPair.ach,
        baseline: chartMetricMode === 'ach' ? 100 : ind.target,
      };
    });
  }, [dataset.indicators, activeSummaryRow, prevSummaryRow, chartMetricMode]);

  // Interactive Chart 2 Data: Trend Akumulasi ACH DISTRIC All 10 KPI (Sep -> Okt -> Nov)
  const districAllKpiTrend = useMemo(() => {
    const monthsOrder: { key: WisaMonth; shortLabel: string; rangeLabel: string }[] = [
      { key: 'SEPTEMBER', shortLabel: 'SEP', rangeLabel: 'B80:N117' },
      { key: 'OKTOBER', shortLabel: 'OKT', rangeLabel: 'B41:N78' },
      { key: 'NOVEMBER', shortLabel: 'NOV', rangeLabel: 'B3:N39' },
    ];

    const rawPoints = monthsOrder.map(({ key, shortLabel, rangeLabel }) => {
      const ds = WISA_DATASETS[key];
      const districRow = ds.districRow;
      const districTotalAch = Number(
        ds.indicators.reduce((sum, ind) => sum + districRow[ind.code].ach, 0).toFixed(2)
      );
      const districAvgAch = Number((districTotalAch / ds.indicators.length).toFixed(2));
      const saRow =
        selectedSaFilter !== 'ALL'
          ? ds.saRows.find((r) => r.saCode === selectedSaFilter) || null
          : null;

      return {
        month: key,
        shortLabel,
        rangeLabel,
        districAvgAch,
        districTotalAch,
        districComplyCount: districRow.complyCount,
        saAvgAch: saRow ? saRow.avgAch : null,
      };
    });

    const points = rawPoints.map((pt, idx) => {
      const prev = idx > 0 ? rawPoints[idx - 1] : null;
      const deltaAvgAch = prev ? Number((pt.districAvgAch - prev.districAvgAch).toFixed(2)) : null;
      const deltaTotalAch = prev
        ? Number((pt.districTotalAch - prev.districTotalAch).toFixed(2))
        : null;

      let trendDirection: 'BASELINE' | 'NAIK' | 'TURUN' | 'STABIL' = 'BASELINE';
      if (deltaAvgAch !== null) {
        if (deltaAvgAch > 0.01) trendDirection = 'NAIK';
        else if (deltaAvgAch < -0.01) trendDirection = 'TURUN';
        else trendDirection = 'STABIL';
      }

      return {
        ...pt,
        deltaAvgAch,
        deltaTotalAch,
        trendDirection,
      };
    });

    const first = points[0];
    const last = points[points.length - 1];
    const overallDeltaAvg = Number((last.districAvgAch - first.districAvgAch).toFixed(2));
    const overallDeltaTotal = Number((last.districTotalAch - first.districTotalAch).toFixed(2));
    const overallDirection: 'NAIK' | 'TURUN' | 'STABIL' =
      overallDeltaAvg > 0.01 ? 'NAIK' : overallDeltaAvg < -0.01 ? 'TURUN' : 'STABIL';

    const allValues = points.flatMap((p) =>
      p.saAvgAch !== null ? [p.districAvgAch, p.saAvgAch, 100] : [p.districAvgAch, 100]
    );
    const yMin = Math.floor(Math.min(...allValues) - 4);
    const yMax = Math.ceil(Math.max(...allValues) + 4);

    return {
      points,
      overallDeltaAvg,
      overallDeltaTotal,
      overallDirection,
      yDomain: [yMin, yMax] as [number, number],
    };
  }, [selectedSaFilter]);

  // Under-target indicators diagnostic for active scope
  const underTargetIssues = useMemo(() => {
    const issues: {
      saCode: string;
      sektor: string;
      indicatorName: string;
      realDisplay: string;
      achDisplay: string;
      targetDisplay: string;
    }[] = [];

    scopedStoRows.forEach((sto) => {
      dataset.indicators.forEach((ind) => {
        const pair = sto[ind.code];
        if (pair.ach < 100) {
          issues.push({
            saCode: sto.saCode,
            sektor: sto.sektor,
            indicatorName: ind.shortName,
            realDisplay: pair.realDisplay,
            achDisplay: pair.achDisplay,
            targetDisplay: ind.targetDisplay,
          });
        }
      });
    });

    return issues;
  }, [scopedStoRows, dataset.indicators]);

  const momDeltaAch = prevSummaryRow
    ? Number((activeSummaryRow.avgAch - prevSummaryRow.avgAch).toFixed(2))
    : 0;

  // Export CSV handler
  const handleExportCsv = () => {
    const headers = [
      'SEKTOR',
      'SA',
      ...dataset.indicators.flatMap((ind) => [`${ind.name} REAL`, `${ind.name} ACH`]),
      'AVG REAL',
      'AVG ACH',
      'COMPLY (OUT OF 10)',
    ];

    const csvRows = filteredTableRows.map((r) => [
      `"${r.sektor || (r.rowType === 'distric' ? 'TOTAL BRANCH' : 'SUBTOTAL SA')}"`,
      `"${r.saCode}"`,
      r.assuranceGuarantee.realDisplay,
      r.assuranceGuarantee.achDisplay,
      r.serviceAvailability.realDisplay,
      r.serviceAvailability.achDisplay,
      r.ttrc3JamDiamond.realDisplay,
      r.ttrc3JamDiamond.achDisplay,
      r.ttrc6JamPlatinum.realDisplay,
      r.ttrc6JamPlatinum.achDisplay,
      r.ttrc12JamGold.realDisplay,
      r.ttrc12JamGold.achDisplay,
      r.ttrc24JamReg.realDisplay,
      r.ttrc24JamReg.achDisplay,
      r.ttrc3JamManja.realDisplay,
      r.ttrc3JamManja.achDisplay,
      r.ttic3x24Jam.realDisplay,
      r.ttic3x24Jam.achDisplay,
      r.ffgIh.realDisplay,
      r.ffgIh.achDisplay,
      r.ttrFfgIh.realDisplay,
      r.ttrFfgIh.achDisplay,
      formatNum(r.avgReal),
      `${formatNum(r.avgAch)}%`,
      `${r.complyCount}/10`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(';'), ...csvRows.map((e) => e.join(';'))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `KPI_WISA_${selectedMonth}_${selectedSaFilter}_${dataset.range.replace(':', '_')}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Render REAL & ACH cell pair with soft professional conditional coloring
  const renderMetricCells = (
    pair: WisaMetricPair,
    rowType: 'sto' | 'sa' | 'distric',
    keyPrefix: string,
    serviceArea: string,
    sektorLabel: string,
    indicatorName: string,
    indicatorCode: string,
    targetDisplay: string
  ) => {
    const isUnder = pair.ach < 100;
    const isSummary = rowType === 'sa' || rowType === 'distric';
    const realCtx: KpiCellContext = {
      sourcePage: 'KPI-WISA',
      tahun: '2026',
      bulan: selectedMonth,
      serviceArea,
      sektor: sektorLabel,
      indicatorName: `${indicatorName} (REAL)`,
      indicatorCode: `${indicatorCode}_real`,
      valueDisplay: pair.realDisplay,
      targetDisplay,
      status: isUnder ? 'TIDAK TERCAPAI' : 'TERCAPAI',
    };
    const achCtx: KpiCellContext = {
      sourcePage: 'KPI-WISA',
      tahun: '2026',
      bulan: selectedMonth,
      serviceArea,
      sektor: sektorLabel,
      indicatorName: `${indicatorName} (ACH)`,
      indicatorCode: `${indicatorCode}_ach`,
      valueDisplay: pair.achDisplay,
      targetDisplay: '100%',
      status: isUnder ? 'TIDAK TERCAPAI' : 'TERCAPAI',
    };
    const hasRealReason = Boolean(getReasonRecord(realCtx)?.reason?.trim());
    const hasAchReason = Boolean(getReasonRecord(achCtx)?.reason?.trim());

    return (
      <React.Fragment key={keyPrefix}>
        <td
          onClick={() => openReasonModal(realCtx)}
          title="Klik untuk lihat / tambah reason KPI"
          className={`px-2 py-1.5 text-right font-mono tabular-nums text-[11px] border-r border-slate-200 whitespace-nowrap cursor-pointer hover:ring-1 hover:ring-inset hover:ring-slate-400 transition-colors relative ${
            isUnder
              ? 'bg-rose-50/95 hover:bg-rose-100/90 text-rose-800 font-semibold'
              : isSummary
              ? 'font-bold text-slate-900 hover:bg-slate-200/70'
              : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          {pair.realDisplay}
          {hasRealReason && (
            <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-indigo-500" />
          )}
        </td>
        <td
          onClick={() => openReasonModal(achCtx)}
          title="Klik untuk lihat / tambah reason KPI"
          className={`px-2 py-1.5 text-right font-mono tabular-nums text-[11px] border-r border-slate-200 whitespace-nowrap cursor-pointer hover:ring-1 hover:ring-inset hover:ring-slate-400 transition-colors relative ${
            isUnder
              ? 'bg-rose-50/95 hover:bg-rose-100/90 text-rose-800 font-semibold'
              : isSummary
              ? 'font-bold text-slate-900 bg-slate-200/35 hover:bg-slate-200/80'
              : 'text-slate-600 bg-slate-50/50 hover:bg-slate-200/60'
          }`}
        >
          {pair.achDisplay}
          {hasAchReason && (
            <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-indigo-500" />
          )}
        </td>
      </React.Fragment>
    );
  };

  return (
    <div className="space-y-6" id="kpi-wisa-dashboard">
      {/* ===================================================================
          1. TOP CONTROL, FILTER DROPDOWNS (BULAN & SERVICE AREA) & SUMMARY
         =================================================================== */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-red-600">Performansi Assurance</span>
              <span aria-hidden="true">·</span>
              <span>Sheet: {WISA_SPREADSHEET_CONFIG.sheetName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Range Aktif: {dataset.range}</span>
              <span aria-hidden="true">·</span>
              <span>Sync: {syncTimestamp}</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              KPI-WISA — Performansi WISA Branch Madiun ({selectedMonth})
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              Spreadsheet ID: {WISA_SPREADSHEET_CONFIG.spreadsheetId} · GID: {WISA_SPREADSHEET_CONFIG.gid}
            </p>
          </div>

          {/* Filter Dropdowns (Bulan & Service Area) + Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dropdown Filter Bulan */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-xl transition-colors focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-400">
              <Calendar className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <label
                htmlFor="wisa-month-select"
                className="text-xs font-semibold text-slate-500 whitespace-nowrap"
              >
                Bulan:
              </label>
              <select
                id="wisa-month-select"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value as WisaMonth)}
                aria-label="Filter Bulan KPI-WISA"
                className="bg-transparent text-xs font-bold text-slate-900 pr-1 py-0.5 focus:outline-none cursor-pointer"
              >
                {WISA_MONTH_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.value} ({opt.range})
                  </option>
                ))}
              </select>
            </div>

            {/* Dropdown Filter Service Area */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-xl transition-colors focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-400">
              <Building2 className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <label
                htmlFor="wisa-sa-select"
                className="text-xs font-semibold text-slate-500 whitespace-nowrap"
              >
                Service Area:
              </label>
              <select
                id="wisa-sa-select"
                value={selectedSaFilter}
                onChange={(e) => {
                  setSelectedSaFilter(e.target.value);
                  setSelectedSektorFilter('ALL');
                }}
                aria-label="Filter Service Area KPI-WISA"
                className="bg-transparent text-xs font-bold text-slate-900 pr-1 py-0.5 focus:outline-none cursor-pointer"
              >
                <option value="ALL">Semua Service Area (7 SA)</option>
                {serviceAreaNames.map((sa) => (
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
              title="Unduh Data Tabel KPI-WISA ke CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Export CSV</span>
            </button>

            <a
              href={WISA_SPREADSHEET_CONFIG.editUrl}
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

        {/* 4-Card Executive Summary Strip (Responds dynamically to Bulan & Service Area filters) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100">
          {/* Card 1: Avg Ach & Comply Count */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                Rata-rata Achv ({selectedSaFilter === 'ALL' ? 'DISTRIC' : `SA ${selectedSaFilter}`})
              </span>
              <Award className="w-4 h-4 text-red-600" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {formatNum(activeSummaryRow.avgAch)}%
              </span>
              <span className="text-xs font-mono font-semibold text-slate-600">
                ({activeSummaryRow.complyCount}/10 Comply)
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-600">
              <span className="font-mono tabular-nums">
                Avg Real: {formatNum(activeSummaryRow.avgReal)}%
              </span>
              {prevDataset && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      momDeltaAch >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {momDeltaAch >= 0 ? '+' : ''}
                    {formatNum(momDeltaAch)}% vs {prevDataset.month}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Card 2: ASR Key Indicators */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>ASR Assurance & TTRC</span>
              <Activity className="w-4 h-4 text-sky-700" />
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono tabular-nums">
              <div>
                <div className="text-[10px] text-slate-500">Ass. Guar</div>
                <div
                  className={`text-sm font-bold ${
                    activeSummaryRow.assuranceGuarantee.ach < 100
                      ? 'text-rose-600'
                      : 'text-slate-900'
                  }`}
                >
                  {activeSummaryRow.assuranceGuarantee.realDisplay}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">Svc Avail</div>
                <div
                  className={`text-sm font-bold ${
                    activeSummaryRow.serviceAvailability.ach < 100
                      ? 'text-rose-600'
                      : 'text-slate-900'
                  }`}
                >
                  {activeSummaryRow.serviceAvailability.realDisplay}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">TTRC 12J</div>
                <div
                  className={`text-sm font-bold ${
                    activeSummaryRow.ttrc12JamGold.ach < 100 ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {activeSummaryRow.ttrc12JamGold.realDisplay}%
                </div>
              </div>
            </div>
            <div className="mt-1.5 text-xs text-slate-500 font-mono">
              Target: 92% · 92,5% · 90%
            </div>
          </div>

          {/* Card 3: FFM Indicators */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>FFM Fulfillment & Guarantee</span>
              <BarChart3 className="w-4 h-4 text-amber-600" />
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-2 font-mono tabular-nums">
              <div>
                <div className="text-[10px] text-slate-500">TTIC 3x24</div>
                <div
                  className={`text-sm font-bold ${
                    activeSummaryRow.ttic3x24Jam.ach < 100 ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {activeSummaryRow.ttic3x24Jam.realDisplay}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">FFG IH</div>
                <div
                  className={`text-sm font-bold ${
                    activeSummaryRow.ffgIh.ach < 100 ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {activeSummaryRow.ffgIh.realDisplay}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-500">TTR FFG</div>
                <div
                  className={`text-sm font-bold ${
                    activeSummaryRow.ttrFfgIh.ach < 100 ? 'text-rose-600' : 'text-slate-900'
                  }`}
                >
                  {activeSummaryRow.ttrFfgIh.realDisplay}%
                </div>
              </div>
            </div>
            <div className="mt-1.5 text-xs text-slate-500 font-mono">
              Target: 93,31% · 98,29% · 80,81%
            </div>
          </div>

          {/* Card 4: List Ranking 1, 2, 3 */}
          <div
            className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80 flex flex-col justify-between"
            id="wisa-top3-ranking-card"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {selectedSaFilter === 'ALL'
                  ? 'Ranking SA (1–3)'
                  : `Ranking STO SA ${selectedSaFilter} (1–3)`}
              </span>
              <Trophy className="w-4 h-4 text-amber-600" />
            </div>

            <ol className="mt-2 space-y-1.5" aria-label="Daftar Ranking 1 sampai 3 KPI WISA">
              {top3RankingItems.length > 0 ? (
                top3RankingItems.map((item, idx) => {
                  const pos = idx + 1;
                  const badgeClass =
                    pos === 1
                      ? 'bg-emerald-600 text-white'
                      : pos === 2
                      ? 'bg-amber-100 text-amber-800 border border-amber-200'
                      : 'bg-slate-100 text-slate-700 border border-slate-200';
                  const rowClass =
                    pos === 1
                      ? 'bg-emerald-50/80 border-emerald-200/80'
                      : 'bg-white border-slate-200/70';

                  return (
                    <li
                      key={item.id}
                      title={`${item.detail} — Avg Ach ${formatNum(item.avgAch)}%`}
                      className={`flex items-center justify-between gap-2 px-2 py-1 rounded-lg border ${rowClass}`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-black shrink-0 ${badgeClass}`}
                        >
                          {pos}
                        </span>
                        <span
                          className={`text-xs font-bold tracking-tight truncate ${
                            pos === 1 ? 'text-emerald-800' : 'text-slate-800'
                          }`}
                        >
                          {item.label}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-bold font-mono tabular-nums shrink-0 ${
                          pos === 1 ? 'text-emerald-700' : 'text-slate-700'
                        }`}
                      >
                        {formatNum(item.avgAch)}%
                      </span>
                    </li>
                  );
                })
              ) : (
                <li className="text-xs text-slate-400 py-2">Data ranking belum tersedia</li>
              )}
            </ol>

            <div className="mt-2 pt-2 border-t border-slate-200/70 text-[11px] text-slate-500 flex items-center justify-between">
              <span>STO 100% Comply:</span>
              <span className="font-bold font-mono tabular-nums text-emerald-700">
                {fullComplyStoScoped}/{scopedStoRows.length} STO
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================
          2. INTERACTIVE CHARTS SECTION (IN THE SAME 1 PAGE)
         =================================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left/Main Chart (7 cols): Unit Comparison OR 10-Indicator Profile */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {chartViewMode === 'unit_comparison'
                  ? selectedSaFilter === 'ALL'
                    ? `Komparasi Performansi 7 Service Area & Distric (${selectedMonth})`
                    : `Komparasi Performansi STO di SA ${selectedSaFilter} (${selectedMonth})`
                  : `Profil 10 Indikator WISA — ${
                      selectedSaFilter === 'ALL' ? 'DISTRIC' : `SA ${selectedSaFilter}`
                    } (${selectedMonth})`}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {chartViewMode === 'unit_comparison'
                  ? 'Perbandingan indikator kunci ASR & FFM serta rata-rata pencapaian terhadap baseline target 100%.'
                  : 'Perbandingan capaian 10 indikator ASR & FFM bulan aktif terhadap bulan sebelumnya.'}
              </p>
            </div>

            {/* Interactive Chart Controls */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setChartViewMode('unit_comparison')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    chartViewMode === 'unit_comparison'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Per Unit (SA/STO)
                </button>
                <button
                  type="button"
                  onClick={() => setChartViewMode('indicator_profile')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    chartViewMode === 'indicator_profile'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  10 Indikator
                </button>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setChartMetricMode('ach')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    chartMetricMode === 'ach'
                      ? 'bg-red-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ACH (%)
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetricMode('real')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    chartMetricMode === 'real'
                      ? 'bg-red-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  REAL (%)
                </button>
              </div>
            </div>
          </div>

          {chartViewMode === 'unit_comparison' && (
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs font-semibold text-slate-600">Fokus Grafik:</span>
                <select
                  value={selectedIndicatorFocus}
                  onChange={(e) =>
                    setSelectedIndicatorFocus(
                      e.target.value as 'KEY_MIX' | WisaIndicatorSpec['code']
                    )
                  }
                  className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer"
                >
                  <option value="KEY_MIX">
                    Multi-Indikator Kunci (Ass. Guar, TTRC 12J, TTIC, TTR FFG)
                  </option>
                  {dataset.indicators.map((ind) => (
                    <option key={ind.code} value={ind.code}>
                      {ind.no}. {ind.name} (Target {ind.targetDisplay})
                    </option>
                  ))}
                </select>
              </div>
              <span className="text-[11px] text-slate-500 font-mono">
                {chartMetricMode === 'ach'
                  ? 'Garis Merah: Baseline Target 100% ACH'
                  : 'Nilai Realisasi (%)'}
              </span>
            </div>
          )}

          <div className="h-[320px] w-full">
            {chartViewMode === 'unit_comparison' ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={unitChartData}
                  margin={{ top: 10, right: 16, left: -8, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fontWeight: 600, fill: '#334155' }}
                  />
                  <YAxis domain={[0, 135]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(value: any, name: string) => [
                      `${formatNum(Number(value))}%`,
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  {chartMetricMode === 'ach' && (
                    <ReferenceLine
                      y={100}
                      stroke="#dc2626"
                      strokeDasharray="4 4"
                      label={{ value: 'Target 100%', fill: '#dc2626', fontSize: 10 }}
                    />
                  )}
                  {selectedIndicatorFocus === 'KEY_MIX' ? (
                    <>
                      <Bar
                        dataKey="assuranceGuarantee"
                        name="Assurance Guarantee"
                        fill="#0f766e"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="ttrc12JamGold"
                        name="TTRC 12J Gold"
                        fill="#2563eb"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="ttic3x24Jam"
                        name="TTIC 3x24 Jam"
                        fill="#d97706"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="ttrFfgIh"
                        name="TTR FFG IH"
                        fill="#059669"
                        radius={[4, 4, 0, 0]}
                      />
                      <Line
                        type="monotone"
                        dataKey="avgAch"
                        name="Rata-rata Achv (%)"
                        stroke="#dc2626"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#dc2626' }}
                      />
                    </>
                  ) : (
                    <Bar
                      dataKey="focusedValue"
                      name={`${
                        dataset.indicators.find((i) => i.code === selectedIndicatorFocus)?.shortName ||
                        ''
                      } (${chartMetricMode.toUpperCase()} %)`}
                      radius={[6, 6, 0, 0]}
                      maxBarSize={48}
                    >
                      {unitChartData.map((entry, idx) => (
                        <Cell
                          key={`cell-${entry.name}-${idx}`}
                          fill={
                            chartMetricMode === 'ach' && entry.focusedValue < 100
                              ? '#dc2626'
                              : entry.rowType === 'distric' || entry.rowType === 'sa'
                              ? '#0f172a'
                              : '#0f766e'
                          }
                        />
                      ))}
                    </Bar>
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={indicatorProfileData}
                  margin={{ top: 10, right: 16, left: -8, bottom: 45 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                    height={60}
                    tick={{ fontSize: 10, fontWeight: 600, fill: '#334155' }}
                  />
                  <YAxis domain={[0, 135]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(value: any, name: string) => [
                      `${formatNum(Number(value))}%`,
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  {chartMetricMode === 'ach' && (
                    <ReferenceLine y={100} stroke="#dc2626" strokeDasharray="4 4" />
                  )}
                  <Bar
                    dataKey="currentValue"
                    name={`${selectedMonth} (${chartMetricMode.toUpperCase()} %)`}
                    radius={[4, 4, 0, 0]}
                  >
                    {indicatorProfileData.map((entry, idx) => (
                      <Cell
                        key={`ind-${entry.name}-${idx}`}
                        fill={
                          entry.ach < 100
                            ? '#dc2626'
                            : entry.category === 'ASR'
                            ? '#0f766e'
                            : '#d97706'
                        }
                      />
                    ))}
                  </Bar>
                  {prevDataset && (
                    <Bar
                      dataKey="prevValue"
                      name={`${prevDataset.month} (${chartMetricMode.toUpperCase()} %)`}
                      fill="#94a3b8"
                      radius={[4, 4, 0, 0]}
                    />
                  )}
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right Chart (5 cols): Trend Akumulasi ACH DISTRIC All 10 KPI (Sep -> Okt -> Nov) */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  {districAllKpiTrend.overallDirection === 'TURUN' ? (
                    <TrendingDown className="w-4 h-4 text-rose-600 shrink-0" />
                  ) : districAllKpiTrend.overallDirection === 'STABIL' ? (
                    <Minus className="w-4 h-4 text-slate-600 shrink-0" />
                  ) : (
                    <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                  )}
                  <span>Trend Akumulasi ACH Distric (All 10 KPI)</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Akumulasi rata-rata &amp; total skor ACH 10 KPI level DISTRIC (Sep → Okt → Nov)
                </p>
              </div>

              <div
                className={`flex items-center gap-1.5 text-xs font-bold font-mono tabular-nums ${
                  districAllKpiTrend.overallDirection === 'NAIK'
                    ? 'text-emerald-700'
                    : districAllKpiTrend.overallDirection === 'TURUN'
                    ? 'text-rose-700'
                    : 'text-slate-700'
                }`}
              >
                {districAllKpiTrend.overallDirection === 'NAIK' ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : districAllKpiTrend.overallDirection === 'TURUN' ? (
                  <TrendingDown className="w-3.5 h-3.5" />
                ) : (
                  <Minus className="w-3.5 h-3.5" />
                )}
                <span>
                  {districAllKpiTrend.overallDirection === 'NAIK'
                    ? 'TREND NAIK'
                    : districAllKpiTrend.overallDirection === 'TURUN'
                    ? 'TREND TURUN'
                    : 'STABIL'}{' '}
                  ({districAllKpiTrend.overallDeltaAvg >= 0 ? '+' : ''}
                  {formatNum(districAllKpiTrend.overallDeltaAvg)}%)
                </span>
              </div>
            </div>

            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={districAllKpiTrend.points}
                  margin={{ top: 22, right: 16, left: -10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fontWeight: 700, fill: '#334155' }}
                  />
                  <YAxis
                    domain={districAllKpiTrend.yDomain}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    unit="%"
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload || payload.length === 0) return null;
                      const pt = payload[0].payload as (typeof districAllKpiTrend.points)[number];
                      return (
                        <div className="bg-slate-900 text-slate-50 rounded-xl px-3.5 py-2.5 shadow-lg border border-slate-700 text-xs space-y-1.5 min-w-[230px]">
                          <div className="flex items-center justify-between border-b border-slate-700 pb-1">
                            <span className="font-bold text-white">{pt.month}</span>
                            <span className="text-[11px] font-mono text-slate-400">
                              {pt.rangeLabel}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-300">Rata-rata ACH (10 KPI):</span>
                            <span className="font-mono font-bold text-white tabular-nums">
                              {formatNum(pt.districAvgAch)}%
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-300">Akumulasi Total 10 KPI:</span>
                            <span className="font-mono font-semibold text-slate-100 tabular-nums">
                              {formatNum(pt.districTotalAch)}% / 1.000%
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-slate-300">KPI Comply (≥100%):</span>
                            <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                              {pt.districComplyCount} / 10 KPI
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-800">
                            <span className="text-slate-300">Trend vs Bulan Lalu:</span>
                            {pt.deltaAvgAch === null ? (
                              <span className="font-mono text-slate-400">Baseline Awal</span>
                            ) : (
                              <span
                                className={`font-mono font-bold tabular-nums ${
                                  pt.trendDirection === 'NAIK'
                                    ? 'text-emerald-400'
                                    : pt.trendDirection === 'TURUN'
                                    ? 'text-rose-400'
                                    : 'text-slate-300'
                                }`}
                              >
                                {pt.trendDirection === 'NAIK'
                                  ? `Naik +${formatNum(pt.deltaAvgAch)}%`
                                  : pt.trendDirection === 'TURUN'
                                  ? `Turun ${formatNum(pt.deltaAvgAch)}%`
                                  : 'Stabil 0,00%'}
                              </span>
                            )}
                          </div>
                          {pt.saAvgAch !== null && selectedSaFilter !== 'ALL' && (
                            <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-800">
                              <span className="text-slate-300">SA {selectedSaFilter} Avg ACH:</span>
                              <span className="font-mono font-semibold text-amber-300 tabular-nums">
                                {formatNum(pt.saAvgAch)}%
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <ReferenceLine
                    y={100}
                    stroke="#dc2626"
                    strokeDasharray="4 4"
                    label={{
                      value: 'Target 100%',
                      position: 'insideTopRight',
                      fill: '#dc2626',
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  />
                  <Bar
                    dataKey="districAvgAch"
                    name="Avg ACH Distric (All 10 KPI)"
                    barSize={46}
                    radius={[6, 6, 0, 0]}
                  >
                    {districAllKpiTrend.points.map((entry) => {
                      const fillColor =
                        entry.trendDirection === 'NAIK'
                          ? '#059669'
                          : entry.trendDirection === 'TURUN'
                          ? '#dc2626'
                          : '#475569';
                      return <Cell key={entry.month} fill={fillColor} />;
                    })}
                    <LabelList
                      dataKey="districAvgAch"
                      position="top"
                      formatter={(val: unknown) => `${formatNum(Number(val ?? 0))}%`}
                      style={{ fontSize: 11, fontWeight: 700, fill: '#0f172a' }}
                    />
                  </Bar>
                  <Line
                    type="monotone"
                    dataKey="districAvgAch"
                    name="Garis Trend Distric"
                    stroke={
                      districAllKpiTrend.overallDirection === 'TURUN' ? '#be123c' : '#0f172a'
                    }
                    strokeWidth={2.5}
                    dot={{ r: 4.5, fill: '#ffffff', strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                  {selectedSaFilter !== 'ALL' && (
                    <Line
                      type="monotone"
                      dataKey="saAvgAch"
                      name={`Pembanding SA ${selectedSaFilter}`}
                      stroke="#d97706"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={{ r: 3.5, fill: '#d97706' }}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* 3-Month Accumulation & Naik/Turun Breakdown */}
            <div className="grid grid-cols-3 gap-2.5 mt-3">
              {districAllKpiTrend.points.map((pt) => {
                const isUp = pt.trendDirection === 'NAIK';
                const isDown = pt.trendDirection === 'TURUN';
                return (
                  <div
                    key={pt.month}
                    className={`rounded-xl border px-3 py-2 text-xs ${
                      pt.month === selectedMonth
                        ? 'bg-slate-100 border-slate-400'
                        : 'bg-slate-50/80 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-slate-700">{pt.shortLabel}</span>
                      {pt.deltaAvgAch === null ? (
                        <span className="text-[11px] font-medium text-slate-500">Baseline</span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-0.5 font-mono font-bold text-[11px] tabular-nums ${
                            isUp
                              ? 'text-emerald-700'
                              : isDown
                              ? 'text-rose-700'
                              : 'text-slate-600'
                          }`}
                        >
                          {isUp ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : isDown ? (
                            <TrendingDown className="w-3 h-3" />
                          ) : (
                            <Minus className="w-3 h-3" />
                          )}
                          {isUp
                            ? `Naik +${formatNum(pt.deltaAvgAch)}%`
                            : isDown
                            ? `Turun ${formatNum(pt.deltaAvgAch)}%`
                            : 'Stabil'}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 font-mono font-bold text-sm text-slate-900 tabular-nums">
                      {formatNum(pt.districAvgAch)}%
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                      Σ {formatNum(pt.districTotalAch)}% · {pt.districComplyCount}/10
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Diagnostic Summary Note for selected scope */}
          <div
            className={`mt-4 p-3.5 rounded-xl text-xs border ${
              underTargetIssues.length === 0
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                : 'bg-amber-50/70 border-amber-200 text-amber-950'
            }`}
          >
            {underTargetIssues.length === 0 ? (
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  Seluruh {scopedStoRows.length} STO pada cakupan ini mencapai 100% target pada
                  ke-10 indikator KPI-WISA di bulan {selectedMonth}.
                </span>
              </div>
            ) : (
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Fokus Perbaikan ({selectedMonth}):</strong> Terdapat{' '}
                  <span className="font-mono font-bold">{underTargetIssues.length}</span> metrik STO
                  di bawah 100% target (terbanyak pada{' '}
                  {underTargetIssues
                    .slice(0, 3)
                    .map((u) => `${u.saCode} ${u.indicatorName}: ${u.realDisplay}%`)
                    .join('; ')}
                  {underTargetIssues.length > 3 ? '; ...' : ''}).
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===================================================================
          3. SOFT GRAY & CHARCOAL TABLE (PERFORMANSI WISA BRANCH MADIUN)
         =================================================================== */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
        {/* Table Filter & Legend Bar */}
        <div className="px-5 py-3.5 bg-slate-700 text-slate-50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5">
              <FileSpreadsheet className="w-4 h-4 text-slate-200 shrink-0" />
              <h3 className="text-sm font-bold tracking-wide text-white">
                PERFORMANSI WISA BRANCH MADIUN — BULAN {dataset.month} (RANGE {dataset.range})
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-200 font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-rose-100 border border-rose-300 inline-block" />
              <span>ACH &lt; 100% (Di Bawah Target)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-200 border border-slate-400 inline-block" />
              <span>Subtotal SA &amp; DISTRIC</span>
            </span>
          </div>
        </div>

        {/* Secondary Table Filter Toolbar */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Row Type Filter */}
            <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setRowTypeFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  rowTypeFilter === 'ALL'
                    ? 'bg-slate-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua Baris ({dataset.rows.length})
              </button>
              <button
                type="button"
                onClick={() => setRowTypeFilter('SA_ONLY')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  rowTypeFilter === 'SA_ONLY'
                    ? 'bg-slate-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Rekap 7 SA + Distric (8)
              </button>
              <button
                type="button"
                onClick={() => setRowTypeFilter('STO_ONLY')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  rowTypeFilter === 'STO_ONLY'
                    ? 'bg-slate-700 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hanya STO (38)
              </button>
            </div>

            {/* Sektor Filter */}
            <select
              value={selectedSektorFilter}
              onChange={(e) => setSelectedSektorFilter(e.target.value)}
              aria-label="Filter Sektor WISA"
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400/25 cursor-pointer"
            >
              <option value="ALL">Semua Sektor ({availableSektorNames.length})</option>
              {availableSektorNames.map((sek) => (
                <option key={sek} value={sek}>
                  Sektor {sek}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari Sektor / STO (mis. KDI, SMO)..."
                className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-400/25"
              />
            </div>
            <span className="text-xs font-mono text-slate-500 whitespace-nowrap">
              {filteredTableRows.length} baris
            </span>
          </div>
        </div>

        {/* Soft Professional Gray & Dark-Gray Table Grid */}
        <div className="overflow-x-auto max-h-[720px]">
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-20 shadow-xs">
              {/* ROW 1: GROUP HEADER (ASR, FFM) */}
              <tr className="text-slate-50 text-[11px] font-bold uppercase tracking-wider text-center">
                <th
                  rowSpan={4}
                  className="sticky left-0 z-30 bg-slate-700 px-3 py-2 border-r border-b border-slate-600/80 min-w-[125px] text-left align-bottom"
                >
                  SEKTOR
                </th>
                <th
                  rowSpan={4}
                  className="sticky left-[125px] z-30 bg-slate-700 px-2.5 py-2 border-r border-b border-slate-600/80 min-w-[134px] text-center align-bottom"
                >
                  <div className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
                    <span>SA</span>
                    <button
                      type="button"
                      onClick={toggleAllSasCollapse}
                      title={
                        isHeaderCollapsed
                          ? 'Tampilkan semua STO di bawah tiap SA'
                          : 'Sembunyikan semua STO di bawah tiap SA'
                      }
                      aria-label={
                        isHeaderCollapsed
                          ? 'Tampilkan semua STO di bawah tiap SA'
                          : 'Sembunyikan semua STO di bawah tiap SA'
                      }
                      aria-expanded={!isHeaderCollapsed}
                      className="p-0.5 rounded hover:bg-white/15 text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                      {isHeaderCollapsed ? (
                        <ChevronRight className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </th>
                <th
                  colSpan={14}
                  className="bg-slate-700 text-slate-100 px-3 py-1.5 border-r border-b border-slate-600/80 tracking-widest"
                >
                  ASR
                </th>
                <th
                  colSpan={6}
                  className="bg-slate-600 text-slate-100 px-3 py-1.5 border-b border-slate-500/80 tracking-widest"
                >
                  FFM
                </th>
              </tr>

              {/* ROW 2: 10 INDICATOR NAMES */}
              <tr className="text-slate-50 text-[10px] font-semibold text-center">
                {dataset.indicators.map((ind) => (
                  <th
                    key={ind.code}
                    colSpan={2}
                    className={`px-2 py-1.5 border-r border-b min-w-[132px] leading-tight ${
                      ind.category === 'ASR'
                        ? 'bg-slate-600 border-slate-500/80'
                        : 'bg-slate-500 border-slate-400/80'
                    }`}
                  >
                    {ind.name}
                  </th>
                ))}
              </tr>

              {/* ROW 3: TARGET VALUES */}
              <tr className="text-slate-800 text-[11px] font-bold font-mono text-center">
                {dataset.indicators.map((ind) => (
                  <th
                    key={`target-${ind.code}`}
                    colSpan={2}
                    className="px-2 py-1 border-r border-b bg-slate-200 border-slate-300"
                  >
                    {ind.targetDisplay}
                  </th>
                ))}
              </tr>

              {/* ROW 4: REAL / ACH SUB-COLUMNS */}
              <tr className="text-slate-600 text-[10px] font-bold text-center">
                {dataset.indicators.map((ind) => (
                  <React.Fragment key={`sub-${ind.code}`}>
                    <th className="px-2 py-1 border-r border-b min-w-[64px] bg-slate-100 border-slate-200">
                      REAL
                    </th>
                    <th className="px-2 py-1 border-r border-b min-w-[68px] bg-slate-100 border-slate-200">
                      ACH
                    </th>
                  </React.Fragment>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {filteredTableRows.length === 0 ? (
                <tr>
                  <td colSpan={22} className="py-10 px-4 text-center text-xs text-slate-500">
                    Tidak ada baris data KPI-WISA yang sesuai dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                filteredTableRows.map((row) => {
                  const isSa = row.rowType === 'sa';
                  const isDistric = row.rowType === 'distric';
                  const isSaCollapsed =
                    isSa && (rowTypeFilter === 'SA_ONLY' || Boolean(collapsedSas[row.saCode]));
                  const saStoCount = stoCountBySa[row.saCode] || 0;

                  const rowBgClass = isDistric
                    ? 'bg-slate-200 font-bold text-slate-900'
                    : isSa
                    ? 'bg-slate-100 font-bold text-slate-800'
                    : 'bg-white hover:bg-slate-50/90';

                  const stickyBgClass = isDistric
                    ? 'bg-slate-200 text-slate-900 font-bold'
                    : isSa
                    ? 'bg-slate-100 text-slate-800 font-bold'
                    : 'bg-white text-slate-800';

                  return (
                    <tr key={row.id} className={`${rowBgClass} transition-colors`}>
                      {/* Col B: SEKTOR */}
                      <td
                        className={`sticky left-0 z-10 px-3 py-1.5 text-[11px] border-r border-slate-200 whitespace-nowrap ${stickyBgClass}`}
                      >
                        {isDistric ? (
                          'TOTAL BRANCH'
                        ) : isSa ? (
                          isSaCollapsed ? (
                            <span className="text-[10px] font-medium text-slate-500">
                              {saStoCount} STO tersembunyi
                            </span>
                          ) : (
                            ''
                          )
                        ) : (
                          row.sektor
                        )}
                      </td>

                      {/* Col C: SA / STO CODE */}
                      <td
                        className={`sticky left-[125px] z-10 px-2.5 py-1.5 text-[11px] text-center font-mono border-r border-slate-200 whitespace-nowrap ${stickyBgClass}`}
                      >
                        {isSa ? (
                          <button
                            type="button"
                            onClick={() => toggleSaCollapse(row.saCode)}
                            title={
                              isSaCollapsed
                                ? `Tampilkan ${saStoCount} STO di SA ${row.saCode}`
                                : `Sembunyikan ${saStoCount} STO di SA ${row.saCode}`
                            }
                            aria-label={
                              isSaCollapsed
                                ? `Tampilkan STO SA ${row.saCode}`
                                : `Sembunyikan STO SA ${row.saCode}`
                            }
                            aria-expanded={!isSaCollapsed}
                            className="inline-flex items-center justify-center gap-1 w-full hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <span>{row.saCode}</span>
                            {isSaCollapsed ? (
                              <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                            )}
                          </button>
                        ) : (
                          row.saCode
                        )}
                      </td>

                      {/* 10 Indicators x 2 Columns (REAL, ACH) */}
                      {dataset.indicators.map((ind, idx) =>
                        renderMetricCells(
                          row[ind.code],
                          row.rowType,
                          `${row.id}-${idx + 1}`,
                          row.serviceArea || row.saCode,
                          row.sektor || (row.rowType === 'distric' ? 'TOTAL BRANCH' : `SUBTOTAL ${row.saCode}`),
                          ind.name,
                          ind.code,
                          ind.targetDisplay
                        )
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ===================================================================
          4. IMAGE MODAL FOR VIEWING ORIGINAL SPREADSHEET TABLE SNAPSHOT
         =================================================================== */}
      {isImageModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold">
                  Snapshot Asli Google Sheets — KPI-WISA Bulan {dataset.month} ({dataset.range})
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
                  src={dataset.imageUrl}
                  alt={`Tabel Asli KPI-WISA ${dataset.month}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImageSrcError(true)}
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
          5. AI EVALUATION MODAL
         =================================================================== */}
      <AIEvaluationModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        tableName={`KPI-WISA Branch Madiun — Bulan ${dataset.month} (${dataset.range})`}
        dashboardContext="Performansi Assurance - KPI WISA (ASR: Assurance Guarantee, Service Availability, TTRC Diamond/Platinum/Gold/Reg/Manja; FFM: TTIC 3x24 Jam, FFG IH, TTR FFG IH)"
        filterContext={{
          Bulan: dataset.month,
          Range: dataset.range,
          ServiceArea: selectedSaFilter,
          Sektor: selectedSektorFilter,
        }}
        summaryMetrics={{
          AvgAchievement: `${formatNum(activeSummaryRow.avgAch)}%`,
          IndikatorComply: `${activeSummaryRow.complyCount}/10`,
          AssuranceGuarantee: activeSummaryRow.assuranceGuarantee.realDisplay,
          ServiceAvailability: activeSummaryRow.serviceAvailability.realDisplay,
          Ttrc12JamGold: activeSummaryRow.ttrc12JamGold.realDisplay,
          Ttic3x24Jam: activeSummaryRow.ttic3x24Jam.realDisplay,
          FfgIh: activeSummaryRow.ffgIh.realDisplay,
          TtrFfgIh: activeSummaryRow.ttrFfgIh.realDisplay,
          StoComply100: `${fullComplyStoScoped}/${scopedStoRows.length}`,
        }}
        sampleRows={filteredTableRows.slice(0, 15).map((r) => ({
          Sektor: r.sektor || (r.rowType === 'distric' ? 'DISTRIC' : 'SUBTOTAL SA'),
          SA: r.saCode,
          AssGuarantee: r.assuranceGuarantee.realDisplay,
          SvcAvail: r.serviceAvailability.realDisplay,
          Ttrc12J: r.ttrc12JamGold.realDisplay,
          Ttic3x24: r.ttic3x24Jam.realDisplay,
          FfgIh: r.ffgIh.realDisplay,
          TtrFfg: r.ttrFfgIh.realDisplay,
          AvgAch: `${formatNum(r.avgAch)}%`,
        }))}
        promptNote="Evaluasi performa Assurance & FFM pada KPI-WISA Branch Madiun per Service Area dan STO, identifikasi indikator di bawah target 100%, serta berikan rekomendasi aksi operasional."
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
