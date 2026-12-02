import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ChevronDown,
  Cpu,
  Database,
  Info,
  Layers,
  Map as MapIcon,
  MapPin,
  Minus,
  Plus,
  TrendingUp,
  Users
} from 'lucide-react';

interface AdoDashboardProps {
  activeSubTab?: 'all' | 'peta' | 'teknisi' | 'battlemap';
  setActiveSubTab?: (tab: 'all' | 'peta' | 'teknisi' | 'battlemap') => void;
}

type TerritoryTier = 'Inner' | 'Outer' | 'Wilsus';

interface StoGeometryItem {
  code: string;
  name: string;
  tier: TerritoryTier;
  alpro: {
    ftm: number;
    olt: number;
    odc: number;
    odp: number;
    feeder: number;
    distribusi: number;
  };
  lis: {
    total: number;
    b2c: number;
    b2b: number;
  };
  polygon: [number, number][];
}

interface ServiceAreaConfig {
  id: string;
  label: string;
  cityLabel: string;
  hasData: boolean;
  center: [number, number];
  zoom: number;
  alproPeriodLabel: string;
  lisLastPeriod: string;
  kpiOverall: string;
  kpiB2B: string;
  kpiB2C: string;
  kpiServiceDeliver: string;
  stoData: StoGeometryItem[];
}

const MADIUN_STOS_OCTOBER_2026: StoGeometryItem[] = [
  {
    code: 'MNZ',
    name: 'STO Madiun Kota',
    tier: 'Inner',
    alpro: { ftm: 6, olt: 12, odc: 38, odp: 2180, feeder: 28, distribusi: 274 },
    lis: { total: 6420, b2c: 6420, b2b: 0 },
    polygon: [
      [-7.575, 111.462],
      [-7.558, 111.505],
      [-7.566, 111.552],
      [-7.596, 111.568],
      [-7.624, 111.572],
      [-7.652, 111.552],
      [-7.664, 111.515],
      [-7.654, 111.472],
      [-7.622, 111.448],
      [-7.592, 111.446]
    ]
  },
  {
    code: 'CRB',
    name: 'STO Caruban (Mejayan - Saradan)',
    tier: 'Outer',
    alpro: { ftm: 4, olt: 8, odc: 25, odp: 1460, feeder: 20, distribusi: 184 },
    lis: { total: 3840, b2c: 3840, b2b: 0 },
    polygon: [
      [-7.452, 111.615],
      [-7.468, 111.662],
      [-7.484, 111.712],
      [-7.515, 111.758],
      [-7.555, 111.772],
      [-7.592, 111.745],
      [-7.604, 111.692],
      [-7.596, 111.635],
      [-7.588, 111.582],
      [-7.566, 111.552],
      [-7.528, 111.562],
      [-7.495, 111.590]
    ]
  },
  {
    code: 'KRE',
    name: 'STO Kare & Gemarang',
    tier: 'Outer',
    alpro: { ftm: 2, olt: 5, odc: 16, odp: 920, feeder: 13, distribusi: 112 },
    lis: { total: 2290, b2c: 2290, b2b: 0 },
    polygon: [
      [-7.596, 111.568],
      [-7.596, 111.635],
      [-7.604, 111.692],
      [-7.638, 111.718],
      [-7.676, 111.712],
      [-7.716, 111.684],
      [-7.734, 111.642],
      [-7.718, 111.592],
      [-7.684, 111.572],
      [-7.652, 111.552],
      [-7.624, 111.572]
    ]
  },
  {
    code: 'UTR',
    name: 'STO Uteran (Geger - Dolopo)',
    tier: 'Outer',
    alpro: { ftm: 3, olt: 7, odc: 21, odp: 1242, feeder: 16, distribusi: 153 },
    lis: { total: 3180, b2c: 3180, b2b: 0 },
    polygon: [
      [-7.654, 111.472],
      [-7.664, 111.515],
      [-7.652, 111.552],
      [-7.684, 111.572],
      [-7.718, 111.592],
      [-7.752, 111.572],
      [-7.772, 111.532],
      [-7.768, 111.482],
      [-7.738, 111.448],
      [-7.694, 111.448]
    ]
  }
];

const SERVICE_AREA_LIST: ServiceAreaConfig[] = [
  {
    id: 'MADIUN',
    label: 'SA Madiun',
    cityLabel: 'Madiun',
    hasData: true,
    center: [-7.61, 111.59],
    zoom: 10,
    alproPeriodLabel: 'Oktober 2026',
    lisLastPeriod: '926',
    kpiOverall: '0.0%',
    kpiB2B: '0.0%',
    kpiB2C: '0.0%',
    kpiServiceDeliver: '0.0%',
    stoData: MADIUN_STOS_OCTOBER_2026
  },
  {
    id: 'MAGETAN',
    label: 'SA Magetan',
    cityLabel: 'Magetan',
    hasData: false,
    center: [-7.6534, 111.3323],
    zoom: 10,
    alproPeriodLabel: 'Awaiting data integration',
    lisLastPeriod: '—',
    kpiOverall: '0.0%',
    kpiB2B: '0.0%',
    kpiB2C: '0.0%',
    kpiServiceDeliver: '0.0%',
    stoData: []
  },
  {
    id: 'PONOROGO',
    label: 'SA Ponorogo',
    cityLabel: 'Ponorogo',
    hasData: false,
    center: [-7.8687, 111.4616],
    zoom: 10,
    alproPeriodLabel: 'Awaiting data integration',
    lisLastPeriod: '—',
    kpiOverall: '0.0%',
    kpiB2B: '0.0%',
    kpiB2C: '0.0%',
    kpiServiceDeliver: '0.0%',
    stoData: []
  },
  {
    id: 'TRENGGALEK',
    label: 'SA Trenggalek',
    cityLabel: 'Trenggalek',
    hasData: false,
    center: [-8.0531, 111.7082],
    zoom: 10,
    alproPeriodLabel: 'Awaiting data integration',
    lisLastPeriod: '—',
    kpiOverall: '0.0%',
    kpiB2B: '0.0%',
    kpiB2C: '0.0%',
    kpiServiceDeliver: '0.0%',
    stoData: []
  },
  {
    id: 'KEDIRI',
    label: 'SA Kediri',
    cityLabel: 'Kediri',
    hasData: false,
    center: [-7.8166, 112.0114],
    zoom: 11,
    alproPeriodLabel: 'Awaiting data integration',
    lisLastPeriod: '—',
    kpiOverall: '0.0%',
    kpiB2B: '0.0%',
    kpiB2C: '0.0%',
    kpiServiceDeliver: '0.0%',
    stoData: []
  },
  {
    id: 'PARE',
    label: 'SA Pare',
    cityLabel: 'Pare',
    hasData: false,
    center: [-7.7667, 112.1965],
    zoom: 11,
    alproPeriodLabel: 'Awaiting data integration',
    lisLastPeriod: '—',
    kpiOverall: '0.0%',
    kpiB2B: '0.0%',
    kpiB2C: '0.0%',
    kpiServiceDeliver: '0.0%',
    stoData: []
  },
  {
    id: 'NGANJUK',
    label: 'SA Nganjuk',
    cityLabel: 'Nganjuk',
    hasData: false,
    center: [-7.6042, 111.9035],
    zoom: 10,
    alproPeriodLabel: 'Awaiting data integration',
    lisLastPeriod: '—',
    kpiOverall: '0.0%',
    kpiB2B: '0.0%',
    kpiB2C: '0.0%',
    kpiServiceDeliver: '0.0%',
    stoData: []
  }
];

const TIER_COLORS: Record<TerritoryTier, string> = {
  Inner: '#2563eb',
  Outer: '#10b981',
  Wilsus: '#8b5cf6'
};

const formatNumber = (val: number) => val.toLocaleString('en-US');

export default function AdoDashboard(_props: AdoDashboardProps) {
  const [selectedSaId, setSelectedSaId] = useState<string>('MADIUN');
  const [selectedStoCode, setSelectedStoCode] = useState<string | null>(null);
  const [activeTierFilter, setActiveTierFilter] = useState<TerritoryTier | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const polygonLayerRef = useRef<L.LayerGroup | null>(null);

  const currentSa = useMemo(
    () => SERVICE_AREA_LIST.find((sa) => sa.id === selectedSaId) || SERVICE_AREA_LIST[0],
    [selectedSaId]
  );

  const visibleStos = useMemo(() => {
    if (!activeTierFilter) return currentSa.stoData;
    const filtered = currentSa.stoData.filter((s) => s.tier === activeTierFilter);
    return filtered.length > 0 ? filtered : currentSa.stoData;
  }, [currentSa, activeTierFilter]);

  const selectedSto = useMemo(
    () => currentSa.stoData.find((s) => s.code === selectedStoCode) || null,
    [currentSa, selectedStoCode]
  );

  // Aggregate metrics (either all STOs in selected SA or selected STO)
  const aggregatedMetrics = useMemo(() => {
    const targetList = selectedSto ? [selectedSto] : currentSa.stoData;
    return targetList.reduce(
      (acc, sto) => {
        acc.ftm += sto.alpro.ftm;
        acc.olt += sto.alpro.olt;
        acc.odc += sto.alpro.odc;
        acc.odp += sto.alpro.odp;
        acc.feeder += sto.alpro.feeder;
        acc.distribusi += sto.alpro.distribusi;
        acc.lisTotal += sto.lis.total;
        acc.lisB2c += sto.lis.b2c;
        acc.lisB2b += sto.lis.b2b;
        return acc;
      },
      {
        ftm: 0,
        olt: 0,
        odc: 0,
        odp: 0,
        feeder: 0,
        distribusi: 0,
        lisTotal: 0,
        lisB2c: 0,
        lisB2b: 0
      }
    );
  }, [currentSa, selectedSto]);

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [-7.61, 111.59],
      zoom: 10,
      zoomControl: false,
      attributionControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18
    }).addTo(map);

    mapInstanceRef.current = map;

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Recenter map when Service Area changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setView(currentSa.center, currentSa.zoom, { animate: true });
  }, [currentSa]);

  // Render STO Geometry Polygons
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (polygonLayerRef.current) {
      map.removeLayer(polygonLayerRef.current);
    }

    const layerGroup = L.layerGroup();

    currentSa.stoData.forEach((sto) => {
      const isSelected = selectedStoCode === sto.code;
      const isDimmedByTier = activeTierFilter !== null && sto.tier !== activeTierFilter;
      const strokeColor = activeTierFilter ? TIER_COLORS[sto.tier] : '#2563eb';

      const polygon = L.polygon(sto.polygon, {
        color: isSelected ? '#1d4ed8' : strokeColor,
        weight: isSelected ? 3 : 2,
        opacity: isDimmedByTier ? 0.25 : 0.92,
        fillColor: strokeColor,
        fillOpacity: isDimmedByTier ? 0.04 : isSelected ? 0.26 : 0.14
      });

      polygon.bindTooltip(
        `<div style="font-family: ui-sans-serif, system-ui, sans-serif; font-size: 11px; line-height: 1.4; padding: 2px 4px;">
          <div style="font-weight: 700; color: #0f172a;">${sto.name} (${sto.code})</div>
          <div style="color: #475569;">Tier: <b>${sto.tier}</b> · ODP: <b>${formatNumber(sto.alpro.odp)}</b> · LIS: <b>${formatNumber(sto.lis.total)}</b></div>
        </div>`,
        { sticky: true, direction: 'top', offset: [0, -6] }
      );

      polygon.on('click', () => {
        setSelectedStoCode((prev) => (prev === sto.code ? null : sto.code));
      });

      polygon.addTo(layerGroup);
    });

    layerGroup.addTo(map);
    polygonLayerRef.current = layerGroup;
  }, [currentSa, selectedStoCode, activeTierFilter]);

  const handleSelectSa = (saId: string) => {
    setSelectedSaId(saId);
    setSelectedStoCode(null);
    setActiveTierFilter(null);
  };

  const handleToggleTier = (tier: TerritoryTier) => {
    setActiveTierFilter((prev) => (prev === tier ? null : tier));
  };

  const stoCountBadge = !currentSa.hasData
    ? 'PENDING DATA'
    : selectedSto
      ? `1 STO (${selectedSto.code})`
      : `${currentSa.stoData.length} STO`;

  return (
    <div id="ado-dashboard-page" className="space-y-5 pb-6">
      {/* TOP HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold tracking-[0.09em] text-slate-500 uppercase">
            OPERATIONS INTELLIGENCE
          </div>
          <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tracking-tight leading-tight mt-0.5">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
            A unified view of territory, infrastructure, people, customer data, and performance.
          </p>
        </div>

        {/* SERVICE AREA SELECTOR BOX */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs px-4 py-3 min-w-[260px] sm:min-w-[285px]">
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-[0.08em] text-slate-500 uppercase mb-2">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span>SERVICE AREA</span>
          </div>
          <div className="relative">
            <select
              aria-label="Filter Service Area"
              value={selectedSaId}
              onChange={(e) => handleSelectSa(e.target.value)}
              className="w-full appearance-none bg-white border border-slate-200 hover:border-slate-300 rounded-xl pl-3.5 pr-9 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 cursor-pointer transition-colors"
            >
              {SERVICE_AREA_LIST.map((sa) => (
                <option key={sa.id} value={sa.id}>
                  {sa.hasData ? sa.label : `${sa.label} (Pending data)`}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* MAIN BENTO LAYOUT */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* LEFT COLUMN: TERRITORY OVERVIEW MAP */}
        <section
          id="ado-section-map"
          className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 flex flex-col"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100/80 flex items-center justify-center text-blue-600 shrink-0">
                <MapIcon className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 leading-tight">Territory Overview</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {currentSa.hasData
                    ? `${currentSa.cityLabel} · ${visibleStos.length} STO${selectedSto ? ` · ${selectedSto.code}` : ''}`
                    : `${currentSa.cityLabel} · Pending data`}
                </p>
              </div>
            </div>

            {selectedSto && (
              <button
                type="button"
                onClick={() => setSelectedStoCode(null)}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap"
              >
                Show all {currentSa.stoData.length} STO
              </button>
            )}
          </div>

          {/* LEAFLET MAP VIEWPORT */}
          <div className="relative mt-4 flex-1 min-h-[470px] rounded-xl overflow-hidden border border-slate-200/90 bg-slate-100">
            <div ref={mapContainerRef} className="w-full h-full min-h-[470px] z-10" />

            {/* TOP-LEFT ZOOM CONTROLS */}
            <div className="absolute top-3 left-3 z-[400] flex flex-col bg-white rounded-lg border border-slate-300/90 shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => mapInstanceRef.current?.zoomIn()}
                className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 border-b border-slate-200 transition-colors cursor-pointer"
                title="Zoom in"
                aria-label="Zoom in"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => mapInstanceRef.current?.zoomOut()}
                className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Zoom out"
                aria-label="Zoom out"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>

            {/* BOTTOM-LEFT LEGEND BOX */}
            <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur-xs rounded-xl border border-slate-200/90 shadow-sm px-3 py-2 flex items-center gap-3 text-xs font-medium text-slate-700">
              {(['Inner', 'Outer', 'Wilsus'] as TerritoryTier[]).map((tier) => {
                const isActive = activeTierFilter === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => handleToggleTier(tier)}
                    className={`flex items-center gap-1.5 cursor-pointer transition-opacity whitespace-nowrap ${
                      activeTierFilter && !isActive ? 'opacity-45 hover:opacity-80' : 'opacity-100'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: TIER_COLORS[tier] }}
                    />
                    <span className={isActive ? 'font-bold text-slate-900' : ''}>{tier}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* FOOTER CAPTION */}
          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>
              {!currentSa.hasData
                ? `Awaiting STO geometry integration for ${currentSa.label}.`
                : selectedSto
                  ? `Showing ${selectedSto.name} (${selectedSto.code}) geometry within ${currentSa.cityLabel}.`
                  : `Showing STO geometry within ${currentSa.cityLabel}.`}
            </span>
          </div>
        </section>

        {/* RIGHT COLUMN: 4 MODULE CARDS + BOTTOM KPI PERFORMANCE CARD */}
        <div className="xl:col-span-7 flex flex-col gap-5">
          {/* 2x2 MODULE CARDS GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* CARD 1: ALPRO */}
            <section className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100/80 flex items-center justify-center text-blue-600 shrink-0">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold text-slate-900 tracking-wide uppercase">
                        ALPRO
                      </h3>
                      <p className="text-[11px] text-slate-500">ADO-01 · Product Roll-up</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold tracking-wide whitespace-nowrap shrink-0">
                    {stoCountBadge}
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 mt-3 mb-3">
                  {currentSa.hasData
                    ? `Last period: ${currentSa.alproPeriodLabel}`
                    : 'Product roll-up · Awaiting data integration'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'FTM', value: formatNumber(aggregatedMetrics.ftm) },
                  { label: 'OLT', value: formatNumber(aggregatedMetrics.olt) },
                  { label: 'ODC', value: formatNumber(aggregatedMetrics.odc) },
                  { label: 'ODP', value: formatNumber(aggregatedMetrics.odp) },
                  { label: 'Feeder', value: formatNumber(aggregatedMetrics.feeder) },
                  { label: 'Distribusi', value: formatNumber(aggregatedMetrics.distribusi) }
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50/75 border border-slate-200/75 px-3.5 py-2.5"
                  >
                    <div className="text-[11px] font-medium text-slate-500">{item.label}</div>
                    <div className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* CARD 2: ALKER */}
            <section className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100/80 flex items-center justify-center text-emerald-600 shrink-0">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold text-slate-900 tracking-wide uppercase">
                        ALKER
                      </h3>
                      <p className="text-[11px] text-slate-500">ADO-02 · Infrastructure</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold tracking-wider uppercase whitespace-nowrap shrink-0">
                    PENDING DATA
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 mt-3 mb-3">
                  Infrastructure condition · Awaiting data integration
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Active Nodes', value: '0', sub: 'Connected' },
                  { label: 'Availability', value: '0%', sub: 'Network uptime' },
                  { label: 'Maintenance', value: '0', sub: 'Scheduled' },
                  { label: 'Open Issues', value: '0', sub: 'Need follow-up' }
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50/75 border border-slate-200/75 px-3.5 py-2.5 flex flex-col justify-between min-h-[76px]"
                  >
                    <div className="text-[11px] font-medium text-slate-500">{item.label}</div>
                    <div className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                      {item.value}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{item.sub}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* CARD 3: NAKER */}
            <section
              id="ado-section-technicians"
              className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-violet-50 border border-violet-100/80 flex items-center justify-center text-violet-600 shrink-0">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold text-slate-900 tracking-wide uppercase">
                        NAKER
                      </h3>
                      <p className="text-[11px] text-slate-500">ADO-03 · Workforce Composition</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 text-[10px] font-bold tracking-wider uppercase whitespace-nowrap shrink-0">
                    PENDING DATA
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 mt-3 mb-3">
                  Workforce composition · Awaiting data integration
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'Naker', value: '0' },
                  { label: 'Alker', value: '0' },
                  { label: 'GM OVPPM', value: '0' },
                  { label: 'Manager', value: '0' },
                  { label: 'Officer 1', value: '0' },
                  { label: 'Officer 2', value: '0' }
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50/75 border border-slate-200/75 px-3.5 py-2.5"
                  >
                    <div className="text-[11px] font-medium text-slate-500">{item.label}</div>
                    <div className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* CARD 4: LIS */}
            <section className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-100/80 flex items-center justify-center text-amber-600 shrink-0">
                      <Database className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold text-slate-900 tracking-wide uppercase">
                        LIS
                      </h3>
                      <p className="text-[11px] text-slate-500">ADO-04 · Customer Data</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold tracking-wider uppercase tabular-nums whitespace-nowrap shrink-0">
                    {currentSa.hasData ? `${formatNumber(aggregatedMetrics.lisTotal)} TOTAL` : 'PENDING DATA'}
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 mt-3 mb-3">
                  {currentSa.hasData
                    ? `Last period: ${currentSa.lisLastPeriod}`
                    : 'Customer data · Awaiting data integration'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'TOTAL LIS', value: formatNumber(aggregatedMetrics.lisTotal) },
                  { label: 'B2C', value: formatNumber(aggregatedMetrics.lisB2c) },
                  { label: 'B2B', value: formatNumber(aggregatedMetrics.lisB2b) }
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-slate-50/75 border border-slate-200/75 px-3.5 py-2.5"
                  >
                    <div className="text-[11px] font-medium text-slate-500">{item.label}</div>
                    <div className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* BOTTOM FULL-WIDTH CARD: KPI PERFORMANCE */}
          <section
            id="ado-section-battlemap"
            className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 mt-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-600 shrink-0" />
                  <h3 className="text-sm font-extrabold text-slate-900">KPI Performance</h3>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Performance snapshot · awaiting data integration
                </p>
              </div>

              <div className="flex items-baseline gap-1 shrink-0">
                <span className="text-2xl font-extrabold text-blue-600 tabular-nums">
                  {currentSa.kpiOverall}
                </span>
                <span className="text-xs font-semibold text-blue-600">Overall</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
              {[
                { label: 'B2B', value: currentSa.kpiB2B },
                { label: 'B2C', value: currentSa.kpiB2C },
                { label: 'Service Deliver', value: currentSa.kpiServiceDeliver }
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-slate-50/75 border border-slate-200/75 px-4 py-3"
                >
                  <div className="text-[11px] font-medium text-slate-500">{item.label}</div>
                  <div className="text-lg font-extrabold text-slate-900 tabular-nums mt-1">
                    {item.value}
                  </div>
                  <div className="text-xs font-semibold text-emerald-600 mt-1">—</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
