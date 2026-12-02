import React, { useState, useEffect, useMemo } from 'react';
import {
  Award,
  Calendar,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  RefreshCw,
  Search,
  Maximize2,
  CheckCircle2,
  AlertTriangle,
  Eye,
  FileSpreadsheet,
  Layers,
  TrendingUp,
  TrendingDown,
  Table,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  MapPin,
  BarChart3,
  Star,
  ShieldCheck,
  Filter,
  X,
  Activity,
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
} from 'recharts';
import {
  PiLatenMonth,
  PiLatenMonthDataset,
  PiLatenRow,
  PiLatenIndicatorSpec,
  PiLatenMetricPair,
} from '../types/kpiPiLaten';
import {
  PI_LATEN_DATASETS,
  PI_LATEN_INDICATORS,
  PI_LATEN_MONTH_OPTIONS,
  PI_LATEN_SPREADSHEET_CONFIG,
} from '../data/kpiPiLatenDatabase';
import { fetchKpiPiLatenData } from '../lib/kpiPiLatenService';
import AIEvaluationModal, { AIEvaluationButton } from './AIEvaluationModal';
import KpiReasonModal from './KpiReasonModal';
import { useKpiReasons } from '../lib/useKpiReasons';
import { KpiCellContext } from '../lib/kpiReasonService';

type PiLatenSubMenu = 'matrix' | 'evaluasi_sa' | 'evaluasi_sektor' | 'trend_bulanan';

function getPreviousMonth(month: PiLatenMonth): PiLatenMonth | null {
  if (month === 'NOVEMBER') return 'OKTOBER';
  if (month === 'OKTOBER') return 'SEPTEMBER';
  if (month === 'SEPTEMBER') return 'AGUSTUS';
  if (month === 'AGUSTUS') return 'JULI';
  return null;
}

function formatNum(n: number, decimals: number = 2): string {
  return n.toFixed(decimals).replace('.', ',');
}

export default function KpiPiLatenDashboard() {
  // 1. Month Filter State
  const [selectedMonth, setSelectedMonth] = useState<PiLatenMonth>('NOVEMBER');
  const [dataset, setDataset] = useState<PiLatenMonthDataset>(() => PI_LATEN_DATASETS.NOVEMBER);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [syncTimestamp, setSyncTimestamp] = useState<string>('09:00:00');

  // 2. Sub-Menu State
  const [activeSubMenu, setActiveSubMenu] = useState<PiLatenSubMenu>('matrix');

  // 3. Matrix Table Filters
  const [rowTypeFilter, setRowTypeFilter] = useState<'ALL' | 'SA_ONLY' | 'STO_ONLY'>('ALL');
  const [selectedSaFilter, setSelectedSaFilter] = useState<string>('ALL');
  const [selectedStoCodeFilter, setSelectedStoCodeFilter] = useState<string>('ALL');
  const [selectedSektorFilter, setSelectedSektorFilter] = useState<string>('ALL');
  const [selectedKelasFilter, setSelectedKelasFilter] = useState<'ALL' | 'PLATINUM' | 'GOLD'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // 4. Evaluasi Sektor Filters
  const [sektorSaFilter, setSektorSaFilter] = useState<string>('ALL');
  const [sektorStatusFilter, setSektorStatusFilter] = useState<'ALL' | 'UNDER_ONLY' | 'PLATINUM_ONLY'>('ALL');

  // 5. Trend Filters
  const [trendLevel, setTrendLevel] = useState<'SA' | 'SEKTOR' | 'STO'>('SA');
  const [trendSelectedSa, setTrendSelectedSa] = useState<string>('DISTRIC');

  // 6. Image Viewer & AI Modal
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

    fetchKpiPiLatenData(selectedMonth).then((res) => {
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
    const res = await fetchKpiPiLatenData(selectedMonth);
    setDataset(res.data);
    setSyncTimestamp(res.timestamp);
    setIsLoading(false);
  };

  // Previous month dataset for MoM comparison
  const prevMonthKey = getPreviousMonth(selectedMonth);
  const prevDataset = prevMonthKey ? PI_LATEN_DATASETS[prevMonthKey] : null;

  // Service Area list (7 SA)
  const serviceAreaNames = useMemo(() => {
    return dataset.saRows.map((r) => r.saCode);
  }, [dataset]);

  // Distinct Sektor list (filtered by selectedSaFilter)
  const availableSektorNames = useMemo(() => {
    const rows =
      selectedSaFilter === 'ALL'
        ? dataset.stoRows
        : dataset.stoRows.filter((r) => r.serviceArea === selectedSaFilter);
    return Array.from(new Set(rows.map((r) => r.sektor)));
  }, [dataset, selectedSaFilter]);

  // Distinct SA/STO codes in Column C (filtered by selectedSaFilter & selectedSektorFilter)
  const availableStoCodes = useMemo(() => {
    return dataset.stoRows.filter((r) => {
      if (selectedSaFilter !== 'ALL' && r.serviceArea !== selectedSaFilter) return false;
      if (selectedSektorFilter !== 'ALL' && r.sektor !== selectedSektorFilter) return false;
      return true;
    });
  }, [dataset, selectedSaFilter, selectedSektorFilter]);

  // Filtered rows for Matrix Table
  const filteredMatrixRows = useMemo(() => {
    return dataset.rows.filter((r) => {
      if (rowTypeFilter === 'SA_ONLY' && r.rowType !== 'sa' && r.rowType !== 'distric') return false;
      if (rowTypeFilter === 'STO_ONLY' && r.rowType !== 'sto') return false;
      if (selectedSaFilter !== 'ALL' && r.serviceArea !== selectedSaFilter && r.rowType !== 'distric') {
        return false;
      }
      if (selectedSektorFilter !== 'ALL' && r.sektor !== selectedSektorFilter) {
        return false;
      }
      if (selectedStoCodeFilter !== 'ALL' && r.saCode !== selectedStoCodeFilter) {
        return false;
      }
      if (selectedKelasFilter !== 'ALL' && r.kelasPi !== selectedKelasFilter) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchSektor = r.sektor.toLowerCase().includes(q);
        const matchSaCode = r.saCode.toLowerCase().includes(q);
        const matchParentSa = r.serviceArea.toLowerCase().includes(q);
        if (!matchSektor && !matchSaCode && !matchParentSa) return false;
      }
      return true;
    });
  }, [
    dataset,
    rowTypeFilter,
    selectedSaFilter,
    selectedSektorFilter,
    selectedStoCodeFilter,
    selectedKelasFilter,
    searchQuery,
  ]);

  // Aggregated 16 Sektor Summary for Evaluasi Sektor tab
  const sektorEvaluations = useMemo(() => {
    const map = new Map<
      string,
      {
        sektor: string;
        serviceArea: string;
        stos: PiLatenRow[];
        prevStos: PiLatenRow[];
      }
    >();

    dataset.stoRows.forEach((row) => {
      const key = `${row.serviceArea}__${row.sektor}`;
      if (!map.has(key)) {
        map.set(key, {
          sektor: row.sektor,
          serviceArea: row.serviceArea,
          stos: [],
          prevStos: [],
        });
      }
      map.get(key)!.stos.push(row);
    });

    if (prevDataset) {
      prevDataset.stoRows.forEach((row) => {
        const key = `${row.serviceArea}__${row.sektor}`;
        if (map.has(key)) {
          map.get(key)!.prevStos.push(row);
        }
      });
    }

    return Array.from(map.values()).map((grp) => {
      const count = grp.stos.length || 1;
      const avgTtr36 = grp.stos.reduce((s, r) => s + r.ttrComply36h.real, 0) / count;
      const avgTti = grp.stos.reduce((s, r) => s + r.ttiCompliance.real, 0) / count;
      const avgFfg = grp.stos.reduce((s, r) => s + r.ttrFfgCompliance.real, 0) / count;
      const avgPsRe = grp.stos.reduce((s, r) => s + r.psReRatio.real, 0) / count;
      const avgAch = grp.stos.reduce((s, r) => s + r.avgAch, 0) / count;
      const avgStar = grp.stos.reduce((s, r) => s + r.star, 0) / count;
      const platinumCount = grp.stos.filter((r) => r.kelasPi === 'PLATINUM').length;
      const goldCount = grp.stos.filter((r) => r.kelasPi === 'GOLD').length;

      const prevCount = grp.prevStos.length || 1;
      const prevAvgAch =
        grp.prevStos.length > 0
          ? grp.prevStos.reduce((s, r) => s + r.avgAch, 0) / prevCount
          : avgAch;
      const deltaAch = Number((avgAch - prevAvgAch).toFixed(2));

      // Identify under-target indicators in this sector
      const underIssues: { sto: string; indicator: string; real: number; target: number; ach: number }[] = [];
      grp.stos.forEach((sto) => {
        PI_LATEN_INDICATORS.forEach((ind) => {
          const metric = sto[ind.code] as PiLatenMetricPair;
          if (metric.ach < 100) {
            underIssues.push({
              sto: sto.saCode,
              indicator: ind.name,
              real: metric.real,
              target: ind.target,
              ach: metric.ach,
            });
          }
        });
      });

      return {
        sektor: grp.sektor,
        serviceArea: grp.serviceArea,
        stoCodes: grp.stos.map((s) => s.saCode).join(', '),
        stoCount: grp.stos.length,
        platinumCount,
        goldCount,
        avgTtr36: Number(avgTtr36.toFixed(2)),
        avgTti: Number(avgTti.toFixed(2)),
        avgFfg: Number(avgFfg.toFixed(2)),
        avgPsRe: Number(avgPsRe.toFixed(2)),
        avgAch: Number(avgAch.toFixed(2)),
        prevAvgAch: Number(prevAvgAch.toFixed(2)),
        deltaAch,
        avgStar: Number(avgStar.toFixed(1)),
        kelasDominan: goldCount === 0 ? 'PLATINUM' : 'GOLD',
        underIssues,
        stos: grp.stos,
      };
    });
  }, [dataset, prevDataset]);

  const filteredSektorEvaluations = useMemo(() => {
    return sektorEvaluations.filter((s) => {
      if (sektorSaFilter !== 'ALL' && s.serviceArea !== sektorSaFilter) return false;
      if (sektorStatusFilter === 'UNDER_ONLY' && s.underIssues.length === 0) return false;
      if (sektorStatusFilter === 'PLATINUM_ONLY' && s.underIssues.length > 0) return false;
      return true;
    });
  }, [sektorEvaluations, sektorSaFilter, sektorStatusFilter]);

  const sortedFilteredSektorEvaluations = useMemo(() => {
    return [...filteredSektorEvaluations].sort((a, b) => b.avgAch - a.avgAch);
  }, [filteredSektorEvaluations]);

  const top3Sektors = useMemo(() => {
    return [...sektorEvaluations]
      .sort((a, b) => b.avgAch - a.avgAch || b.avgStar - a.avgStar)
      .slice(0, 3);
  }, [sektorEvaluations]);

  // Evaluation per Service Area (7 SA) with previous month comparison
  const saEvaluations = useMemo(() => {
    return dataset.saRows.map((saRow) => {
      const prevSaRow = prevDataset?.saRows.find((r) => r.saCode === saRow.saCode) || null;
      const childStos = dataset.stoRows.filter((r) => r.serviceArea === saRow.saCode);
      const prevChildStos = prevDataset?.stoRows.filter((r) => r.serviceArea === saRow.saCode) || [];

      const platStos = childStos.filter((s) => s.kelasPi === 'PLATINUM').length;
      const goldStos = childStos.filter((s) => s.kelasPi === 'GOLD').length;
      const prevPlatStos = prevChildStos.filter((s) => s.kelasPi === 'PLATINUM').length;

      // Collect any under-target indicators in the SA row or its child STOs
      const underTargetStos: { sto: string; sektor: string; indName: string; real: string; ach: string; target: string }[] = [];
      childStos.forEach((sto) => {
        PI_LATEN_INDICATORS.forEach((ind) => {
          const m = sto[ind.code] as PiLatenMetricPair;
          if (m.ach < 100) {
            underTargetStos.push({
              sto: sto.saCode,
              sektor: sto.sektor,
              indName: ind.shortName,
              real: m.realDisplay,
              ach: m.achDisplay,
              target: ind.targetDisplay,
            });
          }
        });
      });

      const deltaAvgAch = prevSaRow ? Number((saRow.avgAch - prevSaRow.avgAch).toFixed(2)) : 0;
      const deltaTti = prevSaRow
        ? Number((saRow.ttiCompliance.real - prevSaRow.ttiCompliance.real).toFixed(2))
        : 0;
      const deltaFfg = prevSaRow
        ? Number((saRow.ttrFfgCompliance.real - prevSaRow.ttrFfgCompliance.real).toFixed(2))
        : 0;
      const deltaPsRe = prevSaRow
        ? Number((saRow.psReRatio.real - prevSaRow.psReRatio.real).toFixed(2))
        : 0;

      return {
        saCode: saRow.saCode,
        saRow,
        prevSaRow,
        childStos,
        platStos,
        goldStos,
        prevPlatStos,
        underTargetStos,
        deltaAvgAch,
        deltaTti,
        deltaFfg,
        deltaPsRe,
      };
    });
  }, [dataset, prevDataset]);

  // 5-Month Historical Trend Data (Juli -> Agustus -> September -> Oktober -> November)
  const threeMonthTrendChartData = useMemo(() => {
    const monthsOrder: PiLatenMonth[] = ['JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER'];
    const monthLabelMap: Record<PiLatenMonth, string> = {
      JULI: 'Juli (B80:N117)',
      AGUSTUS: 'Agustus (B41:N78)',
      SEPTEMBER: 'September (B2:N39)',
      OKTOBER: 'Oktober (B120:N157)',
      NOVEMBER: 'November (B159:N196)',
    };
    return monthsOrder.map((m) => {
      const ds = PI_LATEN_DATASETS[m];
      const targetRow =
        trendSelectedSa === 'DISTRIC'
          ? ds.districRow
          : ds.saRows.find((r) => r.saCode === trendSelectedSa) || ds.districRow;

      return {
        month: m,
        monthShort: monthLabelMap[m],
        avgAch: targetRow.avgAch,
        avgReal: targetRow.avgReal,
        ttr36Real: targetRow.ttrComply36h.real,
        ttiReal: targetRow.ttiCompliance.real,
        ttiAch: targetRow.ttiCompliance.ach,
        ffgReal: targetRow.ttrFfgCompliance.real,
        ffgAch: targetRow.ttrFfgCompliance.ach,
        psReReal: targetRow.psReRatio.real,
        psReAch: targetRow.psReRatio.ach,
        star: targetRow.star,
        kelasPi: targetRow.kelasPi,
        platinumStoCount:
          trendSelectedSa === 'DISTRIC'
            ? ds.summary.platinumStoCount
            : ds.stoRows.filter((s) => s.serviceArea === trendSelectedSa && s.kelasPi === 'PLATINUM').length,
      };
    });
  }, [trendSelectedSa]);

  // Multi-month comparison rows for SA / Sektor / STO
  const multiMonthComparisonRows = useMemo(() => {
    const jul = PI_LATEN_DATASETS.JULI;
    const agu = PI_LATEN_DATASETS.AGUSTUS;
    const sep = PI_LATEN_DATASETS.SEPTEMBER;
    const okt = PI_LATEN_DATASETS.OKTOBER;
    const nov = PI_LATEN_DATASETS.NOVEMBER;

    if (trendLevel === 'SA') {
      const saList = [...nov.saRows, nov.districRow];
      return saList.map((novRow) => {
        const oktRow =
          novRow.rowType === 'distric'
            ? okt.districRow
            : okt.saRows.find((r) => r.saCode === novRow.saCode) || novRow;
        const sepRow =
          novRow.rowType === 'distric'
            ? sep.districRow
            : sep.saRows.find((r) => r.saCode === novRow.saCode) || novRow;
        const aguRow =
          novRow.rowType === 'distric'
            ? agu.districRow
            : agu.saRows.find((r) => r.saCode === novRow.saCode) || novRow;
        const julRow =
          novRow.rowType === 'distric'
            ? jul.districRow
            : jul.saRows.find((r) => r.saCode === novRow.saCode) || novRow;

        return {
          key: novRow.saCode,
          label: novRow.rowType === 'distric' ? 'TOTAL DISTRIC (BRANCH)' : `SA ${novRow.saCode}`,
          subLabel: novRow.rowType === 'distric' ? '38 STO · 7 SA' : 'Service Area Subtotal',
          isDistric: novRow.rowType === 'distric',
          jul: julRow,
          agu: aguRow,
          sep: sepRow,
          okt: oktRow,
          nov: novRow,
          deltaAguVsJul: Number((aguRow.avgAch - julRow.avgAch).toFixed(2)),
          deltaSepVsAgu: Number((sepRow.avgAch - aguRow.avgAch).toFixed(2)),
          deltaOktVsSep: Number((oktRow.avgAch - sepRow.avgAch).toFixed(2)),
          deltaNovVsOkt: Number((novRow.avgAch - oktRow.avgAch).toFixed(2)),
          deltaTtiMom: Number((novRow.ttiCompliance.real - oktRow.ttiCompliance.real).toFixed(2)),
          deltaFfgMom: Number((novRow.ttrFfgCompliance.real - oktRow.ttrFfgCompliance.real).toFixed(2)),
          deltaPsReMom: Number((novRow.psReRatio.real - oktRow.psReRatio.real).toFixed(2)),
        };
      });
    }

    // STO level
    return nov.stoRows.map((novRow, idx) => {
      const oktRow = okt.stoRows[idx] || novRow;
      const sepRow = sep.stoRows[idx] || novRow;
      const aguRow = agu.stoRows[idx] || novRow;
      const julRow = jul.stoRows[idx] || novRow;
      return {
        key: `${novRow.sektor}-${novRow.saCode}`,
        label: `STO ${novRow.saCode}`,
        subLabel: `Sektor ${novRow.sektor} · SA ${novRow.serviceArea}`,
        isDistric: false,
        jul: julRow,
        agu: aguRow,
        sep: sepRow,
        okt: oktRow,
        nov: novRow,
        deltaAguVsJul: Number((aguRow.avgAch - julRow.avgAch).toFixed(2)),
        deltaSepVsAgu: Number((sepRow.avgAch - aguRow.avgAch).toFixed(2)),
        deltaOktVsSep: Number((oktRow.avgAch - sepRow.avgAch).toFixed(2)),
        deltaNovVsOkt: Number((novRow.avgAch - oktRow.avgAch).toFixed(2)),
        deltaTtiMom: Number((novRow.ttiCompliance.real - oktRow.ttiCompliance.real).toFixed(2)),
        deltaFfgMom: Number((novRow.ttrFfgCompliance.real - oktRow.ttrFfgCompliance.real).toFixed(2)),
        deltaPsReMom: Number((novRow.psReRatio.real - oktRow.psReRatio.real).toFixed(2)),
      };
    });
  }, [trendLevel]);

  // Export CSV handler
  const handleExportCsv = () => {
    const headers = [
      'SEKTOR',
      'SA',
      ...PI_LATEN_INDICATORS.flatMap((ind) => [`${ind.name} REAL`, `${ind.name} ACH`]),
      'STAR',
      'KELAS PI',
    ];

    const csvRows = dataset.rows.map((r) => [
      `"${r.sektor}"`,
      `"${r.saCode}"`,
      r.assuranceGuaranteeHsi.realDisplay,
      r.assuranceGuaranteeHsi.achDisplay,
      r.minStockNteEbis.realDisplay,
      r.minStockNteEbis.achDisplay,
      r.underspecDatin.realDisplay,
      r.underspecDatin.achDisplay,
      r.ttrK3Datin72h.realDisplay,
      r.ttrK3Datin72h.achDisplay,
      r.ttdWifi.realDisplay,
      r.ttdWifi.achDisplay,
      r.mttriPremium.realDisplay,
      r.mttriPremium.achDisplay,
      r.mttriCritical.realDisplay,
      r.mttriCritical.achDisplay,
      r.latencyRanToCore.realDisplay,
      r.latencyRanToCore.achDisplay,
      r.ttrComply36h.realDisplay,
      r.ttrComply36h.achDisplay,
      r.ttiCompliance.realDisplay,
      r.ttiCompliance.achDisplay,
      r.ttrFfgCompliance.realDisplay,
      r.ttrFfgCompliance.achDisplay,
      r.psReRatio.realDisplay,
      r.psReRatio.achDisplay,
      r.star,
      r.kelasPi,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(';'), ...csvRows.map((e) => e.join(';'))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `KPI_PI_LATEN_${selectedMonth}_${dataset.range.replace(':', '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper to render Real & Ach cells with soft professional conditional coloring
  const renderMetricCells = (
    pair: PiLatenMetricPair,
    isSaOrDistric: boolean,
    keyPrefix: string,
    serviceArea: string,
    sektorLabel: string,
    indicatorName: string,
    indicatorCode: string,
    targetDisplay: string
  ) => {
    const isUnder = pair.ach < 100;
    const realCtx: KpiCellContext = {
      sourcePage: 'KPI PI LATEN',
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
      sourcePage: 'KPI PI LATEN',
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
              : isSaOrDistric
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
              : isSaOrDistric
              ? 'font-bold text-slate-900 bg-slate-200/40 hover:bg-slate-200/80'
              : 'text-slate-600 bg-slate-50/60 hover:bg-slate-200/60'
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

  const districMomAch = prevDataset
    ? Number((dataset.districRow.avgAch - prevDataset.districRow.avgAch).toFixed(2))
    : 0;
  const districMomPlatSto = prevDataset
    ? dataset.summary.platinumStoCount - prevDataset.summary.platinumStoCount
    : 0;

  return (
    <div className="space-y-6" id="kpi-pi-laten-dashboard">
      {/* 1. TOP CONTROL & FILTER HEADER */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-red-600">Performansi Assurance</span>
              <span aria-hidden="true">·</span>
              <span>Sheet: {PI_LATEN_SPREADSHEET_CONFIG.sheetName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Range Aktif: {dataset.range}</span>
              <span aria-hidden="true">·</span>
              <span>Sync: {syncTimestamp}</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              KPI PI Laten — {dataset.monthLabel}
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              Spreadsheet ID: {PI_LATEN_SPREADSHEET_CONFIG.spreadsheetId} · GID: {PI_LATEN_SPREADSHEET_CONFIG.gid}
            </p>
          </div>

          {/* Interactive Month Filter + Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Month Filter Dropdown */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-xl transition-colors focus-within:ring-2 focus-within:ring-red-500/20 focus-within:border-red-400">
              <Calendar className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <label
                htmlFor="pi-laten-month-select"
                className="text-xs font-semibold text-slate-500 whitespace-nowrap"
              >
                Bulan:
              </label>
              <select
                id="pi-laten-month-select"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value as PiLatenMonth)}
                aria-label="Filter Bulan PI Laten"
                className="bg-transparent text-xs font-bold text-slate-900 pr-1 py-0.5 focus:outline-none cursor-pointer"
              >
                {PI_LATEN_MONTH_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.value} ({opt.range})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setIsImageModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              title="Lihat Gambar Tabel Asli dari Google Sheets"
            >
              <Eye className="w-3.5 h-3.5 text-red-600" />
              <span>Gambar Tabel Asli</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              title="Unduh Data Tabel PI Laten ke CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Export CSV</span>
            </button>

            <a
              href={PI_LATEN_SPREADSHEET_CONFIG.editUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
              <span>Buka Sheet</span>
            </a>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Sinkron...' : 'Sinkronkan'}</span>
            </button>

            <AIEvaluationButton
              onClick={() => setIsAiModalOpen(true)}
            />
          </div>
        </div>

        {/* 2. EXECUTIVE SUMMARY STRIP */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-100">
          {/* Card 1: Distric Overall Star & Kelas PI */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Performa Distric ({dataset.month})</span>
              <Award className="w-4 h-4 text-red-600" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {dataset.summary.districStar} ★ {dataset.summary.districKelasPi}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-600">
              <span className="font-mono tabular-nums font-semibold">
                Avg Ach: {formatNum(dataset.summary.districAvgAch)}%
              </span>
              {prevDataset && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center font-mono tabular-nums font-semibold ${
                      districMomAch >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {districMomAch >= 0 ? '+' : ''}
                    {formatNum(districMomAch)}% vs {prevDataset.month}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Card 2: Evaluasi 7 Service Area (SA) */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Klasifikasi 7 Service Area (SA)</span>
              <Building2 className="w-4 h-4 text-slate-700" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
                {dataset.summary.platinumSaCount} Platinum
              </span>
              <span className="text-slate-400">/</span>
              <span className="text-lg font-bold font-mono tabular-nums text-amber-600">
                {dataset.summary.goldSaCount} Gold
              </span>
            </div>
            <div className="mt-1.5 text-xs text-slate-600">
              <span>Top SA: </span>
              <strong className="text-slate-900">{dataset.summary.topSaName}</strong>
              <span className="font-mono tabular-nums"> ({formatNum(dataset.summary.topSaAch)}%)</span>
            </div>
          </div>

          {/* Card 3: Klasifikasi 38 STO / 16 Sektor */}
          <div className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Klasifikasi 38 STO (16 Sektor)</span>
              <MapPin className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                {dataset.summary.platinumStoCount}
              </span>
              <span className="text-xs text-slate-500">STO Platinum (12★)</span>
              <span aria-hidden="true">·</span>
              <span className="text-sm font-bold font-mono tabular-nums text-amber-600">
                {dataset.summary.goldStoCount} Gold
              </span>
            </div>
            <div className="mt-1.5 text-xs text-slate-600">
              <span className="font-mono tabular-nums">
                {formatNum((dataset.summary.platinumStoCount / dataset.summary.totalSto) * 100, 1)}% STO
                meraih 12 Star penuh
              </span>
              {prevDataset && (
                <span
                  className={`ml-1.5 font-mono font-semibold ${
                    districMomPlatSto >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  ({districMomPlatSto >= 0 ? '+' : ''}
                  {districMomPlatSto} STO vs {prevDataset.month})
                </span>
              )}
            </div>
          </div>

          {/* Card 4: List Ranking 1, 2, 3 Sektor */}
          <div
            className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80 flex flex-col justify-between"
            id="pi-laten-top3-ranking-card"
          >
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Ranking Sektor (1–3)</span>
              <Trophy className="w-4 h-4 text-amber-600" />
            </div>

            <ol className="mt-2 space-y-1.5" aria-label="Daftar Ranking 1 sampai 3 Sektor PI Laten">
              {top3Sektors.length > 0 ? (
                top3Sektors.map((item, idx) => {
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
                      key={`${item.serviceArea}-${item.sektor}`}
                      title={`${item.sektor} (SA ${item.serviceArea}) — Avg Ach ${formatNum(item.avgAch)}%`}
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
                          {item.sektor}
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
              <span>Cakupan:</span>
              <span className="font-semibold text-slate-700">
                {sektorEvaluations.length} Sektor ({dataset.summary.totalSto} STO)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SUB-MENU NAVIGATION TABS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          <button
            type="button"
            onClick={() => setActiveSubMenu('matrix')}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubMenu === 'matrix'
                ? 'bg-red-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            id="pi-laten-submenu-matrix"
          >
            <Table className="w-4 h-4" />
            <span>1. Tabel Matriks PI LATEN ({dataset.range})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubMenu('evaluasi_sa')}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubMenu === 'evaluasi_sa'
                ? 'bg-red-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            id="pi-laten-submenu-evaluasi-sa"
          >
            <Building2 className="w-4 h-4" />
            <span>2. Evaluasi Per Service Area (7 SA)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubMenu('evaluasi_sektor')}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubMenu === 'evaluasi_sektor'
                ? 'bg-red-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            id="pi-laten-submenu-evaluasi-sektor"
          >
            <Layers className="w-4 h-4" />
            <span>3. Evaluasi Per Sektor & STO</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubMenu('trend_bulanan')}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubMenu === 'trend_bulanan'
                ? 'bg-red-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            id="pi-laten-submenu-trend"
          >
            <TrendingUp className="w-4 h-4" />
            <span>4. Trend Terhadap Bulan Sebelumnya (Jul – Nov)</span>
          </button>
        </div>

        <div className="px-3 py-1 text-xs text-slate-500 font-mono">
          Bulan Aktif: <strong className="text-slate-900">{dataset.month}</strong> ({dataset.range})
        </div>
      </div>

      {/* =====================================================================
          SUB-MENU 1: TABEL MATRIKS PI LATEN (REPLIKA PRESISI GAMBAR SPREADSHEET)
         ===================================================================== */}
      {activeSubMenu === 'matrix' && (
        <div className="space-y-6">
          {/* Filter Bar for Matrix */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* Row Type Filter */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setRowTypeFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    rowTypeFilter === 'ALL'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Semua Baris (46)
                </button>
                <button
                  type="button"
                  onClick={() => setRowTypeFilter('SA_ONLY')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    rowTypeFilter === 'SA_ONLY'
                      ? 'bg-white text-slate-900 shadow-2xs'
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
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Hanya STO / Sektor (38)
                </button>
              </div>

              {/* Service Area Dropdown */}
              <select
                value={selectedSaFilter}
                onChange={(e) => {
                  setSelectedSaFilter(e.target.value);
                  setSelectedSektorFilter('ALL');
                  setSelectedStoCodeFilter('ALL');
                }}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              >
                <option value="ALL">Semua Service Area (7 SA)</option>
                {serviceAreaNames.map((sa) => (
                  <option key={sa} value={sa}>
                    SA {sa}
                  </option>
                ))}
              </select>

              {/* Kelas PI Filter */}
              <select
                value={selectedKelasFilter}
                onChange={(e) => setSelectedKelasFilter(e.target.value as 'ALL' | 'PLATINUM' | 'GOLD')}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              >
                <option value="ALL">Semua Kelas PI (Platinum & Gold)</option>
                <option value="PLATINUM">Hanya PLATINUM (12 Star)</option>
                <option value="GOLD">Hanya GOLD (10–11 Star)</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari Sektor / STO (mis. KDI, SMO)..."
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                />
              </div>
            </div>
          </div>

          {/* Soft Professional Gray & Charcoal Matrix Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
            <div className="px-5 py-3.5 bg-slate-700 text-slate-50 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2.5">
                  <FileSpreadsheet className="w-4 h-4 text-slate-200 shrink-0" />
                  <h3 className="text-sm font-bold tracking-wide text-white">
                    TABEL PERFORMANSI KPI PI LATEN — BULAN {dataset.month} (RANGE {dataset.range})
                  </h3>
                </div>

                {/* Filter Dropdown SA di dalam Header Tabel */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-slate-600/80 border border-slate-500/80 rounded-lg px-2.5 py-1">
                    <Filter className="w-3.5 h-3.5 text-slate-200 shrink-0" />
                    <span className="text-[11px] font-semibold text-slate-200">Filter SA:</span>
                    <select
                      value={selectedSaFilter}
                      onChange={(e) => {
                        setSelectedSaFilter(e.target.value);
                        setSelectedSektorFilter('ALL');
                        setSelectedStoCodeFilter('ALL');
                      }}
                      className="bg-slate-700 text-white text-xs font-bold rounded px-2 py-0.5 border border-slate-500 focus:outline-none focus:border-slate-300 cursor-pointer"
                      id="table-inner-sa-dropdown"
                    >
                      <option value="ALL">Semua SA (7 Service Area)</option>
                      {serviceAreaNames.map((sa) => (
                        <option key={sa} value={sa}>
                          SA {sa}
                        </option>
                      ))}
                    </select>
                  </div>

                  {rowTypeFilter === 'STO_ONLY' && (
                    <>
                      <div className="flex items-center gap-1.5 bg-slate-600/80 border border-slate-500/80 rounded-lg px-2.5 py-1">
                        <span className="text-[11px] font-semibold text-slate-200">Sektor:</span>
                        <select
                          value={selectedSektorFilter}
                          onChange={(e) => {
                            setSelectedSektorFilter(e.target.value);
                            setSelectedStoCodeFilter('ALL');
                          }}
                          className="bg-slate-700 text-white text-xs font-bold rounded px-2 py-0.5 border border-slate-500 focus:outline-none focus:border-slate-300 cursor-pointer"
                          id="table-inner-sektor-dropdown"
                        >
                          <option value="ALL">Semua Sektor ({availableSektorNames.length})</option>
                          {availableSektorNames.map((sek) => (
                            <option key={sek} value={sek}>
                              {sek}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-1.5 bg-slate-600/80 border border-slate-500/80 rounded-lg px-2.5 py-1">
                        <span className="text-[11px] font-semibold text-slate-200">Kode SA/STO:</span>
                        <select
                          value={selectedStoCodeFilter}
                          onChange={(e) => setSelectedStoCodeFilter(e.target.value)}
                          className="bg-slate-700 text-white text-xs font-bold rounded px-2 py-0.5 border border-slate-500 focus:outline-none focus:border-slate-300 cursor-pointer"
                          id="table-inner-sto-dropdown"
                        >
                          <option value="ALL">Semua STO ({availableStoCodes.length})</option>
                          {availableStoCodes.map((sto) => (
                            <option key={sto.id} value={sto.saCode}>
                              {sto.saCode} ({sto.sektor})
                            </option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-slate-200 font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-rose-100 border border-rose-300 inline-block" />
                  <span>Achv &lt; 100% (Di Bawah Target)</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-slate-200 border border-slate-400 inline-block" />
                  <span>Subtotal SA &amp; Branch</span>
                </span>
              </div>
            </div>

            <div className="overflow-x-auto max-h-[720px]">
              <table className="w-full border-collapse text-left">
                <thead className="sticky top-0 z-20 shadow-xs">
                  {/* ROW 1: STREAM GROUP HEADER (EBIS, MBB, FBB) */}
                  <tr className="bg-slate-700 text-slate-50 text-[11px] font-bold uppercase tracking-wider text-center">
                    <th
                      rowSpan={4}
                      className="sticky left-0 z-30 bg-slate-700 px-3 py-2 border-r border-b border-slate-600/80 min-w-[125px] text-left"
                    >
                      <div className="flex flex-col gap-1">
                        <span>SEKTOR</span>
                        {rowTypeFilter === 'STO_ONLY' && (
                          <select
                            value={selectedSektorFilter}
                            onChange={(e) => {
                              setSelectedSektorFilter(e.target.value);
                              setSelectedStoCodeFilter('ALL');
                            }}
                            className="w-full bg-slate-600 text-white text-[10px] font-semibold rounded px-1.5 py-1 border border-slate-500 focus:outline-none focus:border-slate-300 cursor-pointer normal-case"
                          >
                            <option value="ALL">Semua Sektor</option>
                            {availableSektorNames.map((sek) => (
                              <option key={sek} value={sek}>
                                {sek}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    </th>
                    <th
                      rowSpan={4}
                      className="sticky left-[125px] z-30 bg-slate-700 px-2.5 py-2 border-r border-b border-slate-600/80 min-w-[115px] text-center"
                    >
                      <div className="flex flex-col gap-1">
                        <span>SA</span>
                        <select
                          value={selectedSaFilter}
                          onChange={(e) => {
                            setSelectedSaFilter(e.target.value);
                            setSelectedSektorFilter('ALL');
                            setSelectedStoCodeFilter('ALL');
                          }}
                          className="w-full bg-slate-600 text-white text-[10px] font-semibold rounded px-1.5 py-1 border border-slate-500 focus:outline-none focus:border-slate-300 cursor-pointer normal-case"
                          title="Filter berdasarkan Service Area (SA)"
                        >
                          <option value="ALL">Semua SA (7)</option>
                          {serviceAreaNames.map((sa) => (
                            <option key={sa} value={sa}>
                              SA {sa}
                            </option>
                          ))}
                        </select>
                      </div>
                    </th>
                    <th
                      colSpan={10}
                      className="bg-slate-700 text-slate-100 px-3 py-1.5 border-r border-b border-slate-600/80"
                    >
                      EBIS (5 Indikator)
                    </th>
                    <th
                      colSpan={6}
                      className="bg-slate-600 text-slate-100 px-3 py-1.5 border-r border-b border-slate-500/80"
                    >
                      MBB (3 Indikator)
                    </th>
                    <th
                      colSpan={8}
                      className="bg-slate-700 text-slate-100 px-3 py-1.5 border-r border-b border-slate-600/80"
                    >
                      FBB (4 Indikator)
                    </th>
                    <th
                      rowSpan={4}
                      className="bg-slate-700 text-slate-100 px-3 py-2 border-r border-b border-slate-600/80 min-w-[64px]"
                    >
                      STAR
                    </th>
                    <th
                      rowSpan={4}
                      className="bg-slate-700 text-slate-50 px-3 py-2 border-b border-slate-600/80 min-w-[100px]"
                    >
                      KELAS PI
                    </th>
                  </tr>

                  {/* ROW 2: 12 INDICATOR NAMES */}
                  <tr className="bg-slate-600 text-slate-50 text-[10px] font-semibold text-center">
                    {PI_LATEN_INDICATORS.map((ind) => (
                      <th
                        key={ind.code}
                        colSpan={2}
                        className="px-2 py-1.5 border-r border-b border-slate-500/80 min-w-[128px] leading-tight"
                      >
                        {ind.name}
                      </th>
                    ))}
                  </tr>

                  {/* ROW 3: TARGET VALUES */}
                  <tr className="bg-slate-200 text-slate-800 text-[11px] font-bold font-mono text-center">
                    {PI_LATEN_INDICATORS.map((ind) => (
                      <th
                        key={`target-${ind.code}`}
                        colSpan={2}
                        className="px-2 py-1 border-r border-b border-slate-300"
                      >
                        Target: {ind.targetDisplay}
                      </th>
                    ))}
                  </tr>

                  {/* ROW 4: REAL / ACH SUB-COLUMNS */}
                  <tr className="bg-slate-100 text-slate-600 text-[10px] font-bold text-center">
                    {PI_LATEN_INDICATORS.map((ind) => (
                      <React.Fragment key={`sub-${ind.code}`}>
                        <th className="px-2 py-1 border-r border-b border-slate-200 min-w-[62px]">
                          REAL
                        </th>
                        <th className="px-2 py-1 border-r border-b border-slate-200 min-w-[68px]">
                          ACH
                        </th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {filteredMatrixRows.map((row) => {
                    const isSa = row.rowType === 'sa';
                    const isDistric = row.rowType === 'distric';
                    const isSaOrDistric = isSa || isDistric;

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
                        {/* Col 1: SEKTOR */}
                        <td
                          className={`sticky left-0 z-10 px-3 py-1.5 text-[11px] border-r border-slate-200 whitespace-nowrap ${stickyBgClass}`}
                        >
                          {isDistric ? 'TOTAL BRANCH' : isSa ? `SUBTOTAL SA` : row.sektor}
                        </td>

                        {/* Col 2: SA / STO CODE */}
                        <td
                          className={`sticky left-[125px] z-10 px-3 py-1.5 text-[11px] text-center font-mono border-r border-slate-200 whitespace-nowrap ${stickyBgClass}`}
                        >
                          {row.saCode}
                        </td>

                        {/* 12 Indicators x 2 Columns (REAL, ACH) */}
                        {PI_LATEN_INDICATORS.map((ind, idx) =>
                          renderMetricCells(
                            row[ind.code],
                            isSaOrDistric,
                            `${row.id}-${idx + 1}`,
                            row.serviceArea || row.saCode,
                            isDistric ? 'TOTAL BRANCH' : isSa ? `SUBTOTAL SA ${row.saCode}` : `${row.sektor} (${row.saCode})`,
                            ind.name,
                            ind.code,
                            ind.targetDisplay
                          )
                        )}

                        {/* Col 27: STAR */}
                        <td
                          onClick={() =>
                            openReasonModal({
                              sourcePage: 'KPI PI LATEN',
                              tahun: '2026',
                              bulan: selectedMonth,
                              serviceArea: row.serviceArea || row.saCode,
                              sektor: isDistric ? 'TOTAL BRANCH' : isSa ? `SUBTOTAL SA ${row.saCode}` : `${row.sektor} (${row.saCode})`,
                              indicatorName: 'STAR PI LATEN',
                              indicatorCode: 'star',
                              valueDisplay: `${row.star}`,
                              targetDisplay: '12',
                              status: row.star >= 12 ? 'TERCAPAI' : 'TIDAK TERCAPAI',
                            })
                          }
                          title="Klik untuk lihat / tambah reason KPI"
                          className="px-2.5 py-1.5 text-center font-mono tabular-nums text-xs font-bold border-r border-slate-200 text-slate-800 cursor-pointer hover:bg-slate-200/60"
                        >
                          {row.star}
                        </td>

                        {/* Col 28: KELAS PI */}
                        <td
                          className={`px-3 py-1.5 text-center font-mono text-[11px] font-bold whitespace-nowrap ${
                            row.kelasPi === 'PLATINUM'
                              ? 'bg-slate-700 text-white'
                              : 'bg-slate-200 text-slate-800'
                          }`}
                        >
                          {row.kelasPi}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-MENU 2: EVALUASI PER SERVICE AREA (7 SA)
         ===================================================================== */}
      {activeSubMenu === 'evaluasi_sa' && (
        <div className="space-y-6">
          {/* Chart Comparing 7 Service Areas */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Komparasi Performansi Antar 7 Service Area (SA) — Bulan {dataset.month} ({dataset.range})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbandingan realisasi indikator penentu FBB (TTI Compliance, TTR FFG Compliance, PS/RE Ratio) dan rata-rata pencapaian tiap SA.
                </p>
              </div>
              <div className="text-xs text-slate-500 font-mono">
                Target TTI: 93,31% · Target FFG: 80,81% · Target PS/RE: 75,17%
              </div>
            </div>

            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={saEvaluations.map((item) => ({
                    name: item.saCode,
                    ttiReal: item.saRow.ttiCompliance.real,
                    ffgReal: item.saRow.ttrFfgCompliance.real,
                    psReReal: item.saRow.psReRatio.real,
                    avgAch: item.saRow.avgAch,
                    star: item.saRow.star,
                    kelasPi: item.saRow.kelasPi,
                  }))}
                  margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 600, fill: '#334155' }} />
                  <YAxis domain={[0, 160]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      border: 'none',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <ReferenceLine y={100} stroke="#dc2626" strokeDasharray="4 4" label={{ value: 'Baseline 100%', fill: '#dc2626', fontSize: 10 }} />
                  <Bar dataKey="ttiReal" name="TTI Compliance (Real %)" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ffgReal" name="TTR FFG Compliance (Real %)" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="psReReal" name="PS/RE Ratio (Real %)" fill="#d97706" radius={[4, 4, 0, 0]} />
                  <Line
                    type="monotone"
                    dataKey="avgAch"
                    name="Rata-rata Achv (%)"
                    stroke="#dc2626"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#dc2626' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 7 Service Area Detailed Diagnostic Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {saEvaluations.map((sa) => {
              const isPlatinum = sa.saRow.kelasPi === 'PLATINUM';
              return (
                <div
                  key={sa.saCode}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col justify-between space-y-4"
                >
                  <div>
                    {/* SA Card Header */}
                    <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-base font-bold text-slate-900">
                            Service Area {sa.saCode}
                          </h4>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs font-mono font-semibold text-slate-600">
                            {sa.childStos.length} STO ({sa.platStos} Platinum, {sa.goldStos} Gold)
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2 font-mono">
                          <span>Avg Achv: {formatNum(sa.saRow.avgAch)}%</span>
                          {sa.prevSaRow && (
                            <>
                              <span>·</span>
                              <span
                                className={
                                  sa.deltaAvgAch >= 0
                                    ? 'text-emerald-600 font-semibold'
                                    : 'text-rose-600 font-semibold'
                                }
                              >
                                {sa.deltaAvgAch >= 0 ? '+' : ''}
                                {formatNum(sa.deltaAvgAch)}% vs {prevDataset?.month}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="text-right font-mono">
                        <div
                          className={`text-sm font-bold ${
                            isPlatinum ? 'text-emerald-700' : 'text-amber-600'
                          }`}
                        >
                          {sa.saRow.star} ★ {sa.saRow.kelasPi}
                        </div>
                        {sa.prevSaRow && (
                          <div className="text-[11px] text-slate-400">
                            Bulan lalu: {sa.prevSaRow.star}★ {sa.prevSaRow.kelasPi}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Key Metrics Grid for SA */}
                    <div className="grid grid-cols-4 gap-2.5 mt-4">
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="text-[10px] text-slate-500">TTR Comply 36H</div>
                        <div
                          className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${
                            sa.saRow.ttrComply36h.ach < 100 ? 'text-rose-600' : 'text-slate-900'
                          }`}
                        >
                          {sa.saRow.ttrComply36h.realDisplay}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          Ach: {sa.saRow.ttrComply36h.achDisplay}
                        </div>
                      </div>

                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="text-[10px] text-slate-500">TTI Compliance</div>
                        <div
                          className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${
                            sa.saRow.ttiCompliance.ach < 100 ? 'text-rose-600' : 'text-slate-900'
                          }`}
                        >
                          {sa.saRow.ttiCompliance.realDisplay}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          Ach: {sa.saRow.ttiCompliance.achDisplay}
                        </div>
                      </div>

                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="text-[10px] text-slate-500">TTR FFG Comply</div>
                        <div
                          className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${
                            sa.saRow.ttrFfgCompliance.ach < 100 ? 'text-rose-600' : 'text-slate-900'
                          }`}
                        >
                          {sa.saRow.ttrFfgCompliance.realDisplay}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          Ach: {sa.saRow.ttrFfgCompliance.achDisplay}
                        </div>
                      </div>

                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="text-[10px] text-slate-500">PS/RE Ratio</div>
                        <div
                          className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${
                            sa.saRow.psReRatio.ach < 100 ? 'text-rose-600' : 'text-slate-900'
                          }`}
                        >
                          {sa.saRow.psReRatio.realDisplay}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          Ach: {sa.saRow.psReRatio.achDisplay}
                        </div>
                      </div>
                    </div>

                    {/* STO Breakdown inside this SA */}
                    <div className="mt-4">
                      <div className="text-xs font-semibold text-slate-700 mb-2">
                        Daftar STO di SA {sa.saCode}:
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500 text-[11px]">
                              <th className="py-1.5 pr-2">Sektor</th>
                              <th className="py-1.5 px-2">STO</th>
                              <th className="py-1.5 px-2 text-right">TTR 36H</th>
                              <th className="py-1.5 px-2 text-right">TTI</th>
                              <th className="py-1.5 px-2 text-right">TTR FFG</th>
                              <th className="py-1.5 px-2 text-right">PS/RE</th>
                              <th className="py-1.5 px-2 text-center">Star</th>
                              <th className="py-1.5 pl-2 text-right">Kelas PI</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-mono tabular-nums text-[11px]">
                            {sa.childStos.map((sto) => (
                              <tr key={sto.id}>
                                <td className="py-1.5 pr-2 font-sans text-slate-700">{sto.sektor}</td>
                                <td className="py-1.5 px-2 font-bold text-slate-900">{sto.saCode}</td>
                                <td
                                  onClick={() =>
                                    openReasonModal({
                                      sourcePage: 'KPI PI LATEN - Evaluasi SA',
                                      tahun: '2026',
                                      bulan: selectedMonth,
                                      serviceArea: sto.serviceArea,
                                      sektor: `${sto.sektor} (${sto.saCode})`,
                                      indicatorName: 'TTR Comply 36H',
                                      indicatorCode: 'ttrComply36h',
                                      valueDisplay: sto.ttrComply36h.realDisplay,
                                      targetDisplay: 'Target 36H',
                                      status: sto.ttrComply36h.ach < 100 ? 'TIDAK TERCAPAI' : 'TERCAPAI',
                                    })
                                  }
                                  title="Klik untuk lihat / tambah reason KPI"
                                  className={`py-1.5 px-2 text-right cursor-pointer hover:bg-slate-100 ${
                                    sto.ttrComply36h.ach < 100 ? 'text-rose-600 font-bold' : 'text-slate-700'
                                  }`}
                                >
                                  {sto.ttrComply36h.realDisplay}
                                </td>
                                <td
                                  onClick={() =>
                                    openReasonModal({
                                      sourcePage: 'KPI PI LATEN - Evaluasi SA',
                                      tahun: '2026',
                                      bulan: selectedMonth,
                                      serviceArea: sto.serviceArea,
                                      sektor: `${sto.sektor} (${sto.saCode})`,
                                      indicatorName: 'TTI Compliance',
                                      indicatorCode: 'ttiCompliance',
                                      valueDisplay: sto.ttiCompliance.realDisplay,
                                      targetDisplay: '93,31%',
                                      status: sto.ttiCompliance.ach < 100 ? 'TIDAK TERCAPAI' : 'TERCAPAI',
                                    })
                                  }
                                  title="Klik untuk lihat / tambah reason KPI"
                                  className={`py-1.5 px-2 text-right cursor-pointer hover:bg-slate-100 ${
                                    sto.ttiCompliance.ach < 100 ? 'text-rose-600 font-bold' : 'text-slate-700'
                                  }`}
                                >
                                  {sto.ttiCompliance.realDisplay}
                                </td>
                                <td
                                  onClick={() =>
                                    openReasonModal({
                                      sourcePage: 'KPI PI LATEN - Evaluasi SA',
                                      tahun: '2026',
                                      bulan: selectedMonth,
                                      serviceArea: sto.serviceArea,
                                      sektor: `${sto.sektor} (${sto.saCode})`,
                                      indicatorName: 'TTR FFG Compliance',
                                      indicatorCode: 'ttrFfgCompliance',
                                      valueDisplay: sto.ttrFfgCompliance.realDisplay,
                                      targetDisplay: '80,81%',
                                      status: sto.ttrFfgCompliance.ach < 100 ? 'TIDAK TERCAPAI' : 'TERCAPAI',
                                    })
                                  }
                                  title="Klik untuk lihat / tambah reason KPI"
                                  className={`py-1.5 px-2 text-right cursor-pointer hover:bg-slate-100 ${
                                    sto.ttrFfgCompliance.ach < 100 ? 'text-rose-600 font-bold' : 'text-slate-700'
                                  }`}
                                >
                                  {sto.ttrFfgCompliance.realDisplay}
                                </td>
                                <td
                                  onClick={() =>
                                    openReasonModal({
                                      sourcePage: 'KPI PI LATEN - Evaluasi SA',
                                      tahun: '2026',
                                      bulan: selectedMonth,
                                      serviceArea: sto.serviceArea,
                                      sektor: `${sto.sektor} (${sto.saCode})`,
                                      indicatorName: 'PS/RE Ratio',
                                      indicatorCode: 'psReRatio',
                                      valueDisplay: sto.psReRatio.realDisplay,
                                      targetDisplay: '75,17%',
                                      status: sto.psReRatio.ach < 100 ? 'TIDAK TERCAPAI' : 'TERCAPAI',
                                    })
                                  }
                                  title="Klik untuk lihat / tambah reason KPI"
                                  className={`py-1.5 px-2 text-right cursor-pointer hover:bg-slate-100 ${
                                    sto.psReRatio.ach < 100 ? 'text-rose-600 font-bold' : 'text-slate-700'
                                  }`}
                                >
                                  {sto.psReRatio.realDisplay}
                                </td>
                                <td className="py-1.5 px-2 text-center font-bold">{sto.star}</td>
                                <td
                                  className={`py-1.5 pl-2 text-right font-bold ${
                                    sto.kelasPi === 'PLATINUM' ? 'text-emerald-700' : 'text-amber-600'
                                  }`}
                                >
                                  {sto.kelasPi}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Diagnostic Note */}
                  <div
                    className={`p-3 rounded-xl text-xs border ${
                      sa.underTargetStos.length === 0
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50/70 border-amber-200 text-amber-950'
                    }`}
                  >
                    {sa.underTargetStos.length === 0 ? (
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Evaluasi SA {sa.saCode}:</strong> Seluruh STO ({sa.childStos.length} STO)
                          mencapai 100% target pada ke-12 indikator PI Laten (Full 12 Star Platinum).
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <strong>Fokus Perbaikan SA {sa.saCode}:</strong> Terdapat{' '}
                          {sa.underTargetStos.length} indikator STO di bawah target —{' '}
                          {sa.underTargetStos
                            .map((u) => `STO ${u.sto} (${u.indName}: ${u.real} vs Target ${u.target})`)
                            .join('; ')}
                          .
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-MENU 3: EVALUASI PER SEKTOR & STO (16 SEKTOR & 38 STO)
         ===================================================================== */}
      {activeSubMenu === 'evaluasi_sektor' && (
        <div className="space-y-6">
          {/* Filter Bar for Sektor Evaluation */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={sektorSaFilter}
                onChange={(e) => setSektorSaFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
              >
                <option value="ALL">Semua Service Area (16 Sektor)</option>
                {serviceAreaNames.map((sa) => (
                  <option key={sa} value={sa}>
                    SA {sa}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setSektorStatusFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    sektorStatusFilter === 'ALL'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Semua Sektor (16)
                </button>
                <button
                  type="button"
                  onClick={() => setSektorStatusFilter('UNDER_ONLY')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    sektorStatusFilter === 'UNDER_ONLY'
                      ? 'bg-white text-rose-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sektor Perlu Evaluasi (Ada STO Gold)
                </button>
                <button
                  type="button"
                  onClick={() => setSektorStatusFilter('PLATINUM_ONLY')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    sektorStatusFilter === 'PLATINUM_ONLY'
                      ? 'bg-white text-emerald-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sektor 100% Platinum
                </button>
              </div>
            </div>

            <div className="text-xs text-slate-500 font-mono">
              Menampilkan {filteredSektorEvaluations.length} dari {sektorEvaluations.length} Sektor · 38 STO · Bulan {dataset.month}
            </div>
          </div>

          {/* Sektor Ranking Chart */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Peringkat Rata-rata Pencapaian (Achievement %){' '}
              {sektorSaFilter === 'ALL' && sektorStatusFilter === 'ALL'
                ? '16'
                : sortedFilteredSektorEvaluations.length}{' '}
              Sektor — Bulan {dataset.month}
              {sektorSaFilter !== 'ALL' ? ` (SA ${sektorSaFilter})` : ''}
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              Agregasi capaian 12 indikator PI Laten pada masing-masing Sektor sesuai filter yang dipilih beserta perbandingan terhadap bulan sebelumnya.
            </p>

            <div className="h-[320px] w-full">
              {sortedFilteredSektorEvaluations.length === 0 ? (
                <div className="h-full flex items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500">
                  Tidak ada sektor yang sesuai dengan filter yang dipilih pada bulan {dataset.month}.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={sortedFilteredSektorEvaluations}
                    margin={{ top: 10, right: 20, left: 0, bottom: 45 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="sektor"
                      angle={-30}
                      textAnchor="end"
                      interval={0}
                      height={60}
                      tick={{ fontSize: 10, fontWeight: 600, fill: '#334155' }}
                    />
                    <YAxis domain={[95, 125]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    <ReferenceLine y={100} stroke="#dc2626" strokeDasharray="4 4" />
                    <Bar dataKey="avgAch" name="Rata-rata Achievement Sektor (%)" radius={[6, 6, 0, 0]} maxBarSize={64}>
                      {sortedFilteredSektorEvaluations.map((entry, idx) => (
                        <Cell
                          key={`cell-${entry.serviceArea}-${entry.sektor}-${idx}`}
                          fill={entry.goldCount === 0 ? '#059669' : '#d97706'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* 16 Sektor Table & Under-Target STO Breakdown */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Tabel Evaluasi {filteredSektorEvaluations.length} Sektor & Daftar Temuan STO Di Bawah Target ({dataset.month})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Rincian rata-rata realisasi FBB per Sektor, status Star STO, perubahan MoM, dan detail indikator yang tidak mencapai target.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-700 text-slate-50 text-[11px] font-bold border-b border-slate-600">
                    <th className="py-3 px-4">No</th>
                    <th className="py-3 px-4">Service Area</th>
                    <th className="py-3 px-4">Sektor</th>
                    <th className="py-3 px-4">Daftar STO</th>
                    <th className="py-3 px-3 text-right">Avg TTR 36H</th>
                    <th className="py-3 px-3 text-right">Avg TTI</th>
                    <th className="py-3 px-3 text-right">Avg TTR FFG</th>
                    <th className="py-3 px-3 text-right">Avg PS/RE</th>
                    <th className="py-3 px-3 text-right">Avg Achv (%)</th>
                    <th className="py-3 px-3 text-right">MoM vs {prevDataset?.month || 'Bulan Lalu'}</th>
                    <th className="py-3 px-3 text-center">Status STO</th>
                    <th className="py-3 px-4">Evaluasi Indikator &lt; 100% Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs">
                  {filteredSektorEvaluations.length === 0 ? (
                    <tr>
                      <td colSpan={12} className="py-8 px-4 text-center text-slate-500">
                        Tidak ada sektor yang sesuai dengan filter yang dipilih pada bulan {dataset.month}.
                      </td>
                    </tr>
                  ) : (
                    filteredSektorEvaluations.map((sek, idx) => (
                      <tr key={`${sek.serviceArea}-${sek.sektor}`} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4 font-mono text-slate-500">{idx + 1}</td>
                        <td className="py-3 px-4 font-semibold text-slate-700">{sek.serviceArea}</td>
                        <td className="py-3 px-4 font-bold text-slate-900">{sek.sektor}</td>
                        <td className="py-3 px-4 font-mono text-slate-600">{sek.stoCodes}</td>
                        <td
                          onClick={() =>
                            openReasonModal({
                              sourcePage: 'KPI PI LATEN - Evaluasi Sektor',
                              tahun: '2026',
                              bulan: selectedMonth,
                              serviceArea: sek.serviceArea,
                              sektor: sek.sektor,
                              indicatorName: 'Avg TTR 36H',
                              indicatorCode: 'avgTtr36',
                              valueDisplay: `${formatNum(sek.avgTtr36)}%`,
                              targetDisplay: '100%',
                              status: sek.avgTtr36 < 95 ? 'TIDAK TERCAPAI' : 'TERCAPAI',
                            })
                          }
                          title="Klik untuk lihat / tambah reason KPI"
                          className="py-3 px-3 text-right font-mono tabular-nums cursor-pointer hover:bg-slate-100"
                        >
                          {formatNum(sek.avgTtr36)}%
                        </td>
                        <td
                          onClick={() =>
                            openReasonModal({
                              sourcePage: 'KPI PI LATEN - Evaluasi Sektor',
                              tahun: '2026',
                              bulan: selectedMonth,
                              serviceArea: sek.serviceArea,
                              sektor: sek.sektor,
                              indicatorName: 'Avg TTI',
                              indicatorCode: 'avgTti',
                              valueDisplay: `${formatNum(sek.avgTti)}%`,
                              targetDisplay: '93,31%',
                              status: sek.avgTti < 93.31 ? 'TIDAK TERCAPAI' : 'TERCAPAI',
                            })
                          }
                          title="Klik untuk lihat / tambah reason KPI"
                          className={`py-3 px-3 text-right font-mono tabular-nums cursor-pointer hover:bg-slate-100 ${
                            sek.avgTti < 93.31 ? 'text-rose-600 font-bold' : 'text-slate-800'
                          }`}
                        >
                          {formatNum(sek.avgTti)}%
                        </td>
                        <td
                          onClick={() =>
                            openReasonModal({
                              sourcePage: 'KPI PI LATEN - Evaluasi Sektor',
                              tahun: '2026',
                              bulan: selectedMonth,
                              serviceArea: sek.serviceArea,
                              sektor: sek.sektor,
                              indicatorName: 'Avg TTR FFG',
                              indicatorCode: 'avgFfg',
                              valueDisplay: `${formatNum(sek.avgFfg)}%`,
                              targetDisplay: '80,81%',
                              status: sek.avgFfg < 80.81 ? 'TIDAK TERCAPAI' : 'TERCAPAI',
                            })
                          }
                          title="Klik untuk lihat / tambah reason KPI"
                          className={`py-3 px-3 text-right font-mono tabular-nums cursor-pointer hover:bg-slate-100 ${
                            sek.avgFfg < 80.81 ? 'text-rose-600 font-bold' : 'text-slate-800'
                          }`}
                        >
                          {formatNum(sek.avgFfg)}%
                        </td>
                        <td
                          onClick={() =>
                            openReasonModal({
                              sourcePage: 'KPI PI LATEN - Evaluasi Sektor',
                              tahun: '2026',
                              bulan: selectedMonth,
                              serviceArea: sek.serviceArea,
                              sektor: sek.sektor,
                              indicatorName: 'Avg PS/RE',
                              indicatorCode: 'avgPsRe',
                              valueDisplay: `${formatNum(sek.avgPsRe)}%`,
                              targetDisplay: '75,17%',
                              status: sek.avgPsRe < 75.17 ? 'TIDAK TERCAPAI' : 'TERCAPAI',
                            })
                          }
                          title="Klik untuk lihat / tambah reason KPI"
                          className={`py-3 px-3 text-right font-mono tabular-nums cursor-pointer hover:bg-slate-100 ${
                            sek.avgPsRe < 75.17 ? 'text-rose-600 font-bold' : 'text-slate-800'
                          }`}
                        >
                          {formatNum(sek.avgPsRe)}%
                        </td>
                        <td
                          onClick={() =>
                            openReasonModal({
                              sourcePage: 'KPI PI LATEN - Evaluasi Sektor',
                              tahun: '2026',
                              bulan: selectedMonth,
                              serviceArea: sek.serviceArea,
                              sektor: sek.sektor,
                              indicatorName: 'Avg Achv (%)',
                              indicatorCode: 'avgAch',
                              valueDisplay: `${formatNum(sek.avgAch)}%`,
                              targetDisplay: '100%',
                              status: sek.avgAch < 100 ? 'TIDAK TERCAPAI' : 'TERCAPAI',
                            })
                          }
                          title="Klik untuk lihat / tambah reason KPI"
                          className="py-3 px-3 text-right font-mono tabular-nums font-bold text-slate-900 cursor-pointer hover:bg-slate-100"
                        >
                          {formatNum(sek.avgAch)}%
                        </td>
                        <td
                          onClick={() =>
                            openReasonModal({
                              sourcePage: 'KPI PI LATEN - Evaluasi Sektor',
                              tahun: '2026',
                              bulan: selectedMonth,
                              serviceArea: sek.serviceArea,
                              sektor: sek.sektor,
                              indicatorName: `MoM vs ${prevDataset?.month || 'Bulan Lalu'}`,
                              indicatorCode: 'deltaAch',
                              valueDisplay: `${sek.deltaAch > 0 ? '+' : ''}${formatNum(sek.deltaAch)}%`,
                              targetDisplay: '>= 0%',
                              status: sek.deltaAch < 0 ? 'TIDAK TERCAPAI' : 'TERCAPAI',
                            })
                          }
                          title="Klik untuk lihat / tambah reason KPI"
                          className={`py-3 px-3 text-right font-mono tabular-nums font-semibold cursor-pointer hover:bg-slate-100 ${
                            sek.deltaAch > 0
                              ? 'text-emerald-600'
                              : sek.deltaAch < 0
                              ? 'text-rose-600'
                              : 'text-slate-500'
                          }`}
                        >
                          {sek.deltaAch > 0 ? '+' : ''}
                          {formatNum(sek.deltaAch)}%
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-[11px]">
                          <span className="text-emerald-700 font-bold">{sek.platinumCount} Plat</span>
                          <span className="text-slate-400"> · </span>
                          <span className="text-amber-600 font-bold">{sek.goldCount} Gold</span>
                        </td>
                        <td className="py-3 px-4">
                          {sek.underIssues.length === 0 ? (
                            <span className="text-emerald-700 font-medium">
                              Semua STO 100% Memenuhi Target (12★)
                            </span>
                          ) : (
                            <div className="space-y-1">
                              {sek.underIssues.map((iss, i) => (
                                <div key={i} className="text-[11px] text-rose-700 font-mono">
                                  <strong>STO {iss.sto}</strong> — {iss.indicator}: Real{' '}
                                  {formatNum(iss.real)} (Target {formatNum(iss.target)}, Ach{' '}
                                  {formatNum(iss.ach)}%)
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-MENU 4: TREND TERHADAP BULAN SEBELUMNYA (JULI -> AGUSTUS -> SEPTEMBER)
         ===================================================================== */}
      {activeSubMenu === 'trend_bulanan' && (
        <div className="space-y-6">
          {/* Trend Filter Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold text-slate-700">Fokus Grafik Trend 5 Bulan:</span>
              <select
                value={trendSelectedSa}
                onChange={(e) => setTrendSelectedSa(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              >
                <option value="DISTRIC">TOTAL DISTRIC (Branch Madiun)</option>
                {serviceAreaNames.map((sa) => (
                  <option key={sa} value={sa}>
                    Service Area {sa}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setTrendLevel('SA')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  trendLevel === 'SA'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tabel Trend Per SA (7 SA + Distric)
              </button>
              <button
                type="button"
                onClick={() => setTrendLevel('STO')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  trendLevel === 'STO'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tabel Trend Seluruh 38 STO
              </button>
            </div>
          </div>

          {/* 3-Month Trend Chart & Summary Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Line/Composed Chart Jul -> Agu -> Sep */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs">
              <h3 className="text-base font-bold text-slate-900">
                Grafik Pergerakan Performansi Juli → Agustus → September → Oktober → November ({trendSelectedSa})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 mb-5">
                Komparasi historis 5 bulan dari sheet PI LATEN: Juli (B80:N117), Agustus (B41:N78), September (B2:N39), Oktober (B120:N157), dan November (B159:N196).
              </p>

              <div className="h-[310px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={threeMonthTrendChartData}
                    margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="monthShort" tick={{ fontSize: 11, fontWeight: 600, fill: '#334155' }} />
                    <YAxis domain={[30, 155]} tick={{ fontSize: 11, fill: '#64748b' }} unit="%" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: 'none',
                        borderRadius: '12px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="ttiReal" name="TTI Compliance (Real %)" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={28} />
                    <Bar dataKey="ffgReal" name="TTR FFG Compliance (Real %)" fill="#059669" radius={[4, 4, 0, 0]} barSize={28} />
                    <Bar dataKey="psReReal" name="PS/RE Ratio (Real %)" fill="#d97706" radius={[4, 4, 0, 0]} barSize={28} />
                    <Line
                      type="monotone"
                      dataKey="avgAch"
                      name="Rata-rata Achievement (%)"
                      stroke="#dc2626"
                      strokeWidth={3}
                      dot={{ r: 5, fill: '#dc2626' }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right 1 Col: 3-Month Progression Summary Cards */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs flex flex-col justify-between space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Ringkasan Evolusi 5 Bulan ({trendSelectedSa})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perubahan Star, Kelas PI, dan rata-rata pencapaian tiap bulan.
                </p>

                <div className="mt-4 space-y-3">
                  {threeMonthTrendChartData.map((mItem, idx) => {
                    const prev = idx > 0 ? threeMonthTrendChartData[idx - 1] : null;
                    const diffAch = prev ? Number((mItem.avgAch - prev.avgAch).toFixed(2)) : 0;
                    return (
                      <div
                        key={mItem.month}
                        className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between"
                      >
                        <div>
                          <div className="text-xs font-bold text-slate-900">{mItem.monthShort}</div>
                          <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                            TTI: {formatNum(mItem.ttiReal)}% · FFG: {formatNum(mItem.ffgReal)}% · PS/RE:{' '}
                            {formatNum(mItem.psReReal)}%
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <div
                            className={`text-xs font-bold ${
                              mItem.kelasPi === 'PLATINUM' ? 'text-emerald-700' : 'text-amber-600'
                            }`}
                          >
                            {mItem.star}★ {mItem.kelasPi}
                          </div>
                          <div className="text-xs font-bold text-slate-900">
                            {formatNum(mItem.avgAch)}%
                            {prev && (
                              <span
                                className={`ml-1 text-[10px] ${
                                  diffAch >= 0 ? 'text-emerald-600' : 'text-rose-600'
                                }`}
                              >
                                ({diffAch >= 0 ? '+' : ''}
                                {formatNum(diffAch)}%)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 bg-slate-900 text-white rounded-xl text-xs space-y-1">
                <div className="font-bold text-amber-300">Highlight Trend Distric:</div>
                <p className="text-slate-300 leading-relaxed">
                  Pada <strong>Juli</strong> Distric meraih <strong>11★ GOLD</strong> (TTR FFG 64,71%), lalu meningkat dan konsisten meraih <strong>12★ PLATINUM</strong> sejak <strong>Agustus</strong> hingga <strong>November</strong> dengan pencapaian November: TTI <strong>98,38%</strong>, TTR FFG <strong>100,00%</strong>, dan PS/RE Ratio <strong>99,45%</strong>.
                </p>
              </div>
            </div>
          </div>

          {/* Comprehensive Multi-Month Comparison Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
            <div className="px-5 py-4 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                Matriks Evaluasi Trend Bulanan (Juli B80:N117 → Agustus B41:N78 → September B2:N39 → Oktober B120:N157 → November B159:N196)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Perbandingan langsung Star, Kelas PI, Rata-rata Achievement, dan Delta MoM terhadap bulan sebelumnya.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-700 text-slate-50 text-[11px] font-bold text-center">
                    <th rowSpan={2} className="py-2.5 px-4 text-left border-r border-slate-600/80">
                      Unit / SA / STO
                    </th>
                    <th colSpan={3} className="py-2 px-3 bg-slate-700 border-r border-slate-600/80">
                      JULI (B80:N117)
                    </th>
                    <th colSpan={4} className="py-2 px-3 bg-slate-600 border-r border-slate-500/80">
                      AGUSTUS (B41:N78)
                    </th>
                    <th colSpan={4} className="py-2 px-3 bg-slate-700 border-r border-slate-600/80">
                      SEPTEMBER (B2:N39)
                    </th>
                    <th colSpan={4} className="py-2 px-3 bg-slate-600 border-r border-slate-500/80">
                      OKTOBER (B120:N157)
                    </th>
                    <th colSpan={4} className="py-2 px-3 bg-slate-700 border-r border-slate-600/80">
                      NOVEMBER (B159:N196)
                    </th>
                    <th rowSpan={2} className="py-2.5 px-3 bg-slate-700">
                      Delta MoM Indikator FBB (Nov vs Okt)
                    </th>
                  </tr>
                  <tr className="bg-slate-200 text-slate-700 text-[10px] font-bold text-center border-b border-slate-300">
                    <th className="py-1.5 px-2 border-r border-slate-300">Star</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Kelas PI</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Avg Ach</th>

                    <th className="py-1.5 px-2 border-r border-slate-300">Star</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Kelas PI</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Avg Ach</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Δ vs Jul</th>

                    <th className="py-1.5 px-2 border-r border-slate-300">Star</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Kelas PI</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Avg Ach</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Δ vs Agu</th>

                    <th className="py-1.5 px-2 border-r border-slate-300">Star</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Kelas PI</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Avg Ach</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Δ vs Sep</th>

                    <th className="py-1.5 px-2 border-r border-slate-300">Star</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Kelas PI</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Avg Ach</th>
                    <th className="py-1.5 px-2 border-r border-slate-300">Δ vs Okt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs font-mono tabular-nums">
                  {multiMonthComparisonRows.map((item) => (
                    <tr
                      key={item.key}
                      className={
                        item.isDistric
                          ? 'bg-slate-200/90 font-bold text-slate-900'
                          : 'hover:bg-slate-50/90'
                      }
                    >
                      <td className="py-2.5 px-4 font-sans border-r border-slate-200">
                        <div className="font-bold text-slate-900">{item.label}</div>
                        <div className="text-[10px] text-slate-500">{item.subLabel}</div>
                      </td>

                      {/* JULI */}
                      <td className="py-2 px-2 text-center border-r border-slate-100">{item.jul.star}★</td>
                      <td
                        className={`py-2 px-2 text-center font-bold border-r border-slate-100 ${
                          item.jul.kelasPi === 'PLATINUM' ? 'text-emerald-700' : 'text-amber-600'
                        }`}
                      >
                        {item.jul.kelasPi}
                      </td>
                      <td className="py-2 px-2 text-right border-r border-slate-300">
                        {formatNum(item.jul.avgAch)}%
                      </td>

                      {/* AGUSTUS */}
                      <td className="py-2 px-2 text-center border-r border-slate-100">{item.agu.star}★</td>
                      <td
                        className={`py-2 px-2 text-center font-bold border-r border-slate-100 ${
                          item.agu.kelasPi === 'PLATINUM' ? 'text-emerald-700' : 'text-amber-600'
                        }`}
                      >
                        {item.agu.kelasPi}
                      </td>
                      <td className="py-2 px-2 text-right border-r border-slate-100">
                        {formatNum(item.agu.avgAch)}%
                      </td>
                      <td
                        className={`py-2 px-2 text-right font-semibold border-r border-slate-300 ${
                          item.deltaAguVsJul > 0
                            ? 'text-emerald-600'
                            : item.deltaAguVsJul < 0
                            ? 'text-rose-600'
                            : 'text-slate-400'
                        }`}
                      >
                        {item.deltaAguVsJul > 0 ? '+' : ''}
                        {formatNum(item.deltaAguVsJul)}%
                      </td>

                      {/* SEPTEMBER */}
                      <td className="py-2 px-2 text-center border-r border-slate-100">{item.sep.star}★</td>
                      <td
                        className={`py-2 px-2 text-center font-bold border-r border-slate-100 ${
                          item.sep.kelasPi === 'PLATINUM' ? 'text-emerald-700' : 'text-amber-600'
                        }`}
                      >
                        {item.sep.kelasPi}
                      </td>
                      <td className="py-2 px-2 text-right border-r border-slate-100">
                        {formatNum(item.sep.avgAch)}%
                      </td>
                      <td
                        className={`py-2 px-2 text-right font-semibold border-r border-slate-300 ${
                          item.deltaSepVsAgu > 0
                            ? 'text-emerald-600'
                            : item.deltaSepVsAgu < 0
                            ? 'text-rose-600'
                            : 'text-slate-400'
                        }`}
                      >
                        {item.deltaSepVsAgu > 0 ? '+' : ''}
                        {formatNum(item.deltaSepVsAgu)}%
                      </td>

                      {/* OKTOBER */}
                      <td className="py-2 px-2 text-center border-r border-slate-100">{item.okt.star}★</td>
                      <td
                        className={`py-2 px-2 text-center font-bold border-r border-slate-100 ${
                          item.okt.kelasPi === 'PLATINUM' ? 'text-emerald-700' : 'text-amber-600'
                        }`}
                      >
                        {item.okt.kelasPi}
                      </td>
                      <td className="py-2 px-2 text-right border-r border-slate-100">
                        {formatNum(item.okt.avgAch)}%
                      </td>
                      <td
                        className={`py-2 px-2 text-right font-semibold border-r border-slate-300 ${
                          item.deltaOktVsSep > 0
                            ? 'text-emerald-600'
                            : item.deltaOktVsSep < 0
                            ? 'text-rose-600'
                            : 'text-slate-400'
                        }`}
                      >
                        {item.deltaOktVsSep > 0 ? '+' : ''}
                        {formatNum(item.deltaOktVsSep)}%
                      </td>

                      {/* NOVEMBER */}
                      <td className="py-2 px-2 text-center border-r border-slate-100">{item.nov.star}★</td>
                      <td
                        className={`py-2 px-2 text-center font-bold border-r border-slate-100 ${
                          item.nov.kelasPi === 'PLATINUM' ? 'text-emerald-700' : 'text-amber-600'
                        }`}
                      >
                        {item.nov.kelasPi}
                      </td>
                      <td className="py-2 px-2 text-right font-bold border-r border-slate-100">
                        {formatNum(item.nov.avgAch)}%
                      </td>
                      <td
                        className={`py-2 px-2 text-right font-semibold border-r border-slate-300 ${
                          item.deltaNovVsOkt > 0
                            ? 'text-emerald-600'
                            : item.deltaNovVsOkt < 0
                            ? 'text-rose-600'
                            : 'text-slate-400'
                        }`}
                      >
                        {item.deltaNovVsOkt > 0 ? '+' : ''}
                        {formatNum(item.deltaNovVsOkt)}%
                      </td>

                      {/* FBB MoM Breakdown */}
                      <td className="py-2 px-3 text-[11px] whitespace-nowrap">
                        <span>
                          TTI:{' '}
                          <strong
                            className={
                              item.deltaTtiMom >= 0 ? 'text-emerald-700' : 'text-rose-600'
                            }
                          >
                            {item.deltaTtiMom >= 0 ? '+' : ''}
                            {formatNum(item.deltaTtiMom)}
                          </strong>
                        </span>
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span>
                          FFG:{' '}
                          <strong
                            className={
                              item.deltaFfgMom >= 0 ? 'text-emerald-700' : 'text-rose-600'
                            }
                          >
                            {item.deltaFfgMom >= 0 ? '+' : ''}
                            {formatNum(item.deltaFfgMom)}
                          </strong>
                        </span>
                        <span className="mx-1.5 text-slate-300">·</span>
                        <span>
                          PS/RE:{' '}
                          <strong
                            className={
                              item.deltaPsReMom >= 0 ? 'text-emerald-700' : 'text-rose-600'
                            }
                          >
                            {item.deltaPsReMom >= 0 ? '+' : ''}
                            {formatNum(item.deltaPsReMom)}
                          </strong>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN IMAGE LIGHTBOX MODAL */}
      {isImageModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-7xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">
                  Gambar Tabel Asli Spreadsheet &ldquo;PI LATEN&rdquo; — Bulan {dataset.month} (Range{' '}
                  {dataset.range})
                </h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  Spreadsheet ID: {PI_LATEN_SPREADSHEET_CONFIG.spreadsheetId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsImageModalOpen(false)}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 bg-slate-100">
              <img
                src={imageSrcError ? dataset.remoteImageUrl : dataset.imageUrl}
                onError={() => setImageSrcError(true)}
                alt={`PI LATEN ${dataset.month}`}
                className="max-w-full h-auto mx-auto rounded-lg shadow-md border border-slate-300"
              />
            </div>
          </div>
        </div>
      )}

      {/* AI EVALUATION MODAL */}
      <AIEvaluationModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        dashboardContext="Assurance - KPI PI LATEN"
        tableName={`KPI PI LATEN Assurance — Bulan ${dataset.month} (Range ${dataset.range})`}
        summaryMetrics={{
          bulan: dataset.month,
          range: dataset.range,
          districStar: dataset.summary.districStar,
          districKelasPi: dataset.summary.districKelasPi,
          districAvgAch: `${dataset.summary.districAvgAch}%`,
          platinumSaCount: `${dataset.summary.platinumSaCount} dari ${dataset.summary.totalSa} SA`,
          platinumStoCount: `${dataset.summary.platinumStoCount} dari ${dataset.summary.totalSto} STO`,
          ttiDistric: `${dataset.districRow.ttiCompliance.realDisplay}% (Ach ${dataset.districRow.ttiCompliance.achDisplay})`,
          ttrFfgDistric: `${dataset.districRow.ttrFfgCompliance.realDisplay}% (Ach ${dataset.districRow.ttrFfgCompliance.achDisplay})`,
          psReDistric: `${dataset.districRow.psReRatio.realDisplay}% (Ach ${dataset.districRow.psReRatio.achDisplay})`,
        }}
        sampleRows={dataset.saRows.map((r) => ({
          SA: r.saCode,
          TTR_36H: r.ttrComply36h.realDisplay,
          TTI_Compliance: r.ttiCompliance.realDisplay,
          TTR_FFG: r.ttrFfgCompliance.realDisplay,
          PS_RE_Ratio: r.psReRatio.realDisplay,
          Star: r.star,
          Kelas_PI: r.kelasPi,
          Avg_Ach: `${r.avgAch}%`,
        }))}
        promptNote="Evaluasi capaian 12 indikator PI Laten (EBIS, MBB, FBB) per Service Area dan Sektor/STO serta rekomendasi peningkatan menuju 100% Platinum."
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
