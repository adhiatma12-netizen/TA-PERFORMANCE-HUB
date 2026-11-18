import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  MapPin,
  Award,
  CheckCircle2,
  Layers,
  FileSpreadsheet,
  Calendar,
  Coins,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import { MonthKpiDataset } from '../types/kpiImbalJasa';
import { MONTH_OPTIONS } from '../data/kpiSpreadsheetDatabase';
import { KpiMonth } from '../lib/kpiSpreadsheetService';
import ServiceAreaRevenueDetail, { SECTOR_REVENUE_BASE, formatCurrencyIDR } from './ServiceAreaRevenueDetail';

interface KpiImbalJasaAnalyticsProps {
  currentDataset: MonthKpiDataset;
  selectedBulan: KpiMonth;
  onSelectBulan: (bulan: KpiMonth) => void;
  onOpenRawImageModal?: () => void;
}

type AnalyticsViewMode = 'service_area' | 'indicators';

export default function KpiImbalJasaAnalytics({
  currentDataset,
  selectedBulan,
  onSelectBulan,
  onOpenRawImageModal,
}: KpiImbalJasaAnalyticsProps) {
  const [viewMode, setViewMode] = useState<AnalyticsViewMode>('service_area');
  const [selectedDetailServiceArea, setSelectedDetailServiceArea] = useState<string | null>(null);

  // 2. SERVICE AREA AGGREGATION
  const serviceAreaStats = useMemo(() => {
    const map = new Map<string, {
      serviceArea: string;
      sektorCount: number;
      sektorNames: string[];
      totalPerf: number;
      totalAsgar: number;
      totalAvailability: number;
      totalTtr24: number;
      totalValinsDc: number;
      totalClosedSqm: number;
      topSektor: { name: string; perf: number };
      minSektor: { name: string; perf: number };
    }>();

    currentDataset.sectorRows.forEach((r) => {
      const existing = map.get(r.serviceArea);
      if (!existing) {
        map.set(r.serviceArea, {
          serviceArea: r.serviceArea,
          sektorCount: 1,
          sektorNames: [r.sektor],
          totalPerf: r.perf,
          totalAsgar: r.asgar,
          totalAvailability: r.serviceAvailability,
          totalTtr24: r.ttr24hNonHvc,
          totalValinsDc: r.valinsDc,
          totalClosedSqm: r.closedSqm,
          topSektor: { name: r.sektor, perf: r.perf },
          minSektor: { name: r.sektor, perf: r.perf },
        });
      } else {
        existing.sektorCount += 1;
        existing.sektorNames.push(r.sektor);
        existing.totalPerf += r.perf;
        existing.totalAsgar += r.asgar;
        existing.totalAvailability += r.serviceAvailability;
        existing.totalTtr24 += r.ttr24hNonHvc;
        existing.totalValinsDc += r.valinsDc;
        existing.totalClosedSqm += r.closedSqm;
        if (r.perf > existing.topSektor.perf) {
          existing.topSektor = { name: r.sektor, perf: r.perf };
        }
        if (r.perf < existing.minSektor.perf) {
          existing.minSektor = { name: r.sektor, perf: r.perf };
        }
      }
    });

    const result = Array.from(map.values()).map((item) => {
      const avgPerf = Number((item.totalPerf / item.sektorCount).toFixed(2));
      const avgAsgar = Number((item.totalAsgar / item.sektorCount).toFixed(2));
      const avgAvailability = Number((item.totalAvailability / item.sektorCount).toFixed(2));
      const avgTtr24 = Number((item.totalTtr24 / item.sektorCount).toFixed(2));
      const avgValinsDc = Number((item.totalValinsDc / item.sektorCount).toFixed(2));
      const avgClosedSqm = Number((item.totalClosedSqm / item.sektorCount).toFixed(2));

      return {
        serviceArea: item.serviceArea,
        sektorCount: item.sektorCount,
        sektorNames: item.sektorNames,
        avgPerf,
        avgAsgar,
        avgAvailability,
        avgTtr24,
        avgValinsDc,
        avgClosedSqm,
        topSektor: item.topSektor,
        minSektor: item.minSektor,
        target: 95.0,
        gap: Number((avgPerf - 95.0).toFixed(2)),
        isAboveTarget: avgPerf >= 95.0,
      };
    });

    return result.sort((a, b) => b.avgPerf - a.avgPerf);
  }, [currentDataset]);

  // Unique service areas list for filter
  const allServiceAreas = useMemo(() => {
    return Array.from(new Set(currentDataset.sectorRows.map((r) => r.serviceArea))).sort();
  }, [currentDataset]);

  // 6. INDICATORS ACHIEVEMENT & GAP DATA
  const indicatorGapData = useMemo(() => {
    return currentDataset.indicatorBreakdown.map((ind) => {
      const diff = Number((ind.branchRealisasi - ind.target).toFixed(2));
      const pencapaian = Number(ind.pencapaian.toFixed(1));
      return {
        no: ind.no,
        code: ind.code,
        name: ind.name,
        bobot: ind.bobot,
        target: ind.target,
        realisasi: ind.branchRealisasi,
        satuan: ind.satuan,
        gap: diff,
        pencapaian,
        status: ind.status,
        isAchieved: ind.status === 'Memenuhi',
      };
    });
  }, [currentDataset]);

  // 7. BOBOT CATEGORY PIE DATA
  const categoryWeightData = useMemo(() => {
    const categories: { [key: string]: number } = {
      'TTR SLA (Diamond, Manja, dll)': 44,
      'ASGAR & Service Availability': 18,
      'SQM SLA (Closed & Comp)': 11,
      'Field Quality & Material': 12,
      'Tool Readiness & SCC': 15,
    };
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, []);

  const PIE_COLORS = ['#dc2626', '#2563eb', '#059669', '#d97706', '#7c3aed'];

  return (
    <div className="space-y-6" id="kpi-imbal-jasa-analytics">
      {/* TOP BAR: LENS SWITCHER & MONTH SELECTOR */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-red-50 rounded-lg text-red-600 border border-red-200/60">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <span>Grafik & Analisa Performansi KPI Imbal Jasa</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-extrabold">
                  {currentDataset.monthLabel}
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Visualisasi terpadu performansi All Branch, tren antar bulan, agregasi Service Area, dan pemetaan 16 sektor.
              </p>
            </div>
          </div>
        </div>

        {/* CONTROLS: VIEW MODE & MONTH DROPDOWN */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Bulan Filter Dropdown */}
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 shadow-2xs">
            <Calendar className="w-4 h-4 text-red-600 shrink-0" />
            <select
              id="analytics-select-bulan"
              aria-label="Pilih Bulan KPI Imbal Jasa"
              value={selectedBulan}
              onChange={(e) => onSelectBulan(e.target.value as KpiMonth)}
              className="bg-transparent text-xs font-extrabold text-slate-900 focus:outline-hidden cursor-pointer"
            >
              {MONTH_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Raw Sheet Image Modal Trigger (Optional Inspection) */}
          {onOpenRawImageModal && (
            <button
              type="button"
              onClick={onOpenRawImageModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
              title="Pratinjau lembar sumber asli"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span className="hidden sm:inline">Pratinjau Sheet Asli</span>
            </button>
          )}
        </div>
      </div>

      {/* EXECUTIVE SUMMARY KPI HIGHLIGHT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Card 0: ESTIMASI REVENUE (Di sebelah kiri menu PERFORMANSI BRANCH) */}
        <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white rounded-2xl p-4 shadow-xs relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none">
            <Coins className="w-28 h-28" />
          </div>
          <div className="flex items-center justify-between text-emerald-100 text-xs font-semibold">
            <span>ESTIMASI REVENUE</span>
            <span className="bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] font-mono font-bold">
              {currentDataset.month}
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black tracking-tight text-white">
              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
                Math.round((currentDataset.summary.perfBranch / 100) * 233327246)
              )}
            </div>
            <div className="text-xs text-emerald-200 font-semibold flex items-center gap-0.5 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>{currentDataset.summary.perfBranch.toFixed(2)}% &times; Rp 233.327.246</span>
            </div>
          </div>
          <div className="mt-2.5 pt-2 border-t border-white/15 flex items-center justify-between text-2xs text-emerald-100">
            <span>Plafon Target:</span>
            <strong className="text-white">Rp 233.327.246</strong>
          </div>
        </div>

        {/* Card 1: Branch Performance Score */}
        <div className="bg-gradient-to-br from-red-600 via-red-700 to-rose-800 text-white rounded-2xl p-4 shadow-xs relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-10 pointer-events-none">
            <Award className="w-28 h-28" />
          </div>
          <div className="flex items-center justify-between text-red-100 text-xs font-semibold">
            <span>PERFORMANSI BRANCH</span>
            <span className="bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] font-mono font-bold">
              {currentDataset.month}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-black tracking-tight">{currentDataset.summary.perfBranch.toFixed(2)}%</span>
            <span className="text-xs text-red-200 font-semibold flex items-center gap-0.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" /> Target 95.0%
            </span>
          </div>
          <div className="mt-2.5 pt-2 border-t border-white/15 flex items-center justify-between text-2xs text-red-100">
            <span>Status Pencapaian:</span>
            <strong className="text-emerald-300">Memenuhi Target</strong>
          </div>
        </div>

      </div>

      {/* ANALYTICS NAVIGATION TABS */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-1.5 shadow-2xs flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setViewMode('service_area')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            viewMode === 'service_area'
              ? 'bg-red-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Analisa Per Service Area</span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode('indicators')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            viewMode === 'indicators'
              ? 'bg-red-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Gap 17 Indikator SLA & Bobot</span>
        </button>
      </div>

      {/* VIEW 2: PER SERVICE AREA ANALYSIS */}
      {viewMode === 'service_area' && selectedDetailServiceArea && (
        <ServiceAreaRevenueDetail
          serviceArea={selectedDetailServiceArea}
          currentDataset={currentDataset}
          selectedBulan={selectedBulan}
          allServiceAreas={allServiceAreas}
          onSelectServiceArea={(area) => setSelectedDetailServiceArea(area)}
          onBack={() => setSelectedDetailServiceArea(null)}
          onSelectBulan={onSelectBulan}
        />
      )}

      {viewMode === 'service_area' && !selectedDetailServiceArea && (
        <div className="space-y-6">
          {/* Main Area Performance Bar Chart */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-red-600" />
                  <span>Komparasi Performansi Per Service Area ({serviceAreaStats.length} Area)</span>
                </h4>
                <p className="text-xs text-slate-500">
                  Rata-rata nilai performansi gabungan sektor pada masing-masing Service Area di Witel Madiun. Klik kartu Service Area untuk melihat sub-halaman rincian potensi revenue masing-masing sektor.
                </p>
              </div>
              <div className="text-xs text-slate-600 font-semibold bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                Target Standar: <span className="font-bold text-emerald-600">≥ 95.00%</span>
              </div>
            </div>

            {/* Grid of Service Area Cards (Clickable to open sub-halaman) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {serviceAreaStats.map((area, idx) => {
                const sectorsInArea = currentDataset.sectorRows.filter((s) => s.serviceArea === area.serviceArea);
                const totalSectorPotensiRev = sectorsInArea.reduce(
                  (acc, s) => acc + (s.perf / 100) * SECTOR_REVENUE_BASE,
                  0
                );

                return (
                  <div
                    key={area.serviceArea}
                    onClick={() => setSelectedDetailServiceArea(area.serviceArea)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setSelectedDetailServiceArea(area.serviceArea);
                      }
                    }}
                    className="bg-slate-50/90 hover:bg-white border border-slate-200/90 hover:border-red-400 hover:shadow-md rounded-xl p-3.5 transition-all duration-200 cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-900 flex items-center gap-1.5 group-hover:text-red-600 transition-colors">
                          <span className="w-5 h-5 rounded-full bg-slate-200 group-hover:bg-red-100 group-hover:text-red-700 text-slate-800 text-[10px] flex items-center justify-center font-bold">
                            #{idx + 1}
                          </span>
                          {area.serviceArea}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded ${
                            area.avgPerf >= 95 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {area.avgPerf}%
                        </span>
                      </div>

                      <div className="mt-2.5 space-y-1 text-2xs text-slate-600">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Total Sektor:</span>
                          <strong className="text-slate-700">{area.sektorCount} Sektor</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Top Sektor:</span>
                          <strong className="text-slate-900 truncate max-w-[140px] text-right">
                            {area.topSektor.name} ({area.topSektor.perf}%)
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Rata-rata ASGAR:</span>
                          <span className="font-semibold text-slate-700">{area.avgAsgar}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Availability:</span>
                          <span className="font-semibold text-slate-700">{area.avgAvailability}%</span>
                        </div>
                        <div className="flex justify-between pt-1 border-t border-slate-200/50">
                          <span className="text-slate-500 font-semibold">Potensi Rev Sektor:</span>
                          <strong className="font-bold text-emerald-700 font-mono text-2xs">
                            {formatCurrencyIDR(totalSectorPotensiRev)}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-200/60 space-y-2">
                      <div className="flex items-center justify-between text-2xs">
                        <span className="text-slate-400">Status:</span>
                        <span className="font-bold text-emerald-600">Hak Imbal Jasa Aman</span>
                      </div>
                      <div className="pt-1.5 border-t border-dashed border-slate-200/80 flex items-center justify-between text-2xs font-extrabold text-red-600 group-hover:text-red-700">
                        <span>Lihat Potensi Revenue Sektor</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: GAP 17 INDIKATOR SLA & BOBOT KONTRIBUSI */}
      {viewMode === 'indicators' && (
        <div className="space-y-6">
          {/* Chart: Gap to Target per Indicator */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  <span>Analisa Gap Target vs Realisasi (17 Indikator KPI)</span>
                </h4>
                <p className="text-xs text-slate-500">
                  Batang positif (hijau) menunjukkan pencapaian melampaui target; batang negatif (merah) memerlukan akselerasi.
                </p>
              </div>
            </div>

            {/* Gap Bar Chart */}
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={indicatorGapData} margin={{ top: 15, right: 20, left: -10, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 9, fill: '#334155', fontWeight: 600 }}
                    interval={0}
                    angle={-35}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                    formatter={(val: any, name: any, item: any) => [
                      `Realisasi: ${item.payload.realisasi}${item.payload.satuan} (Target: ${item.payload.target}${item.payload.satuan}) | Gap: ${val > 0 ? '+' : ''}${val}`,
                      'Status Capaian',
                    ]}
                  />
                  <ReferenceLine y={0} stroke="#64748b" strokeWidth={1.5} />
                  <Bar dataKey="gap" name="Gap Target (Realisasi - Target)">
                    {indicatorGapData.map((entry, index) => (
                      <Cell
                        key={`gap-cell-${index}`}
                        fill={entry.gap >= 0 ? '#059669' : '#dc2626'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bobot Composition & Key SLA Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Donut Chart: Komposisi Bobot KPI */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-4">
              <h4 className="text-sm font-black text-slate-900 flex items-center justify-between">
                <span>Distribusi Bobot 17 Indikator KPI (Total 100%)</span>
                <span className="text-2xs text-slate-400 font-medium">Struktur Evaluasi</span>
              </h4>
              <p className="text-xs text-slate-500">
                Porsi pembobotan yang menentukan penilaian performansi branch dan kelayakan hak imbal jasa.
              </p>

              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryWeightData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ name, percent }: any) => `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`}
                    >
                      {categoryWeightData.map((entry, index) => (
                        <Cell key={`pie-cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0f172a', borderRadius: '10px', color: '#fff', fontSize: '11px' }}
                      formatter={(v: any) => [`${v}% Bobot`, 'Porsi']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Indicator Quick Summary Table */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs space-y-3 flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-black text-slate-900 flex items-center justify-between">
                  <span>Rekap Kepatuhan Indikator Utama</span>
                  <span className="text-2xs text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                    100% Bobot Aktif
                  </span>
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  {indicatorGapData.filter((i) => i.isAchieved).length} dari {indicatorGapData.length} indikator memenuhi atau melampaui target standar.
                </p>

                <div className="mt-3 divide-y divide-slate-100 max-h-60 overflow-y-auto pr-1">
                  {indicatorGapData.slice(0, 7).map((ind) => (
                    <div key={ind.no} className="py-2 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                          {ind.no}
                        </span>
                        <div>
                          <span className="font-bold text-slate-800">{ind.name}</span>
                          <span className="text-[10px] text-slate-400 block">Bobot {ind.bobot}% | Target {ind.target}{ind.satuan}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`font-bold ${ind.isAchieved ? 'text-emerald-600' : 'text-red-600'}`}>
                          {ind.realisasi}{ind.satuan}
                        </span>
                        <span className="text-[10px] text-slate-400 block">{ind.pencapaian}% Achv</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 text-2xs text-slate-400">
                Pencapaian rata-rata branch: <strong className="text-slate-700">{currentDataset.summary.pencapaianRataRata.toFixed(1)}%</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
