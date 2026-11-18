import React, { useState, useMemo, useRef, useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Users,
  Shield,
  Swords,
  Search,
  Layers,
  Navigation,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Radio,
  Compass,
  Filter,
  Table as TableIcon,
  BarChart3,
  ChevronRight,
  Globe,
  Wifi,
  Target,
  UserCheck,
  Wrench,
  Sparkles,
  Info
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
  Cell
} from 'recharts';
import {
  ADO_MADIUN_SECTORS,
  AdoSectorData,
  getGroupedServiceAreas
} from '../data/adoMadiunData';
import AIEvaluationModal, { AIEvaluationButton } from './AIEvaluationModal';
import { useLanguage } from '../lib/i18n';

interface AdoDashboardProps {
  activeSubTab?: 'all' | 'peta' | 'teknisi' | 'battlemap';
  setActiveSubTab?: (tab: 'all' | 'peta' | 'teknisi' | 'battlemap') => void;
}

export default function AdoDashboard({
  activeSubTab = 'all',
  setActiveSubTab
}: AdoDashboardProps) {
  const { t, language, isEn } = useLanguage();

  // Filters
  const [selectedSA, setSelectedSA] = useState<string>('ALL');
  const [selectedMitra, setSelectedMitra] = useState<string>('ALL');
  const [selectedZone, setSelectedZone] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Map Interactive States
  const [mapTheme, setMapTheme] = useState<'street' | 'satellite'>('street');
  const [mapLayerMode, setMapLayerMode] = useState<'teknisi' | 'kecamatan' | 'battlemap'>('teknisi');
  const [selectedSector, setSelectedSector] = useState<AdoSectorData>(ADO_MADIUN_SECTORS[0]);
  const [showKecamatanPins, setShowKecamatanPins] = useState<boolean>(true);

  // AI Evaluation Modal State
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiEvalConfig, setAiEvalConfig] = useState<{
    tableName: string;
    summaryMetrics: Record<string, any>;
    sampleRows: Record<string, any>[];
    filterContext?: Record<string, any>;
    promptNote?: string;
  }>({
    tableName: '',
    summaryMetrics: {},
    sampleRows: []
  });

  const handleOpenAiEvaluation = (
    tableName: string,
    summaryMetrics: Record<string, any>,
    sampleRows: Record<string, any>[],
    filterContext?: Record<string, any>,
    promptNote?: string
  ) => {
    setAiEvalConfig({
      tableName,
      summaryMetrics,
      sampleRows,
      filterContext,
      promptNote
    });
    setAiModalOpen(true);
  };

  // Leaflet Refs
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);

  // Scroll to section when subTab changes from sidebar
  useEffect(() => {
    if (activeSubTab === 'peta') {
      document.getElementById('ado-section-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (activeSubTab === 'teknisi') {
      document.getElementById('ado-section-technicians')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (activeSubTab === 'battlemap') {
      document.getElementById('ado-section-battlemap')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeSubTab]);

  // Filtered sectors
  const filteredSectors = useMemo(() => {
    return ADO_MADIUN_SECTORS.filter((sec) => {
      const matchSA = selectedSA === 'ALL' || sec.serviceArea === selectedSA;
      const matchMitra = selectedMitra === 'ALL' || sec.mitra === selectedMitra;
      const matchZone = selectedZone === 'ALL' || sec.battleZoneStatus === selectedZone;

      if (!matchSA || !matchMitra || !matchZone) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const inSektor = sec.sektor.toLowerCase().includes(q);
      const inSA = sec.serviceArea.toLowerCase().includes(q);
      const inKab = sec.kabupatenKota.toLowerCase().includes(q);
      const inMitra = sec.mitra.toLowerCase().includes(q);
      const inSto = sec.stoCodes.some((s) => s.toLowerCase().includes(q));
      const inKec = sec.kecamatanList.some((k) => k.toLowerCase().includes(q));
      const inComp = sec.competitors.some((c) => c.name.toLowerCase().includes(q));

      return inSektor || inSA || inKab || inMitra || inSto || inKec || inComp;
    });
  }, [selectedSA, selectedMitra, selectedZone, searchQuery]);

  // Grouped Service Areas for the Official Reference Tables
  const groupedServiceAreas = useMemo(() => getGroupedServiceAreas(), []);

  // Filtered Grouped Service Areas
  const filteredGroupedSAs = useMemo(() => {
    const allowedIds = new Set(filteredSectors.map((s) => s.id));
    return groupedServiceAreas
      .map((group) => {
        const matchingSectors = group.sectors.filter((s) => allowedIds.has(s.id));
        return {
          ...group,
          sectors: matchingSectors,
          totalTechProv: matchingSectors.reduce((acc, s) => acc + s.techProvisioning, 0),
          totalTechAssu: matchingSectors.reduce((acc, s) => acc + s.techAssurance, 0),
          totalTechAll: matchingSectors.reduce((acc, s) => acc + s.totalTech, 0)
        };
      })
      .filter((g) => g.sectors.length > 0);
  }, [groupedServiceAreas, filteredSectors]);

  // Totals across filtered sectors
  const summaryStats = useMemo(() => {
    const totalProv = filteredSectors.reduce((sum, s) => sum + s.techProvisioning, 0);
    const totalAssu = filteredSectors.reduce((sum, s) => sum + s.techAssurance, 0);
    const totalTech = totalProv + totalAssu;
    const totalKecamatan = filteredSectors.reduce((sum, s) => sum + s.kecamatanList.length, 0);
    const redZones = filteredSectors.filter((s) => s.battleZoneStatus === 'RED ZONE').length;
    const amberZones = filteredSectors.filter((s) => s.battleZoneStatus === 'AMBER ZONE').length;
    const greenZones = filteredSectors.filter((s) => s.battleZoneStatus === 'GREEN ZONE').length;
    const avgShare =
      filteredSectors.length > 0
        ? (filteredSectors.reduce((sum, s) => sum + s.telkomMarketShare, 0) / filteredSectors.length).toFixed(1)
        : '0.0';

    // Mitra breakdown
    const byMitra = {
      'TELKOM AKSES': { prov: 0, assu: 0, total: 0, sectors: 0 },
      'PT. DKU': { prov: 0, assu: 0, total: 0, sectors: 0 },
      'PT. GTI': { prov: 0, assu: 0, total: 0, sectors: 0 }
    };
    filteredSectors.forEach((s) => {
      byMitra[s.mitra].prov += s.techProvisioning;
      byMitra[s.mitra].assu += s.techAssurance;
      byMitra[s.mitra].total += s.totalTech;
      byMitra[s.mitra].sectors += 1;
    });

    return {
      totalProv,
      totalAssu,
      totalTech,
      totalKecamatan,
      redZones,
      amberZones,
      greenZones,
      avgShare,
      byMitra
    };
  }, [filteredSectors]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        center: [-7.78, 111.68],
        zoom: 9,
        zoomControl: false,
        attributionControl: true
      });
    }

    const map = mapInstanceRef.current;

    // Remove old tile layers
    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    const tileUrl =
      mapTheme === 'satellite'
        ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const tileAttribution =
      mapTheme === 'satellite'
        ? '&copy; Esri &mdash; Satellite Imagery'
        : '&copy; OpenStreetMap contributors — Peta Kota & Kecamatan Riil';

    L.tileLayer(tileUrl, {
      attribution: tileAttribution,
      maxZoom: 18
    }).addTo(map);

    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 150);
  }, [mapTheme]);

  // Cleanup map on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Render Map Layers (Polygons, Sector Technician Badges, Real Kecamatan Pins, Fiber Trunk Links)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (overlayLayerRef.current) {
      map.removeLayer(overlayLayerRef.current);
    }

    const group = L.layerGroup();

    // 1. Backbone Fiber Links connecting Branch Madiun Service Areas
    const backboneRoutes: [number, number][][] = [
      [
        [-7.4022, 111.4442], // Ngawi
        [-7.5492, 111.6534], // Caruban (Madiun 2)
        [-7.6298, 111.5239], // Kota Madiun (Madiun 1)
        [-7.6534, 111.3323]  // Magetan
      ],
      [
        [-7.6298, 111.5239], // Kota Madiun
        [-7.6945, 111.5012], // Madiun 3 (Geger/Uteran)
        [-7.8480, 111.4616], // Ponorogo 1
        [-7.9420, 111.4880], // Ponorogo 2
        [-8.1945, 111.1025]  // Pacitan
      ],
      [
        [-7.9420, 111.4880], // Ponorogo 2
        [-8.0531, 111.7082], // Trenggalek
        [-7.9015, 111.9890], // Ngadiluwih
        [-7.8166, 112.0114]  // Kediri
      ],
      [
        [-7.5492, 111.6534], // Caruban
        [-7.6042, 111.9035], // Nganjuk
        [-7.6095, 112.0515], // Warujayeng
        [-7.8012, 111.9465], // Mojoroto
        [-7.8166, 112.0114], // Kediri
        [-7.8135, 112.0942], // Gurah
        [-7.7667, 112.1965]  // Pare
      ]
    ];

    backboneRoutes.forEach((route) => {
      L.polyline(route, {
        color: mapTheme === 'satellite' ? '#38bdf8' : '#475569',
        weight: 2,
        dashArray: '5, 6',
        opacity: 0.65
      }).addTo(group);
    });

    // 2. Render Each Sector Polygon & Center Marker
    filteredSectors.forEach((sec) => {
      const isSelected = selectedSector?.id === sec.id;

      // Determine polygon color based on active layer mode
      let polyColor = sec.color;
      if (mapLayerMode === 'battlemap') {
        if (sec.battleZoneStatus === 'RED ZONE') polyColor = '#dc2626';
        else if (sec.battleZoneStatus === 'AMBER ZONE') polyColor = '#d97706';
        else polyColor = '#059669';
      } else if (mapLayerMode === 'kecamatan') {
        if (sec.mitra === 'TELKOM AKSES') polyColor = '#dc2626';
        else if (sec.mitra === 'PT. DKU') polyColor = '#2563eb';
        else polyColor = '#7c3aed';
      }

      const polygon = L.polygon(sec.polygonCoords, {
        color: isSelected ? '#0f172a' : polyColor,
        weight: isSelected ? 3 : 1.8,
        fillColor: polyColor,
        fillOpacity: isSelected ? 0.28 : 0.14,
        dashArray: isSelected ? undefined : '4, 4'
      });

      polygon.on('click', () => {
        setSelectedSector(sec);
      });

      polygon.addTo(group);

      // 3. Draw Real Kecamatan Pins inside the sector if enabled or in 'kecamatan' mode
      if (showKecamatanPins || mapLayerMode === 'kecamatan' || isSelected) {
        sec.kecamatanPoints.forEach((kec) => {
          const kecMarker = L.circleMarker([kec.lat, kec.lng], {
            radius: isSelected ? 5.5 : 4,
            fillColor: kec.isHotspot ? '#ef4444' : '#0284c7',
            color: '#ffffff',
            weight: 1.5,
            fillOpacity: 0.9
          });

          kecMarker.bindTooltip(
            `<div style="font-family: sans-serif; font-size: 10.5px; line-height: 1.35; padding: 2px 4px;">
              <div style="font-weight: 800; color: #0f172a;">📍 ${kec.name}</div>
              <div style="color: #475569; font-size: 10px;">Sektor: <b>${sec.sektor}</b> (SA ${sec.serviceArea})</div>
              <div style="color: #475569; font-size: 10px;">Mitra: <b>${sec.mitra}</b> | Teknisi: <b>${sec.totalTech}</b> (P:${sec.techProvisioning} / A:${sec.techAssurance})</div>
              ${
                kec.isHotspot
                  ? `<div style="color: #dc2626; font-weight: 700; font-size: 9.5px; margin-top: 2px;">⚔️ Titik Temu Kompetitor: ${sec.dominantCompetitor}</div>`
                  : `<div style="color: #059669; font-weight: 700; font-size: 9.5px; margin-top: 2px;">🛡️ Area Dominasi Telkom</div>`
              }
            </div>`,
            {
              direction: 'top',
              offset: [0, -4],
              permanent: isSelected && mapLayerMode === 'kecamatan'
            }
          );

          kecMarker.on('click', () => {
            setSelectedSector(sec);
          });

          kecMarker.addTo(group);
        });
      }

      // 4. Custom HTML DivIcon Badge at Sector Center showing Sector Name + Technician Counts / Battle Info
      const mitraBg =
        sec.mitra === 'TELKOM AKSES'
          ? '#dc2626'
          : sec.mitra === 'PT. DKU'
          ? '#2563eb'
          : '#7c3aed';

      const zoneBadgeColor =
        sec.battleZoneStatus === 'RED ZONE'
          ? '#dc2626'
          : sec.battleZoneStatus === 'AMBER ZONE'
          ? '#d97706'
          : '#059669';

      const badgeHtml =
        mapLayerMode === 'battlemap'
          ? `
          <div style="
            background: ${isSelected ? '#0f172a' : '#ffffff'};
            color: ${isSelected ? '#ffffff' : '#0f172a'};
            border: 2px solid ${zoneBadgeColor};
            border-radius: 10px;
            padding: 4px 7px;
            box-shadow: 0 4px 12px rgba(15,23,42,0.22);
            font-family: ui-sans-serif, system-ui, sans-serif;
            min-width: 118px;
            text-align: center;
            transform: translate(-50%, -50%) ${isSelected ? 'scale(1.08)' : 'scale(1)'};
            transition: all 0.15s ease;
          ">
            <div style="font-size: 9.5px; font-weight: 900; letter-spacing: 0.03em; background: ${zoneBadgeColor}; color: #fff; border-radius: 5px; padding: 1px 5px; margin-bottom: 3px; white-space: nowrap;">
              ${sec.sektor} • ${sec.telkomMarketShare}%
            </div>
            <div style="font-size: 9px; font-weight: 700; color: ${isSelected ? '#cbd5e1' : '#475569'}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 125px;">
              vs ${sec.competitors[0]?.name || 'Kompetitor'}
            </div>
          </div>
        `
          : `
          <div style="
            background: ${isSelected ? '#0f172a' : '#ffffff'};
            color: ${isSelected ? '#ffffff' : '#0f172a'};
            border: 2px solid ${isSelected ? '#f59e0b' : mitraBg};
            border-radius: 10px;
            padding: 4px 7px;
            box-shadow: 0 4px 12px rgba(15,23,42,0.22);
            font-family: ui-sans-serif, system-ui, sans-serif;
            min-width: 112px;
            text-align: center;
            transform: translate(-50%, -50%) ${isSelected ? 'scale(1.08)' : 'scale(1)'};
            transition: all 0.15s ease;
          ">
            <div style="font-size: 9.5px; font-weight: 900; letter-spacing: 0.03em; background: ${mitraBg}; color: #fff; border-radius: 5px; padding: 1px 5px; margin-bottom: 3px; white-space: nowrap;">
              ${sec.sektor} (${sec.totalTech})
            </div>
            <div style="display: flex; justify-content: center; gap: 4px; font-size: 9px; font-family: ui-monospace, monospace; font-weight: 800;">
              <span style="color: ${isSelected ? '#fbbf24' : '#d97706'};">P:${sec.techProvisioning}</span>
              <span style="color: #94a3b8;">|</span>
              <span style="color: ${isSelected ? '#38bdf8' : '#0284c7'};">A:${sec.techAssurance}</span>
            </div>
          </div>
        `;

      const sectorIcon = L.divIcon({
        className: 'ado-sector-custom-badge',
        html: badgeHtml,
        iconSize: [0, 0]
      });

      const centerMarker = L.marker(sec.centerCoord, { icon: sectorIcon });
      centerMarker.on('click', () => {
        setSelectedSector(sec);
      });
      centerMarker.addTo(group);
    });

    group.addTo(map);
    overlayLayerRef.current = group;
  }, [filteredSectors, selectedSector, mapLayerMode, showKecamatanPins, mapTheme]);

  // Focus map on selected sector when user clicks a sector in the side list or table
  const handleFocusSectorOnMap = (sec: AdoSectorData, scrollMap = false) => {
    setSelectedSector(sec);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(sec.centerCoord, 11, { animate: true });
    }
    if (scrollMap) {
      document.getElementById('ado-section-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetMapBounds = () => {
    if (mapInstanceRef.current && filteredSectors.length > 0) {
      const bounds = L.latLngBounds(filteredSectors.map((s) => s.centerCoord));
      mapInstanceRef.current.fitBounds(bounds, { padding: [45, 45], maxZoom: 10 });
    }
  };

  // Chart data comparing Provisioning vs Assurance per Sector
  const chartData = useMemo(() => {
    return filteredSectors.map((s) => ({
      name: s.sektor,
      serviceArea: s.serviceArea,
      mitra: s.mitra,
      Provisioning: s.techProvisioning,
      Assurance: s.techAssurance,
      Total: s.totalTech,
      Kecamatan: s.kecamatanList.length
    }));
  }, [filteredSectors]);

  return (
    <div className="space-y-6 pb-10" id="ado-dashboard-page">
      {/* 1. TOP BANNER & EXECUTIVE KPI SUMMARY */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 lg:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200/80">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-red-600">
              <span>{isEn ? 'Branch Madiun (Madiun - Kediri Region)' : 'Branch Madiun (Witel Madiun - Kediri)'}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? '7 Service Areas' : '7 Service Area'}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? '16 Operational Sectors' : '16 Sektor Operasional'}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? 'Real City/District Map' : 'Peta Kota/Kecamatan Riil'}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {isEn
                ? 'ADO — Operational Area Analysis & Branch Madiun Competitor Battle Map'
                : 'ADO — Analisis Daerah Operasi & Battle Map Kompetitor Branch Madiun'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-4xl leading-relaxed">
              {isEn
                ? 'Integrated real city and district mapping across 16 Sectors, workforce deployment of Provisioning (42 Personnel) & Assurance (104 Personnel) with contractor partners, and ISP competitor battle map across each territory.'
                : 'Pemetaan terpadu wilayah kota/kecamatan riil di 16 Sektor, distribusi jumlah teknisi Provisioning (42 Personel) & Assurance (104 Personel) beserta mitra pelaksana, serta peta persaingan penyedia layanan internet (ISP) di setiap wilayah.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <AIEvaluationButton
              onClick={() => {
                handleOpenAiEvaluation(
                  'Analisis Daerah Operasi (ADO) Branch Madiun - Peta Sektor, Teknisi & Battle Map ISP',
                  {
                    'Total Service Area': '7 SA (Madiun, Magetan, Ponorogo, Trenggalek, Kediri, Pare, Nganjuk)',
                    'Total Sektor Operasional': `${filteredSectors.length} Sektor`,
                    'Total Cakupan Kecamatan Riil': `${summaryStats.totalKecamatan} Kecamatan`,
                    'Total Teknisi Provisioning (PSB)': `${summaryStats.totalProv} Teknisi`,
                    'Total Teknisi Assurance (IOAN)': `${summaryStats.totalAssu} Teknisi`,
                    'Grand Total Teknisi Lapangan': `${summaryStats.totalTech} Teknisi`,
                    'Komposisi Mitra': `Telkom Akses (${summaryStats.byMitra['TELKOM AKSES'].total}), PT. DKU (${summaryStats.byMitra['PT. DKU'].total}), PT. GTI (${summaryStats.byMitra['PT. GTI'].total})`,
                    'Zona Persaingan ISP (Battle Map)': `${summaryStats.redZones} Red Zone, ${summaryStats.amberZones} Amber Zone, ${summaryStats.greenZones} Green Zone`
                  },
                  filteredSectors.map((s) => ({
                    'Service Area': s.serviceArea,
                    Sektor: s.sektor,
                    Mitra: s.mitra,
                    'Teknisi Provisioning': s.techProvisioning,
                    'Teknisi Assurance': s.techAssurance,
                    'Total Teknisi': s.totalTech,
                    'Cakupan Kecamatan': s.kecamatanList.join(', '),
                    'Status Battle Zone': s.battleZoneStatus,
                    'Kompetitor Dominan': s.dominantCompetitor,
                    'Market Share Telkom': `${s.telkomMarketShare}%`,
                    'Strategi Counter': s.counterStrategy
                  })),
                  {
                    'Filter SA': selectedSA,
                    'Filter Mitra': selectedMitra,
                    'Filter Zona': selectedZone
                  },
                  'Berikan evaluasi komprehensif Analisis Daerah Operasi (ADO) Branch Madiun: keseimbangan rasio teknisi Provisioning (42) vs Assurance (104) terhadap luas cakupan kecamatan, efektivitas mitra (Telkom Akses, PT. DKU, PT. GTI), serta strategi memenangkan persaingan melawan Biznet, ICONNET, MyRepublic, dan RT/RW Net di setiap Red Zone & Amber Zone.'
                );
              }}
            />
          </div>
        </div>

        {/* 5 KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 pt-5">
          {/* Card 1: Cakupan Wilayah */}
          <div className="p-4 rounded-xl bg-slate-50/90 border border-slate-200/80 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
              <span>{isEn ? 'ADO Territory Coverage' : 'Cakupan Wilayah ADO'}</span>
              <Globe className="w-4 h-4 text-slate-700" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono tabular-nums text-slate-900">
                {filteredSectors.length}
              </span>
              <span className="text-xs font-bold text-slate-600">{isEn ? 'Active Sectors' : 'Sektor Aktif'}</span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono tabular-nums">
              7 SA · {summaryStats.totalKecamatan} {isEn ? 'Districts' : 'Kecamatan Riil'}
            </div>
          </div>

          {/* Card 2: Total Teknisi Provisioning */}
          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200/80 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-amber-800 font-semibold">
              <span>{isEn ? 'Provisioning Technicians' : 'Teknisi Provisioning'}</span>
              <Wrench className="w-4 h-4 text-amber-600" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono tabular-nums text-amber-900">
                {summaryStats.totalProv}
              </span>
              <span className="text-xs font-bold text-amber-700">{isEn ? 'PSB Personnel' : 'Personel PSB'}</span>
            </div>
            <div className="text-[11px] text-amber-700/90 font-mono tabular-nums">
              TA: {summaryStats.byMitra['TELKOM AKSES'].prov} · DKU: {summaryStats.byMitra['PT. DKU'].prov} · GTI: {summaryStats.byMitra['PT. GTI'].prov}
            </div>
          </div>

          {/* Card 3: Total Teknisi Assurance */}
          <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-200/80 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-sky-800 font-semibold">
              <span>{isEn ? 'Assurance Technicians' : 'Teknisi Assurance'}</span>
              <Shield className="w-4 h-4 text-sky-600" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono tabular-nums text-sky-900">
                {summaryStats.totalAssu}
              </span>
              <span className="text-xs font-bold text-sky-700">{isEn ? 'IOAN Personnel' : 'Personel IOAN'}</span>
            </div>
            <div className="text-[11px] text-sky-700/90 font-mono tabular-nums">
              TA: {summaryStats.byMitra['TELKOM AKSES'].assu} · DKU: {summaryStats.byMitra['PT. DKU'].assu} · GTI: {summaryStats.byMitra['PT. GTI'].assu}
            </div>
          </div>

          {/* Card 4: Grand Total Teknisi */}
          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-emerald-800 font-semibold">
              <span>{isEn ? 'Total Branch Technicians' : 'Total Teknisi Branch'}</span>
              <Users className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono tabular-nums text-emerald-900">
                {summaryStats.totalTech}
              </span>
              <span className="text-xs font-bold text-emerald-700">{isEn ? 'Total Personnel' : 'Total Personel'}</span>
            </div>
            <div className="text-[11px] text-emerald-700/90 font-mono tabular-nums">
              Assurance {((summaryStats.totalAssu / (summaryStats.totalTech || 1)) * 100).toFixed(0)}% · Prov {((summaryStats.totalProv / (summaryStats.totalTech || 1)) * 100).toFixed(0)}%
            </div>
          </div>

          {/* Card 5: Battle Map Kompetitor */}
          <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200/80 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-rose-800 font-semibold">
              <span>{isEn ? 'ISP Competitor Battle Map' : 'Battle Map Kompetitor'}</span>
              <Swords className="w-4 h-4 text-rose-600" />
            </div>
            <div className="my-2 flex items-baseline gap-2">
              <span className="text-2xl font-black font-mono tabular-nums text-rose-900">
                {summaryStats.redZones}
              </span>
              <span className="text-xs font-bold text-rose-700">{isEn ? 'Tight Red Zone' : 'Red Zone Ketat'}</span>
            </div>
            <div className="text-[11px] text-rose-700/90 font-mono tabular-nums">
              {summaryStats.amberZones} Amber · {summaryStats.greenZones} Stronghold · Avg Share {summaryStats.avgShare}%
            </div>
          </div>
        </div>

        {/* FILTER & QUICK JUMP NAVIGATION BAR */}
        <div className="mt-5 pt-4 border-t border-slate-200/80 flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Filter Service Area */}
            <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5">
              <span className="text-[11px] font-bold text-slate-500">{isEn ? 'Service Area:' : 'Service Area:'}</span>
              <select
                value={selectedSA}
                onChange={(e) => setSelectedSA(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="ALL">{isEn ? 'All SA (7 Service Areas)' : 'Semua SA (7 Service Area)'}</option>
                <option value="MADIUN">1. SA MADIUN (3 Sektor)</option>
                <option value="MAGETAN">2. SA MAGETAN (2 Sektor)</option>
                <option value="PONOROGO">3. SA PONOROGO (3 Sektor)</option>
                <option value="TRENGGALEK">4. SA TRENGGALEK (1 Sektor)</option>
                <option value="KEDIRI">5. SA KEDIRI (3 Sektor)</option>
                <option value="PARE">6. SA PARE (2 Sektor)</option>
                <option value="NGANJUK">7. SA NGANJUK (2 Sektor)</option>
              </select>
            </div>

            {/* Filter Mitra */}
            <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5">
              <span className="text-[11px] font-bold text-slate-500">{isEn ? 'Contractor:' : 'Mitra:'}</span>
              <select
                value={selectedMitra}
                onChange={(e) => setSelectedMitra(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="ALL">{isEn ? 'All Partners (TA, DKU, GTI)' : 'Semua Mitra (TA, DKU, GTI)'}</option>
                <option value="TELKOM AKSES">TELKOM AKSES (9 Sektor)</option>
                <option value="PT. DKU">PT. DKU (2 Sektor)</option>
                <option value="PT. GTI">PT. GTI (5 Sektor)</option>
              </select>
            </div>

            {/* Filter Zona Battle Map */}
            <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5">
              <span className="text-[11px] font-bold text-slate-500">{isEn ? 'ISP Zone:' : 'Zona ISP:'}</span>
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="ALL">{isEn ? 'All Competition Zones' : 'Semua Zona Kompetisi'}</option>
                <option value="RED ZONE">{isEn ? 'RED ZONE (High Rivalry)' : 'RED ZONE (Persaingan Tinggi)'}</option>
                <option value="AMBER ZONE">{isEn ? 'AMBER ZONE (Moderate)' : 'AMBER ZONE (Menengah)'}</option>
                <option value="GREEN ZONE">{isEn ? 'GREEN ZONE (Telkom Stronghold)' : 'GREEN ZONE (Dominasi Telkom)'}</option>
              </select>
            </div>

            {/* Search Input */}
            <div className="relative flex-1 min-w-[210px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isEn ? "Search Sector, District, City, or ISP (Biznet, ICONNET)..." : "Cari Sektor, Kecamatan, Kota, atau ISP (Biznet, ICONNET)..."}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-red-400"
              />
            </div>
          </div>

          {/* Quick Jump Anchors */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => document.getElementById('ado-section-map')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:bg-white hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEn ? '01. Territory & District Map' : '01. Peta Wilayah & Kecamatan'}
            </button>
            <button
              type="button"
              onClick={() => document.getElementById('ado-section-battlemap')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:bg-white hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isEn ? '02. ISP Battle Map' : '02. Battle Map ISP'}
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 1: PETA RIIL KOTA/KECAMATAN & SEBARAN TEKNISI SEMUA SEKTOR
         ===================================================================== */}
      <section id="ado-section-map" className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        {/* Section Header */}
        <div className="p-5 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50/60">
          <div>
            <div className="text-xs font-semibold text-red-600 mb-0.5">
              01. Peta Geospasial Daerah Operasi
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Peta Riil Kota & Kecamatan Berdasarkan Pembagian Wilayah 16 Sektor Branch Madiun
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik pada poligon sektor atau titik kecamatan di peta untuk melihat cakupan kecamatan riil, jumlah teknisi Provisioning & Assurance, serta kondisi kompetitor.
            </p>
          </div>

          {/* Layer Mode Switcher & Map Theme */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Layer Mode Segmented Control */}
            <div className="flex items-center bg-slate-200/80 p-1 rounded-xl border border-slate-300/80">
              <button
                type="button"
                onClick={() => setMapLayerMode('teknisi')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  mapLayerMode === 'teknisi'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Layer Teknisi & Sektor
              </button>
              <button
                type="button"
                onClick={() => setMapLayerMode('kecamatan')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  mapLayerMode === 'kecamatan'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Layer Kota/Kecamatan Riil
              </button>
              <button
                type="button"
                onClick={() => setMapLayerMode('battlemap')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  mapLayerMode === 'battlemap'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Layer Battle Map ISP
              </button>
            </div>

            {/* Street vs Satellite */}
            <div className="flex items-center bg-slate-200/80 p-1 rounded-xl border border-slate-300/80">
              <button
                type="button"
                onClick={() => setMapTheme('street')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  mapTheme === 'street' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Peta Kota/Jalan
              </button>
              <button
                type="button"
                onClick={() => setMapTheme('satellite')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  mapTheme === 'satellite' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
                }`}
              >
                Satelit
              </button>
            </div>
          </div>
        </div>

        {/* Map + Interactive Sector Inspector Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left 8 Cols: Interactive Real Leaflet Map */}
          <div className="lg:col-span-8 relative min-h-[540px] bg-slate-100 border-b lg:border-b-0 lg:border-r border-slate-200">
            <div ref={mapContainerRef} className="w-full h-[540px] z-10" />

            {/* Floating Map Zoom & Reset Controls */}
            <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5 bg-white/95 backdrop-blur-xs p-1.5 rounded-xl border border-slate-200 shadow-md">
              <button
                type="button"
                onClick={() => mapInstanceRef.current?.zoomIn()}
                className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors cursor-pointer"
                title="Perbesar Peta"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => mapInstanceRef.current?.zoomOut()}
                className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors cursor-pointer"
                title="Perkecil Peta"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleResetMapBounds}
                className="p-2 hover:bg-slate-100 rounded-lg text-slate-700 transition-colors cursor-pointer"
                title="Reset Fokus Seluruh Branch Madiun"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Floating Toggle Kecamatan Pins & Legend at Bottom Left */}
            <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 bg-slate-950/90 backdrop-blur-md text-white px-4 py-2.5 rounded-xl border border-slate-800 shadow-lg text-[11px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold text-slate-300">Legenda Peta:</span>
                {mapLayerMode === 'battlemap' ? (
                  <>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-red-500 inline-block" />
                      <span>Red Zone (Kompetisi Tinggi)</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-amber-500 inline-block" />
                      <span>Amber Zone (Menengah)</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block" />
                      <span>Green Zone (Dominasi Telkom)</span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-red-600 inline-block" />
                      <span>Mitra Telkom Akses (9 Sektor)</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" />
                      <span>Mitra PT. DKU (2 Sektor)</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-xs bg-violet-600 inline-block" />
                      <span>Mitra PT. GTI (5 Sektor)</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-500 ring-2 ring-white inline-block" />
                      <span>Kecamatan Hotspot ISP</span>
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowKecamatanPins((prev) => !prev)}
                className={`px-2.5 py-1 rounded-lg font-bold text-[10px] border transition-colors cursor-pointer ${
                  showKecamatanPins
                    ? 'bg-emerald-600 text-white border-emerald-500'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {showKecamatanPins ? 'Titik Kecamatan: ON' : 'Titik Kecamatan: OFF'}
              </button>
            </div>
          </div>

          {/* Right 4 Cols: Selected Sector Inspector & Quick Sector Selector */}
          <div className="lg:col-span-4 flex flex-col h-[540px] bg-white">
            {/* Quick Sector Selector Dropdown */}
            <div className="p-3.5 border-b border-slate-200 bg-slate-50">
              <label
                htmlFor="ado-sector-focus-select"
                className="text-[11px] font-bold text-slate-600 mb-1.5 flex items-center justify-between"
              >
                <span>Pilih Sektor Untuk Fokus Peta Kecamatan:</span>
                <span className="font-mono text-slate-700">{filteredSectors.length} Sektor Tersedia</span>
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <MapPin className="w-3.5 h-3.5 text-red-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="ado-sector-focus-select"
                    value={selectedSector?.id || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'ALL_RESET') {
                        handleResetMapBounds();
                        return;
                      }
                      const found = ADO_MADIUN_SECTORS.find((s) => s.id === val);
                      if (found) {
                        handleFocusSectorOnMap(found);
                      }
                    }}
                    className="w-full pl-8 pr-8 py-2 bg-white border border-slate-300 hover:border-slate-400 focus:border-red-500 rounded-xl text-xs font-extrabold text-slate-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-red-500/20 cursor-pointer transition-all"
                  >
                    {filteredGroupedSAs.map((group) => (
                      <optgroup
                        key={`opt-sa-${group.serviceArea}`}
                        label={`SA ${group.serviceArea} (${group.mitra})`}
                      >
                        {group.sectors.map((sec) => (
                          <option key={sec.id} value={sec.id}>
                            {sec.sektor} — {sec.totalTech} Teknisi (Prov: {sec.techProvisioning} | Assu: {sec.techAssurance}) • {sec.kecamatanList.length} Kec.
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleResetMapBounds}
                  className="px-2.5 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-[11px] font-bold transition-colors cursor-pointer shrink-0 flex items-center gap-1 shadow-2xs"
                  title="Tampilkan Seluruh Wilayah Branch Madiun"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Active Sector Detailed Inspector */}
            {selectedSector && (
              <div className="p-4 flex-1 overflow-y-auto space-y-4">
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-xs font-semibold text-slate-500">
                      SA {selectedSector.serviceArea} · Mitra {selectedSector.mitra} · STO {selectedSector.stoCodes.join(', ')}
                    </div>
                    <h3 className="text-lg font-black text-slate-900 mt-0.5">
                      SEKTOR {selectedSector.sektor}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium">
                      {selectedSector.kabupatenKota}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-black ${
                        selectedSector.battleZoneStatus === 'RED ZONE'
                          ? 'bg-red-100 text-red-800'
                          : selectedSector.battleZoneStatus === 'AMBER ZONE'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {selectedSector.battleZoneStatus}
                    </span>
                    <div className="text-[11px] font-mono text-slate-500 mt-1">
                      Share Telkom: <strong className="text-slate-800">{selectedSector.telkomMarketShare}%</strong>
                    </div>
                  </div>
                </div>

                {/* Technician Strength in Selected Sector */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-center">
                    <div className="text-[10px] font-bold text-amber-800">Provisioning</div>
                    <div className="text-xl font-black font-mono tabular-nums text-amber-900 mt-0.5">
                      {selectedSector.techProvisioning}
                    </div>
                    <div className="text-[10px] text-amber-700">Teknisi PSB</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-sky-50 border border-sky-200/80 text-center">
                    <div className="text-[10px] font-bold text-sky-800">Assurance</div>
                    <div className="text-xl font-black font-mono tabular-nums text-sky-900 mt-0.5">
                      {selectedSector.techAssurance}
                    </div>
                    <div className="text-[10px] text-sky-700">Teknisi IOAN</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 text-white text-center">
                    <div className="text-[10px] font-bold text-slate-300">Total Teknisi</div>
                    <div className="text-xl font-black font-mono tabular-nums text-white mt-0.5">
                      {selectedSector.totalTech}
                    </div>
                    <div className="text-[10px] text-emerald-400 font-semibold">{selectedSector.mitra}</div>
                  </div>
                </div>

                {/* Real Kecamatan List in Selected Sector */}
                <div>
                  <div className="text-xs font-bold text-slate-800 mb-2 flex items-center justify-between">
                    <span>Daftar Kecamatan Riil ({selectedSector.kecamatanList.length} Kecamatan):</span>
                    <span className="text-[10px] text-red-600 font-semibold">Merah = Titik Temu ISP</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {selectedSector.kecamatanList.map((kec, idx) => {
                      const isHotspot = selectedSector.competitors.some((c) =>
                        c.hotspotKecamatan.some((hk) => hk.toLowerCase().includes(kec.toLowerCase().replace('kec. ', '').split(' ')[0]))
                      );
                      return (
                        <div
                          key={idx}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center justify-between ${
                            isHotspot
                              ? 'bg-red-50/70 border-red-200 text-red-900 font-semibold'
                              : 'bg-slate-50 border-slate-200/80 text-slate-700'
                          }`}
                        >
                          <span className="truncate">{kec}</span>
                          {isHotspot && (
                            <span className="text-[10px] font-bold text-red-600 shrink-0 ml-1" title="Hotspot Kompetitor ISP">
                              Hotspot
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Competitors in Selected Sector */}
                <div>
                  <div className="text-xs font-bold text-slate-800 mb-2">
                    Kompetitor ISP di Sektor {selectedSector.sektor}:
                  </div>
                  <div className="space-y-2">
                    {selectedSector.competitors.map((comp, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span>{comp.name}</span>
                          <span
                            className={`text-[10px] font-extrabold ${
                              comp.threatLevel === 'Tinggi' ? 'text-red-600' : 'text-amber-600'
                            }`}
                          >
                            Ancaman {comp.threatLevel}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600 font-mono mt-0.5">
                          Paket: {comp.speedOffer} · {comp.priceRange}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          Titik Temu: <strong className="text-slate-700">{comp.hotspotKecamatan.join(', ')}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: BATTLE MAP KOMPETITOR PENYEDIA JARINGAN ISP PER WILAYAH
         ===================================================================== */}
      <section id="ado-section-battlemap" className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 lg:p-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
          <div>
            <div className="text-xs font-semibold text-red-600 mb-0.5">
              02. Intelijen Pasar & Kompetisi FTTH Regional
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Battle Map Kompetitor Penyedia Jaringan ISP di Masing-Masing Wilayah Sektor
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pemetaan head-to-head kompetitor utama (Biznet Home, ICONNET PLN, MyRepublic, First Media/XL Satu, dan ISP Lokal/RT-RW Net) per wilayah sektor & kecamatan beserta strategi pertahanan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setMapLayerMode('battlemap');
                document.getElementById('ado-section-map')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-red-400" />
              <span>Lihat Layer Battle Map di Peta Utama</span>
            </button>
          </div>
        </div>

        {/* Top 4 Dominant Competitor Profiles across Branch Madiun */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-900">1. ICONNET (PLN Icon Plus)</span>
              <span className="text-[11px] font-bold text-red-600">Hadir di 16/16 Sektor</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Memanfaatkan tiang distribusi PLN eksisting hingga kecamatan sub-urban. Tarif agresif mulai{' '}
              <strong className="font-mono text-slate-800">Rp 239.000 (35 Mbps)</strong>.
            </p>
            <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/80">
              <strong>Titik Terpadat:</strong> Madiun 1-3, Magetan, Ngawi, Ponorogo 1, Kediri, Pare, Nganjuk.
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-900">2. Biznet Home & Metronet</span>
              <span className="text-[11px] font-bold text-red-600">Hadir di 14/16 Sektor</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Kuat di pusat kota, koridor jalan nasional, ruko komersial, dan Kampung Inggris Pare. Paket{' '}
              <strong className="font-mono text-slate-800">50–250 Mbps (Rp 250rb+)</strong>.
            </p>
            <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/80">
              <strong>Titik Terpadat:</strong> Kota Kediri, Kota Madiun, Pare, Nganjuk Kota, Ponorogo Kota, Ngawi.
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-900">3. MyRepublic & XL Satu / FM</span>
              <span className="text-[11px] font-bold text-amber-600">Fokus Klaster Kota</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Agresif melakukan ekspansi homepass baru di klaster perumahan menengah-atas & area kampus dengan promo speed boost.
            </p>
            <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/80">
              <strong>Titik Terpadat:</strong> Sektor Kediri, Sektor Mojoroto, Sektor Madiun 1 (Kota Madiun).
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-900">4. ISP Lokal & RT/RW Net</span>
              <span className="text-[11px] font-bold text-amber-600">Masif di Pinggiran</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Reseller bandwidth lokal (GMDP, Lintas, Voucher Wifi) dengan tarif murah{' '}
              <strong className="font-mono text-slate-800">Rp 100rb–165rb/bln</strong> di area pedesaan/perbukitan.
            </p>
            <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/80">
              <strong>Titik Terpadat:</strong> Pacitan, Ponorogo 2, Trenggalek, Ngadiluwih, Gurah, Warujayeng.
            </div>
          </div>
        </div>

        {/* Full Comprehensive Battle Map Table across All 16 Sectors */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white uppercase text-[11px] font-bold">
                  <th className="py-3 px-3.5 border-r border-slate-800">SA & Sektor</th>
                  <th className="py-3 px-3.5 border-r border-slate-800">Wilayah Kota / Kecamatan Riil</th>
                  <th className="py-3 px-3.5 border-r border-slate-800 text-center">Tim Teknisi</th>
                  <th className="py-3 px-3.5 border-r border-slate-800 text-center">Zona & Share</th>
                  <th className="py-3 px-3.5 border-r border-slate-800">Daftar Kompetitor ISP & Tarif</th>
                  <th className="py-3 px-3.5 border-r border-slate-800">Kecamatan Red-Zone (Titik Temu)</th>
                  <th className="py-3 px-3.5">Strategi Pertahanan & Serangan Balik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSectors.map((sec) => {
                  const allHotspots = Array.from(
                    new Set(sec.competitors.flatMap((c) => c.hotspotKecamatan))
                  );
                  return (
                    <tr
                      key={`battle-${sec.id}`}
                      onClick={() => handleFocusSectorOnMap(sec, false)}
                      className="hover:bg-slate-50/90 transition-colors align-top cursor-pointer"
                    >
                      {/* Col 1: SA & Sektor */}
                      <td className="py-3.5 px-3.5 border-r border-slate-200 min-w-[145px]">
                        <div className="text-[10px] font-bold text-slate-500">
                          SA {sec.serviceArea}
                        </div>
                        <div className="text-sm font-black text-slate-900 mt-0.5">
                          {sec.sektor}
                        </div>
                        <div className="text-[11px] font-semibold text-slate-600 mt-1">
                          Mitra: {sec.mitra}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                          STO: {sec.stoCodes.join(', ')}
                        </div>
                      </td>

                      {/* Col 2: Wilayah Kota / Kecamatan */}
                      <td className="py-3.5 px-3.5 border-r border-slate-200 min-w-[210px] max-w-[250px]">
                        <div className="font-bold text-slate-800 mb-1">
                          {sec.kabupatenKota}
                        </div>
                        <div className="text-[11px] text-slate-600 leading-relaxed">
                          {sec.kecamatanList.join(' · ')}
                        </div>
                      </td>

                      {/* Col 3: Tim Teknisi */}
                      <td className="py-3.5 px-3.5 border-r border-slate-200 text-center font-mono tabular-nums min-w-[115px]">
                        <div className="text-sm font-black text-slate-900">
                          {sec.totalTech} Personel
                        </div>
                        <div className="text-[11px] text-amber-700 font-bold mt-1">
                          Prov (PSB): {sec.techProvisioning}
                        </div>
                        <div className="text-[11px] text-sky-700 font-bold">
                          Assu (IOAN): {sec.techAssurance}
                        </div>
                      </td>

                      {/* Col 4: Battle Zone & Market Share */}
                      <td className="py-3.5 px-3.5 border-r border-slate-200 text-center min-w-[135px]">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-black ${
                            sec.battleZoneStatus === 'RED ZONE'
                              ? 'bg-red-100 text-red-800'
                              : sec.battleZoneStatus === 'AMBER ZONE'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {sec.battleZoneStatus}
                        </span>
                        <div className="mt-2 text-xs font-mono tabular-nums font-bold text-slate-800">
                          Telkom: {sec.telkomMarketShare}%
                        </div>
                        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mt-1">
                          <div
                            className={`h-full ${
                              sec.battleZoneStatus === 'RED ZONE'
                                ? 'bg-red-600'
                                : sec.battleZoneStatus === 'AMBER ZONE'
                                ? 'bg-amber-500'
                                : 'bg-emerald-600'
                            }`}
                            style={{ width: `${sec.telkomMarketShare}%` }}
                          />
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 mt-1">
                          Kompetitor: {100 - sec.telkomMarketShare}%
                        </div>
                      </td>

                      {/* Col 5: Daftar Kompetitor ISP */}
                      <td className="py-3.5 px-3.5 border-r border-slate-200 min-w-[260px]">
                        <div className="space-y-2">
                          {sec.competitors.map((c, idx) => (
                            <div key={idx} className="pb-1.5 border-b border-slate-100 last:border-b-0 last:pb-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-extrabold text-slate-900">{c.name}</span>
                                <span
                                  className={`text-[10px] font-bold ${
                                    c.threatLevel === 'Tinggi' ? 'text-red-600' : 'text-amber-600'
                                  }`}
                                >
                                  Ancaman {c.threatLevel}
                                </span>
                              </div>
                              <div className="text-[11px] font-mono text-slate-600">
                                {c.speedOffer} · {c.priceRange}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {c.notes}
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>

                      {/* Col 6: Kecamatan Hotspot */}
                      <td className="py-3.5 px-3.5 border-r border-slate-200 min-w-[175px]">
                        <div className="space-y-1">
                          {allHotspots.map((hk, i) => (
                            <div
                              key={i}
                              className="text-[11px] font-semibold text-red-700 flex items-center gap-1"
                            >
                              <span>•</span>
                              <span>{hk}</span>
                            </div>
                          ))}
                        </div>
                      </td>

                      {/* Col 7: Counter Strategy */}
                      <td className="py-3.5 px-3.5 min-w-[220px] max-w-[260px]">
                        <p className="text-xs text-slate-700 leading-relaxed font-medium">
                          {sec.counterStrategy}
                        </p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* AI Evaluation Modal */}
      <AIEvaluationModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        tableName={aiEvalConfig.tableName}
        dashboardContext="ADO Analisis Daerah Operasi Branch Madiun"
        summaryMetrics={aiEvalConfig.summaryMetrics}
        sampleRows={aiEvalConfig.sampleRows}
        filterContext={aiEvalConfig.filterContext}
        promptNote={aiEvalConfig.promptNote}
      />
    </div>
  );
}
