export interface CompetitorISP {
  name: string;
  tier: 'Nasional' | 'BUMN/Utilitas' | 'Lokal / RT-RW Net';
  priceRange: string;
  speedOffer: string;
  threatLevel: 'Tinggi' | 'Sedang' | 'Rendah';
  hotspotKecamatan: string[];
  notes: string;
}

export interface KecamatanPoint {
  name: string;
  lat: number;
  lng: number;
  isHotspot?: boolean;
}

export interface AdoSectorData {
  id: string;
  noSa: number;
  serviceArea: 'MADIUN' | 'MAGETAN' | 'PONOROGO' | 'TRENGGALEK' | 'KEDIRI' | 'PARE' | 'NGANJUK';
  sektor: string;
  mitra: 'TELKOM AKSES' | 'PT. DKU' | 'PT. GTI';
  techProvisioning: number;
  techAssurance: number;
  totalTech: number;
  kabupatenKota: string;
  stoCodes: string[];
  kecamatanList: string[];
  kecamatanPoints: KecamatanPoint[];
  centerCoord: [number, number]; // [lat, lng]
  polygonCoords: [number, number][]; // Real geographic boundary polygon for sector
  color: string;
  saColor: string;
  homepassEstimate: number;
  activeLisEstimate: number;
  occupancyRate: number;
  telkomMarketShare: number;
  battleZoneStatus: 'RED ZONE' | 'AMBER ZONE' | 'GREEN ZONE';
  dominantCompetitor: string;
  competitors: CompetitorISP[];
  counterStrategy: string;
}

export const ADO_MADIUN_SECTORS: AdoSectorData[] = [
  // ================= 1. SA MADIUN =================
  {
    id: 'madiun-1',
    noSa: 1,
    serviceArea: 'MADIUN',
    sektor: 'MADIUN 1',
    mitra: 'TELKOM AKSES',
    techProvisioning: 2,
    techAssurance: 7,
    totalTech: 9,
    kabupatenKota: 'Kota Madiun & Kab. Madiun Barat',
    stoCodes: ['MNZ'],
    kecamatanList: [
      'Kec. Manguharjo',
      'Kec. Kartoharjo',
      'Kec. Taman (Utara)',
      'Kec. Jiwan',
      'Kec. Sawahan'
    ],
    kecamatanPoints: [
      { name: 'Kec. Manguharjo (Kota Madiun)', lat: -7.6215, lng: 111.5142, isHotspot: true },
      { name: 'Kec. Kartoharjo (Kota Madiun)', lat: -7.6288, lng: 111.5364, isHotspot: true },
      { name: 'Kec. Taman (Kota Madiun)', lat: -7.6482, lng: 111.5248, isHotspot: true },
      { name: 'Kec. Jiwan (Kab. Madiun)', lat: -7.6208, lng: 111.4755, isHotspot: true },
      { name: 'Kec. Sawahan (Kab. Madiun)', lat: -7.5695, lng: 111.5082, isHotspot: false }
    ],
    centerCoord: [-7.6298, 111.5239],
    polygonCoords: [
      [-7.555, 111.455],
      [-7.555, 111.555],
      [-7.655, 111.555],
      [-7.655, 111.455]
    ],
    color: '#dc2626',
    saColor: '#dc2626',
    homepassEstimate: 42500,
    activeLisEstimate: 26800,
    occupancyRate: 63.1,
    telkomMarketShare: 64,
    battleZoneStatus: 'RED ZONE',
    dominantCompetitor: 'Biznet Home & MyRepublic',
    competitors: [
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 575.000',
        speedOffer: '50 - 250 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Kartoharjo', 'Kec. Manguharjo', 'Kec. Taman (Utara)'],
        notes: 'Penetrasi agresif di pusat Kota Madiun, koridor Jl. Pahlawan, dan perumahan padat.'
      },
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 399.000',
        speedOffer: '35 - 100 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Taman (Utara)', 'Kec. Jiwan', 'Kec. Manguharjo'],
        notes: 'Memanfaatkan tiang distribusi PLN eksisting di pemukiman padat Kota Madiun.'
      },
      {
        name: 'MyRepublic',
        tier: 'Nasional',
        priceRange: 'Rp 245.000 - Rp 450.000',
        speedOffer: '30 - 150 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Kartoharjo', 'Kec. Taman (Utara)'],
        notes: 'Ekspansi baru di klaster perumahan menengah-atas dan segmen gaming/streaming.'
      },
      {
        name: 'Indosat HiFi / XL Satu',
        tier: 'Nasional',
        priceRange: 'Rp 245.000 - Rp 385.000',
        speedOffer: '30 - 100 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Kartoharjo'],
        notes: 'Promo bundling kuota seluler keluarga di area perkotaan.'
      }
    ],
    counterStrategy: 'Pertahankan SLA Assurance < 6 jam di Kota Madiun, dorong retensi HVC & akuisisi ruko Jl. Pahlawan dengan paket Indibizz.'
  },
  {
    id: 'madiun-2',
    noSa: 1,
    serviceArea: 'MADIUN',
    sektor: 'MADIUN 2',
    mitra: 'TELKOM AKSES',
    techProvisioning: 2,
    techAssurance: 3,
    totalTech: 5,
    kabupatenKota: 'Kab. Madiun (Utara & Timur - Caruban)',
    stoCodes: ['CRB'],
    kecamatanList: [
      'Kec. Mejayan (Caruban)',
      'Kec. Saradan',
      'Kec. Pilangkenceng',
      'Kec. Wonoasri',
      'Kec. Balerejo',
      'Kec. Madiun (Nglames)',
      'Kec. Gemarang',
      'Kec. Kare'
    ],
    kecamatanPoints: [
      { name: 'Kec. Mejayan / Caruban', lat: -7.5492, lng: 111.6534, isHotspot: true },
      { name: 'Kec. Saradan', lat: -7.5528, lng: 111.7345, isHotspot: false },
      { name: 'Kec. Pilangkenceng', lat: -7.5082, lng: 111.6285, isHotspot: false },
      { name: 'Kec. Wonoasri', lat: -7.5685, lng: 111.6182, isHotspot: true },
      { name: 'Kec. Balerejo', lat: -7.5590, lng: 111.5760, isHotspot: true },
      { name: 'Kec. Madiun (Nglames)', lat: -7.5912, lng: 111.5528, isHotspot: false },
      { name: 'Kec. Kare', lat: -7.6695, lng: 111.6480, isHotspot: false }
    ],
    centerCoord: [-7.5492, 111.6534],
    polygonCoords: [
      [-7.475, 111.555],
      [-7.475, 111.760],
      [-7.645, 111.760],
      [-7.645, 111.555]
    ],
    color: '#ef4444',
    saColor: '#dc2626',
    homepassEstimate: 21400,
    activeLisEstimate: 13200,
    occupancyRate: 61.7,
    telkomMarketShare: 72,
    battleZoneStatus: 'AMBER ZONE',
    dominantCompetitor: 'ICONNET & Biznet Caruban',
    competitors: [
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Mejayan (Caruban)', 'Kec. Wonoasri', 'Kec. Balerejo'],
        notes: 'Cakupan merata sepanjang jalur protokol Caruban - Nglames.'
      },
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 400.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Mejayan (Caruban)'],
        notes: 'Fokus di pusat pemerintahan Kab. Madiun (Caruban) dan area komersial.'
      },
      {
        name: 'RT/RW Net & ISP Lokal (GMDP)',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 120.000 - Rp 165.000',
        speedOffer: '10 - 20 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Saradan', 'Kec. Pilangkenceng', 'Kec. Kare'],
        notes: 'Menyasar desa pinggiran yang belum terjangkau ODP FTTH.'
      }
    ],
    counterStrategy: 'Penetrasi paket EZnet di Kec. Pilangkenceng & Balerejo untuk membendung RT/RW Net serta penguatan B2B instansi di Pusat Pemerintahan Caruban.'
  },
  {
    id: 'madiun-3',
    noSa: 1,
    serviceArea: 'MADIUN',
    sektor: 'MADIUN 3',
    mitra: 'TELKOM AKSES',
    techProvisioning: 2,
    techAssurance: 5,
    totalTech: 7,
    kabupatenKota: 'Kab. Madiun Selatan & Magetan Timur',
    stoCodes: ['MSP', 'UTR'],
    kecamatanList: [
      'Kec. Geger (Uteran)',
      'Kec. Dolopo',
      'Kec. Kebonsari',
      'Kec. Dagangan',
      'Kec. Wungu',
      'Kec. Maospati',
      'Kec. Barat',
      'Kec. Karangrejo'
    ],
    kecamatanPoints: [
      { name: 'Kec. Geger (Uteran)', lat: -7.6945, lng: 111.5212, isHotspot: true },
      { name: 'Kec. Dolopo', lat: -7.7425, lng: 111.5190, isHotspot: true },
      { name: 'Kec. Kebonsari', lat: -7.7380, lng: 111.4685, isHotspot: false },
      { name: 'Kec. Dagangan', lat: -7.7010, lng: 111.5720, isHotspot: false },
      { name: 'Kec. Wungu', lat: -7.6580, lng: 111.5740, isHotspot: true },
      { name: 'Kec. Maospati', lat: -7.6055, lng: 111.4415, isHotspot: true },
      { name: 'Kec. Barat', lat: -7.5680, lng: 111.4420, isHotspot: false }
    ],
    centerCoord: [-7.6945, 111.5012],
    polygonCoords: [
      [-7.655, 111.430],
      [-7.655, 111.610],
      [-7.775, 111.610],
      [-7.775, 111.430]
    ],
    color: '#f87171',
    saColor: '#dc2626',
    homepassEstimate: 28600,
    activeLisEstimate: 17900,
    occupancyRate: 62.6,
    telkomMarketShare: 70,
    battleZoneStatus: 'AMBER ZONE',
    dominantCompetitor: 'ICONNET & Biznet Maospati',
    competitors: [
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Geger (Uteran)', 'Kec. Dolopo', 'Kec. Maospati', 'Kec. Wungu'],
        notes: 'Penetrasi tinggi di perumahan sekitar Lanud Iswahjudi Maospati dan koridor Geger-Dolopo.'
      },
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 400.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Maospati', 'Kec. Geger (Uteran)'],
        notes: 'Jaringan backbone melewati koridor Madiun - Ponorogo dan Madiun - Magetan.'
      },
      {
        name: 'RT/RW Net & Voucher Wifi',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 100.000 - Rp 150.000',
        speedOffer: '10 - 15 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Dagangan', 'Kec. Kebonsari'],
        notes: 'Banyak titik voucher wifi di pedesaan lereng Wilis (Dagangan/Wungu).'
      }
    ],
    counterStrategy: 'Optimalisasi okupansi ODP di koridor Geger-Dolopo dan penawaran paket khusus keluarga di kawasan Maospati.'
  },

  // ================= 2. SA MAGETAN =================
  {
    id: 'magetan',
    noSa: 2,
    serviceArea: 'MAGETAN',
    sektor: 'MAGETAN',
    mitra: 'PT. DKU',
    techProvisioning: 3,
    techAssurance: 5,
    totalTech: 8,
    kabupatenKota: 'Kab. Magetan',
    stoCodes: ['MGT', 'SAR'],
    kecamatanList: [
      'Kec. Magetan',
      'Kec. Plaosan (Sarangan)',
      'Kec. Panekan',
      'Kec. Sidorejo',
      'Kec. Kawedanan',
      'Kec. Sukomoro',
      'Kec. Bendo',
      'Kec. Parang',
      'Kec. Lembeyan',
      'Kec. Poncol',
      'Kec. Takeran'
    ],
    kecamatanPoints: [
      { name: 'Kec. Magetan (Kota)', lat: -7.6534, lng: 111.3323, isHotspot: true },
      { name: 'Kec. Plaosan (Sarangan)', lat: -7.6695, lng: 111.2415, isHotspot: true },
      { name: 'Kec. Panekan', lat: -7.6190, lng: 111.3180, isHotspot: true },
      { name: 'Kec. Sukomoro', lat: -7.6320, lng: 111.3750, isHotspot: true },
      { name: 'Kec. Kawedanan', lat: -7.6980, lng: 111.4020, isHotspot: false },
      { name: 'Kec. Parang', lat: -7.7340, lng: 111.3290, isHotspot: false },
      { name: 'Kec. Bendo', lat: -7.6590, lng: 111.4120, isHotspot: false }
    ],
    centerCoord: [-7.6534, 111.3323],
    polygonCoords: [
      [-7.560, 111.200],
      [-7.560, 111.430],
      [-7.770, 111.430],
      [-7.770, 111.200]
    ],
    color: '#2563eb',
    saColor: '#2563eb',
    homepassEstimate: 31200,
    activeLisEstimate: 19400,
    occupancyRate: 62.2,
    telkomMarketShare: 71,
    battleZoneStatus: 'AMBER ZONE',
    dominantCompetitor: 'ICONNET & Biznet Magetan',
    competitors: [
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Magetan', 'Kec. Sukomoro', 'Kec. Panekan', 'Kec. Plaosan (Sarangan)'],
        notes: 'Sangat aktif di pusat Kota Magetan dan jalur wisata Plaosan-Sarangan.'
      },
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 450.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Magetan', 'Kec. Sukomoro'],
        notes: 'Menyasar segmen bisnis, kuliner, dan perumahan di pusat kota Magetan.'
      },
      {
        name: 'ISP Lokal / Perhotelan Sarangan',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 125.000 - Rp 200.000',
        speedOffer: '15 - 30 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Plaosan (Sarangan)', 'Kec. Kawedanan', 'Kec. Parang'],
        notes: 'Jaringan wireless point-to-point dan FTTH lokal di area wisata dan kecamatan selatan.'
      }
    ],
    counterStrategy: 'Fokus paket Indibizz Hospitality untuk hotel/villa di kawasan wisata Sarangan-Plaosan dan percepatan PSB oleh PT. DKU.'
  },
  {
    id: 'ngawi',
    noSa: 2,
    serviceArea: 'MAGETAN',
    sektor: 'NGAWI',
    mitra: 'PT. DKU',
    techProvisioning: 4,
    techAssurance: 7,
    totalTech: 11,
    kabupatenKota: 'Kab. Ngawi',
    stoCodes: ['NWI', 'WKU', 'JGO'],
    kecamatanList: [
      'Kec. Ngawi',
      'Kec. Paron',
      'Kec. Geneng',
      'Kec. Karangjati',
      'Kec. Widodaren (Walikukun)',
      'Kec. Mantingan',
      'Kec. Kedunggalar',
      'Kec. Jogorogo',
      'Kec. Ngrambe',
      'Kec. Sine',
      'Kec. Padas'
    ],
    kecamatanPoints: [
      { name: 'Kec. Ngawi (Kota)', lat: -7.4022, lng: 111.4442, isHotspot: true },
      { name: 'Kec. Paron', lat: -7.4560, lng: 111.3910, isHotspot: true },
      { name: 'Kec. Geneng', lat: -7.4980, lng: 111.4480, isHotspot: true },
      { name: 'Kec. Karangjati', lat: -7.4450, lng: 111.5780, isHotspot: true },
      { name: 'Kec. Widodaren (Walikukun)', lat: -7.4120, lng: 111.2450, isHotspot: true },
      { name: 'Kec. Jogorogo', lat: -7.5290, lng: 111.2680, isHotspot: false },
      { name: 'Kec. Ngrambe', lat: -7.5150, lng: 111.2080, isHotspot: false }
    ],
    centerCoord: [-7.4022, 111.4442],
    polygonCoords: [
      [-7.280, 111.180],
      [-7.280, 111.620],
      [-7.555, 111.620],
      [-7.555, 111.180]
    ],
    color: '#3b82f6',
    saColor: '#2563eb',
    homepassEstimate: 35800,
    activeLisEstimate: 21900,
    occupancyRate: 61.2,
    telkomMarketShare: 69,
    battleZoneStatus: 'AMBER ZONE',
    dominantCompetitor: 'Biznet Home & ICONNET',
    competitors: [
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 450.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Ngawi', 'Kec. Geneng', 'Kec. Widodaren (Walikukun)'],
        notes: 'Jalur lintas provinsi Ngawi-Solo membuat Biznet hadir kuat di koridor jalan nasional.'
      },
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Ngawi', 'Kec. Paron', 'Kec. Geneng', 'Kec. Karangjati'],
        notes: 'Ekspansi cepat di pemukiman sekitar kota Ngawi dan Paron.'
      },
      {
        name: 'RT/RW Net Lereng Lawu (Jogorogo/Ngrambe)',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 110.000 - Rp 160.000',
        speedOffer: '10 - 20 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Jogorogo', 'Kec. Ngrambe', 'Kec. Sine', 'Kec. Mantingan'],
        notes: 'Cukup masif di wilayah dataran tinggi Ngawi Selatan.'
      }
    ],
    counterStrategy: 'Penempatan dedicated tim Assurance di STO Walikukun (WKU) & Ngawi Kota untuk menjaga MTTR wilayah luas, serta ekspansi ODP di Paron & Geneng.'
  },

  // ================= 3. SA PONOROGO =================
  {
    id: 'pacitan',
    noSa: 3,
    serviceArea: 'PONOROGO',
    sektor: 'PACITAN',
    mitra: 'TELKOM AKSES',
    techProvisioning: 2,
    techAssurance: 8,
    totalTech: 10,
    kabupatenKota: 'Kab. Pacitan',
    stoCodes: ['PAC'],
    kecamatanList: [
      'Kec. Pacitan',
      'Kec. Arjosari',
      'Kec. Punung',
      'Kec. Donorojo',
      'Kec. Pringkuku',
      'Kec. Ngadirojo (Lorok)',
      'Kec. Tulakan',
      'Kec. Tegalombo',
      'Kec. Nawangan',
      'Kec. Bandar',
      'Kec. Kebonagung',
      'Kec. Sudimoro'
    ],
    kecamatanPoints: [
      { name: 'Kec. Pacitan (Kota)', lat: -8.1945, lng: 111.1025, isHotspot: true },
      { name: 'Kec. Arjosari', lat: -8.1280, lng: 111.1580, isHotspot: true },
      { name: 'Kec. Punung', lat: -8.1410, lng: 110.9680, isHotspot: false },
      { name: 'Kec. Ngadirojo (Lorok)', lat: -8.2340, lng: 111.3320, isHotspot: false },
      { name: 'Kec. Tulakan', lat: -8.1750, lng: 111.2680, isHotspot: false },
      { name: 'Kec. Tegalombo', lat: -8.0420, lng: 111.2420, isHotspot: false }
    ],
    centerCoord: [-8.1945, 111.1025],
    polygonCoords: [
      [-7.950, 110.900],
      [-7.950, 111.400],
      [-8.280, 111.400],
      [-8.280, 110.900]
    ],
    color: '#059669',
    saColor: '#059669',
    homepassEstimate: 24500,
    activeLisEstimate: 16400,
    occupancyRate: 66.9,
    telkomMarketShare: 78,
    battleZoneStatus: 'GREEN ZONE',
    dominantCompetitor: 'ICONNET & RT/RW Net Pesisir/Pegunungan',
    competitors: [
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Pacitan', 'Kec. Arjosari'],
        notes: 'Terkonsentrasi di pusat Kota Pacitan dan Arjosari.'
      },
      {
        name: 'ISP Lokal & RT/RW Net (GMDP / Lintas)',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 120.000 - Rp 175.000',
        speedOffer: '10 - 20 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Punung', 'Kec. Ngadirojo (Lorok)', 'Kec. Tulakan', 'Kec. Tegalombo'],
        notes: 'Menjangkau area topografi perbukitan kapur yang jauh dari STO utama.'
      }
    ],
    counterStrategy: '8 Teknisi Assurance disiagakan penuh untuk mitigasi gangguan kabel feeder jalur perbukitan Tegalombo-Pacitan dan pengamanan market share 78%.'
  },
  {
    id: 'ponorogo-1',
    noSa: 3,
    serviceArea: 'PONOROGO',
    sektor: 'PONOROGO 1',
    mitra: 'TELKOM AKSES',
    techProvisioning: 1,
    techAssurance: 8,
    totalTech: 9,
    kabupatenKota: 'Kab. Ponorogo (Utara, Barat & Pusat Kota)',
    stoCodes: ['PON'],
    kecamatanList: [
      'Kec. Ponorogo (Kota)',
      'Kec. Babadan',
      'Kec. Jenangan',
      'Kec. Sukorejo',
      'Kec. Kauman (Sumoroto)',
      'Kec. Badegan',
      'Kec. Sampung',
      'Kec. Ngebel'
    ],
    kecamatanPoints: [
      { name: 'Kec. Ponorogo (Kota)', lat: -7.8687, lng: 111.4616, isHotspot: true },
      { name: 'Kec. Babadan', lat: -7.8240, lng: 111.4790, isHotspot: true },
      { name: 'Kec. Jenangan', lat: -7.8390, lng: 111.5310, isHotspot: true },
      { name: 'Kec. Kauman (Sumoroto)', lat: -7.8680, lng: 111.3940, isHotspot: true },
      { name: 'Kec. Badegan', lat: -7.8590, lng: 111.3380, isHotspot: false },
      { name: 'Kec. Ngebel', lat: -7.7980, lng: 111.6150, isHotspot: false }
    ],
    centerCoord: [-7.8480, 111.4616],
    polygonCoords: [
      [-7.775, 111.300],
      [-7.775, 111.630],
      [-7.890, 111.630],
      [-7.890, 111.300]
    ],
    color: '#10b981',
    saColor: '#059669',
    homepassEstimate: 33400,
    activeLisEstimate: 21200,
    occupancyRate: 63.5,
    telkomMarketShare: 67,
    battleZoneStatus: 'RED ZONE',
    dominantCompetitor: 'Biznet Home & ICONNET',
    competitors: [
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 450.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Ponorogo (Kota)', 'Kec. Babadan', 'Kec. Jenangan'],
        notes: 'Sangat agresif di pusat Kota Ponorogo, Jl. Suromenggolo (Jalan Baru), dan perumahan Babadan.'
      },
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Ponorogo (Kota)', 'Kec. Babadan', 'Kec. Kauman (Sumoroto)'],
        notes: 'Penetrasi masif di pemukiman padat Kota Ponorogo dan Sumoroto.'
      },
      {
        name: 'Oxygen / ISP Lokal Ponorogo',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 150.000 - Rp 220.000',
        speedOffer: '15 - 30 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Badegan', 'Kec. Sukorejo'],
        notes: 'Menyasar area perbatasan Ponorogo-Wonogiri.'
      }
    ],
    counterStrategy: 'Perkuat canvassing di klaster Babadan & Jenangan serta cross-selling Indibizz di pusat pertokoan Kota Ponorogo.'
  },
  {
    id: 'ponorogo-2',
    noSa: 3,
    serviceArea: 'PONOROGO',
    sektor: 'PONOROGO 2',
    mitra: 'TELKOM AKSES',
    techProvisioning: 1,
    techAssurance: 7,
    totalTech: 8,
    kabupatenKota: 'Kab. Ponorogo (Selatan & Timur - Sambit/Jetis)',
    stoCodes: ['SMB', 'PON-S'],
    kecamatanList: [
      'Kec. Siman',
      'Kec. Jetis',
      'Kec. Sambit',
      'Kec. Mlarak',
      'Kec. Pulung',
      'Kec. Sooko',
      'Kec. Sawoo',
      'Kec. Slahung',
      'Kec. Balong',
      'Kec. Bungkal',
      'Kec. Ngrayun',
      'Kec. Jambon'
    ],
    kecamatanPoints: [
      { name: 'Kec. Siman', lat: -7.9010, lng: 111.4980, isHotspot: true },
      { name: 'Kec. Jetis', lat: -7.9350, lng: 111.4820, isHotspot: true },
      { name: 'Kec. Sambit', lat: -7.9620, lng: 111.5390, isHotspot: false },
      { name: 'Kec. Mlarak (Gontor)', lat: -7.9220, lng: 111.5310, isHotspot: true },
      { name: 'Kec. Balong', lat: -7.9520, lng: 111.4180, isHotspot: true },
      { name: 'Kec. Slahung', lat: -8.0120, lng: 111.4120, isHotspot: false },
      { name: 'Kec. Pulung', lat: -7.8880, lng: 111.6120, isHotspot: false }
    ],
    centerCoord: [-7.9420, 111.4880],
    polygonCoords: [
      [-7.890, 111.330],
      [-7.890, 111.650],
      [-8.060, 111.650],
      [-8.060, 111.330]
    ],
    color: '#34d399',
    saColor: '#059669',
    homepassEstimate: 22800,
    activeLisEstimate: 14600,
    occupancyRate: 64.0,
    telkomMarketShare: 74,
    battleZoneStatus: 'AMBER ZONE',
    dominantCompetitor: 'ICONNET & RT/RW Net Pesantren/Suburban',
    competitors: [
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Siman', 'Kec. Jetis', 'Kec. Balong', 'Kec. Slahung'],
        notes: 'Ekspansi sepanjang jalur Ponorogo - Pacitan (Balong/Slahung) dan Ponorogo - Trenggalek (Jetis/Sambit).'
      },
      {
        name: 'RT/RW Net & ISP Lokal',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 115.000 - Rp 165.000',
        speedOffer: '10 - 20 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Pulung', 'Kec. Sawoo', 'Kec. Bungkal', 'Kec. Mlarak'],
        notes: 'Banyak penyedia jaringan komunitas di sekitar kawasan pendidikan/pondok pesantren dan pedesaan.'
      }
    ],
    counterStrategy: 'Penetrasi segmen pendidikan/pesantren di Kec. Siman, Mlarak & Jetis dengan solusi dedicated/Indibizz Sekolah & Pesantren.'
  },

  // ================= 4. SA TRENGGALEK =================
  {
    id: 'trenggalek',
    noSa: 4,
    serviceArea: 'TRENGGALEK',
    sektor: 'TRENGGALEK',
    mitra: 'PT. GTI',
    techProvisioning: 2,
    techAssurance: 6,
    totalTech: 8,
    kabupatenKota: 'Kab. Trenggalek',
    stoCodes: ['TRG', 'PRG'],
    kecamatanList: [
      'Kec. Trenggalek',
      'Kec. Pogalan',
      'Kec. Durenan',
      'Kec. Karangan',
      'Kec. Gandusari',
      'Kec. Kampak',
      'Kec. Watulimo (Prigi)',
      'Kec. Tugu',
      'Kec. Bendungan',
      'Kec. Panggul',
      'Kec. Munjungan',
      'Kec. Dongko',
      'Kec. Pule'
    ],
    kecamatanPoints: [
      { name: 'Kec. Trenggalek (Kota)', lat: -8.0531, lng: 111.7082, isHotspot: true },
      { name: 'Kec. Pogalan', lat: -8.0910, lng: 111.7580, isHotspot: true },
      { name: 'Kec. Durenan', lat: -8.1250, lng: 111.8050, isHotspot: true },
      { name: 'Kec. Karangan', lat: -8.0680, lng: 111.6620, isHotspot: true },
      { name: 'Kec. Tugu', lat: -8.0390, lng: 111.6190, isHotspot: false },
      { name: 'Kec. Watulimo (Prigi)', lat: -8.2520, lng: 111.7240, isHotspot: false },
      { name: 'Kec. Panggul', lat: -8.2380, lng: 111.4620, isHotspot: false }
    ],
    centerCoord: [-8.0531, 111.7082],
    polygonCoords: [
      [-7.920, 111.550],
      [-7.920, 111.860],
      [-8.280, 111.860],
      [-8.280, 111.550]
    ],
    color: '#d97706',
    saColor: '#d97706',
    homepassEstimate: 29400,
    activeLisEstimate: 18500,
    occupancyRate: 62.9,
    telkomMarketShare: 73,
    battleZoneStatus: 'AMBER ZONE',
    dominantCompetitor: 'Biznet Home & ICONNET',
    competitors: [
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 450.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Trenggalek', 'Kec. Pogalan', 'Kec. Durenan'],
        notes: 'Hadir kuat di koridor jalan nasional Durenan - Pogalan - Pusat Kota Trenggalek.'
      },
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Trenggalek', 'Kec. Karangan', 'Kec. Pogalan', 'Kec. Tugu'],
        notes: 'Agresif di pemukiman Trenggalek Kota dan Karangan.'
      },
      {
        name: 'RT/RW Net Pesisir & Pegunungan',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 120.000 - Rp 170.000',
        speedOffer: '10 - 20 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Watulimo (Prigi)', 'Kec. Kampak', 'Kec. Panggul', 'Kec. Dongko'],
        notes: 'Menjangkau kawasan pesisir Prigi dan perbukitan selatan.'
      }
    ],
    counterStrategy: 'Penguatan tim PT. GTI di koridor Durenan-Pogalan-Trenggalek Kota dan ekspansi micro-ODP di sentra ekonomi pesisir Watulimo/Prigi.'
  },

  // ================= 5. SA KEDIRI =================
  {
    id: 'kediri',
    noSa: 5,
    serviceArea: 'KEDIRI',
    sektor: 'KEDIRI',
    mitra: 'TELKOM AKSES',
    techProvisioning: 5,
    techAssurance: 8,
    totalTech: 13,
    kabupatenKota: 'Kota Kediri (Timur Brantas) & Kab. Kediri Tengah',
    stoCodes: ['KDR'],
    kecamatanList: [
      'Kec. Kota Kediri',
      'Kec. Pesantren',
      'Kec. Ngasem (SLG)',
      'Kec. Gampengrejo'
    ],
    kecamatanPoints: [
      { name: 'Kec. Kota Kediri (Pusat)', lat: -7.8166, lng: 112.0114, isHotspot: true },
      { name: 'Kec. Pesantren (Kota Kediri)', lat: -7.8340, lng: 112.0450, isHotspot: true },
      { name: 'Kec. Ngasem (Simpang Lima Gumul)', lat: -7.8080, lng: 112.0520, isHotspot: true },
      { name: 'Kec. Gampengrejo', lat: -7.7720, lng: 112.0250, isHotspot: true }
    ],
    centerCoord: [-7.8166, 112.0114],
    polygonCoords: [
      [-7.765, 111.998],
      [-7.765, 112.065],
      [-7.865, 112.065],
      [-7.865, 111.998]
    ],
    color: '#7c3aed',
    saColor: '#7c3aed',
    homepassEstimate: 48200,
    activeLisEstimate: 29800,
    occupancyRate: 61.8,
    telkomMarketShare: 58,
    battleZoneStatus: 'RED ZONE',
    dominantCompetitor: 'Biznet, MyRepublic, First Media & ICONNET',
    competitors: [
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 575.000',
        speedOffer: '50 - 250 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Kota Kediri', 'Kec. Pesantren', 'Kec. Ngasem (SLG)'],
        notes: 'Penetrasi sangat tinggi di pusat bisnis Jl. Dhoho, Hayam Wuruk, dan kawasan Simpang Lima Gumul.'
      },
      {
        name: 'MyRepublic',
        tier: 'Nasional',
        priceRange: 'Rp 245.000 - Rp 500.000',
        speedOffer: '30 - 250 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Kota Kediri', 'Kec. Pesantren', 'Kec. Ngasem (SLG)'],
        notes: 'Sangat agresif dengan promo free upgrade speed di klaster perumahan Kota Kediri.'
      },
      {
        name: 'First Media / XL Satu Fiber',
        tier: 'Nasional',
        priceRange: 'Rp 265.000 - Rp 495.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Kota Kediri', 'Kec. Pesantren'],
        notes: 'Kuat di perumahan mapan Kota Kediri.'
      },
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 399.000',
        speedOffer: '35 - 100 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Pesantren', 'Kec. Gampengrejo', 'Kec. Ngasem (SLG)'],
        notes: 'Harga kompetitif di pemukiman padat penduduk.'
      }
    ],
    counterStrategy: 'Alokasi tertinggi (5 Prov + 8 Assu = 13 Teknisi) untuk menjaga Same-Day Installation PSB & Zero Repeat Trouble di Red Zone Kota Kediri.'
  },
  {
    id: 'mojoroto',
    noSa: 5,
    serviceArea: 'KEDIRI',
    sektor: 'MOJOROTO',
    mitra: 'TELKOM AKSES',
    techProvisioning: 2,
    techAssurance: 8,
    totalTech: 10,
    kabupatenKota: 'Kota Kediri Barat & Kab. Kediri Barat (Bandara Dhoho)',
    stoCodes: ['MJR'],
    kecamatanList: [
      'Kec. Mojoroto',
      'Kec. Semen',
      'Kec. Banyakan',
      'Kec. Grogol',
      'Kec. Tarokan',
      'Kec. Mojo'
    ],
    kecamatanPoints: [
      { name: 'Kec. Mojoroto (Kota Kediri Barat)', lat: -7.8012, lng: 111.9765, isHotspot: true },
      { name: 'Kec. Semen', lat: -7.8420, lng: 111.9520, isHotspot: true },
      { name: 'Kec. Banyakan', lat: -7.7680, lng: 111.9450, isHotspot: true },
      { name: 'Kec. Grogol (Bandara Dhoho)', lat: -7.7420, lng: 111.9380, isHotspot: true },
      { name: 'Kec. Tarokan', lat: -7.7120, lng: 111.9250, isHotspot: false },
      { name: 'Kec. Mojo', lat: -7.8920, lng: 111.9480, isHotspot: false }
    ],
    centerCoord: [-7.8012, 111.9465],
    polygonCoords: [
      [-7.720, 111.830],
      [-7.720, 111.998],
      [-7.900, 111.998],
      [-7.900, 111.830]
    ],
    color: '#8b5cf6',
    saColor: '#7c3aed',
    homepassEstimate: 34600,
    activeLisEstimate: 21500,
    occupancyRate: 62.1,
    telkomMarketShare: 63,
    battleZoneStatus: 'RED ZONE',
    dominantCompetitor: 'MyRepublic, Biznet & ICONNET',
    competitors: [
      {
        name: 'MyRepublic',
        tier: 'Nasional',
        priceRange: 'Rp 245.000 - Rp 450.000',
        speedOffer: '30 - 150 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Mojoroto', 'Kec. Semen'],
        notes: 'Menyasar area kampus, kos mahasiswa, dan perumahan baru Mojoroto.'
      },
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 450.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Mojoroto', 'Kec. Banyakan', 'Kec. Grogol'],
        notes: 'Ekspansi mengikuti pertumbuhan koridor Bandara Internasional Dhoho Kediri (Banyakan/Grogol/Tarokan).'
      },
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Mojoroto', 'Kec. Semen', 'Kec. Mojo'],
        notes: 'Kuat di jalur Mojoroto - Semen - Mojo.'
      }
    ],
    counterStrategy: 'Akselerasi penggelaran ODP baru di koridor penyangga Bandara Dhoho (Banyakan, Grogol, Tarokan) dan paket kost/kampus di Mojoroto.'
  },
  {
    id: 'ngadiluwih',
    noSa: 5,
    serviceArea: 'KEDIRI',
    sektor: 'NGADILUWIH',
    mitra: 'TELKOM AKSES',
    techProvisioning: 1,
    techAssurance: 6,
    totalTech: 7,
    kabupatenKota: 'Kab. Kediri Selatan',
    stoCodes: ['NDL'],
    kecamatanList: [
      'Kec. Ngadiluwih',
      'Kec. Kandat',
      'Kec. Kras',
      'Kec. Ringinrejo',
      'Kec. Wates',
      'Kec. Ngancar (Kelud)'
    ],
    kecamatanPoints: [
      { name: 'Kec. Ngadiluwih', lat: -7.9015, lng: 111.9890, isHotspot: true },
      { name: 'Kec. Kandat', lat: -7.9180, lng: 112.0420, isHotspot: true },
      { name: 'Kec. Kras', lat: -7.9590, lng: 111.9720, isHotspot: true },
      { name: 'Kec. Wates', lat: -7.9120, lng: 112.1120, isHotspot: true },
      { name: 'Kec. Ringinrejo', lat: -7.9720, lng: 112.0450, isHotspot: false },
      { name: 'Kec. Ngancar (Lereng Kelud)', lat: -7.9350, lng: 112.1920, isHotspot: false }
    ],
    centerCoord: [-7.9015, 111.9890],
    polygonCoords: [
      [-7.865, 111.920],
      [-7.865, 112.160],
      [-7.995, 112.160],
      [-7.995, 111.920]
    ],
    color: '#a78bfa',
    saColor: '#7c3aed',
    homepassEstimate: 23800,
    activeLisEstimate: 15100,
    occupancyRate: 63.4,
    telkomMarketShare: 71,
    battleZoneStatus: 'AMBER ZONE',
    dominantCompetitor: 'Biznet Jalur Nasional & ICONNET',
    competitors: [
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 400.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Ngadiluwih', 'Kec. Kras'],
        notes: 'Melewati jalur utama Kediri - Tulungagung (Ngadiluwih - Kras).'
      },
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Ngadiluwih', 'Kec. Kandat', 'Kec. Wates'],
        notes: 'Pertumbuhan pelanggan cukup cepat di Kecamatan Wates dan Kandat.'
      },
      {
        name: 'RT/RW Net Kediri Selatan',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 115.000 - Rp 160.000',
        speedOffer: '10 - 20 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Ringinrejo', 'Kec. Ngancar (Kelud)'],
        notes: 'Dominan di desa perkebunan lereng Gunung Kelud.'
      }
    ],
    counterStrategy: 'Optimasi penetrasi paket EZnet di Kec. Wates, Kandat & Ringinrejo serta penjagaan reliabilitas jaringan kabel utama Kediri-Tulungagung.'
  },

  // ================= 6. SA PARE =================
  {
    id: 'gurah',
    noSa: 6,
    serviceArea: 'PARE',
    sektor: 'GURAH',
    mitra: 'PT. GTI',
    techProvisioning: 2,
    techAssurance: 4,
    totalTech: 6,
    kabupatenKota: 'Kab. Kediri Tengah-Timur',
    stoCodes: ['GRH', 'PPR'],
    kecamatanList: [
      'Kec. Gurah',
      'Kec. Plosoklaten',
      'Kec. Pagu',
      'Kec. Kayenkidul',
      'Kec. Papar'
    ],
    kecamatanPoints: [
      { name: 'Kec. Gurah', lat: -7.8135, lng: 112.0942, isHotspot: true },
      { name: 'Kec. Plosoklaten', lat: -7.8480, lng: 112.1420, isHotspot: false },
      { name: 'Kec. Pagu', lat: -7.7850, lng: 112.0950, isHotspot: true },
      { name: 'Kec. Kayenkidul', lat: -7.7520, lng: 112.0980, isHotspot: false },
      { name: 'Kec. Papar', lat: -7.7020, lng: 112.0780, isHotspot: true }
    ],
    centerCoord: [-7.8135, 112.0942],
    polygonCoords: [
      [-7.700, 112.065],
      [-7.700, 112.165],
      [-7.865, 112.165],
      [-7.865, 112.065]
    ],
    color: '#0891b2',
    saColor: '#0891b2',
    homepassEstimate: 19600,
    activeLisEstimate: 12400,
    occupancyRate: 63.3,
    telkomMarketShare: 74,
    battleZoneStatus: 'AMBER ZONE',
    dominantCompetitor: 'ICONNET & RT/RW Net Lokal',
    competitors: [
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Gurah', 'Kec. Pagu', 'Kec. Papar'],
        notes: 'Menyasar perumahan penyangga antara Kota Kediri dan Pare.'
      },
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 400.000',
        speedOffer: '50 - 100 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Gurah', 'Kec. Pagu'],
        notes: 'Melewati jalur poros Kediri - Pare.'
      },
      {
        name: 'RT/RW Net Lokal (Plosoklaten)',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 110.000 - Rp 150.000',
        speedOffer: '10 - 15 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Plosoklaten', 'Kec. Kayenkidul'],
        notes: 'Beroperasi di area pemukiman pedesaan timur Gurah.'
      }
    ],
    counterStrategy: 'Percepatan penanganan tiket gangguan oleh tim PT. GTI di koridor Kediri-Gurah-Papar dan penawaran bundling IndiHome + Indibizz UMKM.'
  },
  {
    id: 'pare',
    noSa: 6,
    serviceArea: 'PARE',
    sektor: 'PARE',
    mitra: 'PT. GTI',
    techProvisioning: 5,
    techAssurance: 7,
    totalTech: 12,
    kabupatenKota: 'Kab. Kediri Timur & Utara (Kampung Inggris)',
    stoCodes: ['PRE', 'KDG'],
    kecamatanList: [
      'Kec. Pare (Kampung Inggris)',
      'Kec. Kandangan',
      'Kec. Kepung',
      'Kec. Puncu',
      'Kec. Badas',
      'Kec. Kunjang',
      'Kec. Purwoasri',
      'Kec. Plemahan'
    ],
    kecamatanPoints: [
      { name: 'Kec. Pare (Kampung Inggris)', lat: -7.7667, lng: 112.1965, isHotspot: true },
      { name: 'Kec. Kandangan', lat: -7.7680, lng: 112.2750, isHotspot: true },
      { name: 'Kec. Kepung', lat: -7.8120, lng: 112.2480, isHotspot: true },
      { name: 'Kec. Badas', lat: -7.7220, lng: 112.2020, isHotspot: true },
      { name: 'Kec. Plemahan', lat: -7.7150, lng: 112.1380, isHotspot: true },
      { name: 'Kec. Purwoasri', lat: -7.6580, lng: 112.1180, isHotspot: false },
      { name: 'Kec. Kunjang', lat: -7.6720, lng: 112.1780, isHotspot: false }
    ],
    centerCoord: [-7.7667, 112.1965],
    polygonCoords: [
      [-7.650, 112.140],
      [-7.650, 112.330],
      [-7.865, 112.330],
      [-7.865, 112.140]
    ],
    color: '#06b6d4',
    saColor: '#0891b2',
    homepassEstimate: 38900,
    activeLisEstimate: 24700,
    occupancyRate: 63.5,
    telkomMarketShare: 64,
    battleZoneStatus: 'RED ZONE',
    dominantCompetitor: 'Biznet Home, ICONNET & ISP Kampung Inggris',
    competitors: [
      {
        name: 'Biznet Home & Metronet',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 600.000',
        speedOffer: '50 - 250 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Pare (Kampung Inggris)', 'Kec. Badas'],
        notes: 'Sangat kuat di ratusan lembaga kursus dan camp asrama Kampung Inggris (Tulungrejo & Pelem).'
      },
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 399.000',
        speedOffer: '35 - 100 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Pare (Kampung Inggris)', 'Kec. Kepung', 'Kec. Kandangan', 'Kec. Plemahan'],
        notes: 'Agresif di pemukiman sekitar Pare, Kepung, dan Kandangan.'
      },
      {
        name: 'ISP Lokal Dedicated & RT/RW Net',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 150.000 - Rp 350.000',
        speedOffer: '20 - 100 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Pare (Kampung Inggris)', 'Kec. Puncu', 'Kec. Kunjang'],
        notes: 'Menyediakan bandwidth terkelola (managed service) untuk camp kursus bahasa Inggris.'
      }
    ],
    counterStrategy: '5 Teknisi PSB PT. GTI fokus akuisisi High-Bandwidth Indibizz Kursus/Asrama di Kampung Inggris Pare dengan SLA prioritas.'
  },

  // ================= 7. SA NGANJUK =================
  {
    id: 'nganjuk',
    noSa: 7,
    serviceArea: 'NGANJUK',
    sektor: 'NGANJUK',
    mitra: 'PT. GTI',
    techProvisioning: 4,
    techAssurance: 8,
    totalTech: 12,
    kabupatenKota: 'Kab. Nganjuk (Pusat, Barat & Selatan)',
    stoCodes: ['NGJ', 'BRB'],
    kecamatanList: [
      'Kec. Nganjuk (Kota)',
      'Kec. Bagor',
      'Kec. Wilangan',
      'Kec. Berbek',
      'Kec. Loceret',
      'Kec. Sukomoro',
      'Kec. Rejoso',
      'Kec. Sawahan',
      'Kec. Ngetos',
      'Kec. Gondang',
      'Kec. Lengkong'
    ],
    kecamatanPoints: [
      { name: 'Kec. Nganjuk (Kota)', lat: -7.6042, lng: 111.9035, isHotspot: true },
      { name: 'Kec. Loceret', lat: -7.6520, lng: 111.8920, isHotspot: true },
      { name: 'Kec. Berbek', lat: -7.6590, lng: 111.8550, isHotspot: true },
      { name: 'Kec. Bagor', lat: -7.5820, lng: 111.8510, isHotspot: true },
      { name: 'Kec. Sukomoro (Nganjuk)', lat: -7.6090, lng: 111.9480, isHotspot: true },
      { name: 'Kec. Rejoso', lat: -7.5350, lng: 111.9020, isHotspot: false },
      { name: 'Kec. Sawahan (Sedudo)', lat: -7.7320, lng: 111.7920, isHotspot: false }
    ],
    centerCoord: [-7.6042, 111.9035],
    polygonCoords: [
      [-7.450, 111.760],
      [-7.450, 111.975],
      [-7.740, 111.975],
      [-7.740, 111.760]
    ],
    color: '#e11d48',
    saColor: '#e11d48',
    homepassEstimate: 36500,
    activeLisEstimate: 22900,
    occupancyRate: 62.7,
    telkomMarketShare: 68,
    battleZoneStatus: 'RED ZONE',
    dominantCompetitor: 'Biznet Home & ICONNET',
    competitors: [
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 450.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Nganjuk (Kota)', 'Kec. Sukomoro', 'Kec. Bagor', 'Kec. Loceret'],
        notes: 'Penetrasi kuat di sepanjang Jl. Ahmad Yani Nganjuk Kota hingga Sukomoro.'
      },
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Nganjuk (Kota)', 'Kec. Loceret', 'Kec. Berbek', 'Kec. Rejoso'],
        notes: 'Jaringan distribusi merata di perumahan Nganjuk Kota, Loceret, dan Berbek.'
      },
      {
        name: 'RT/RW Net Lereng Wilis (Sawahan/Ngetos)',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 115.000 - Rp 160.000',
        speedOffer: '10 - 20 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Sawahan', 'Kec. Ngetos', 'Kec. Gondang', 'Kec. Wilangan'],
        notes: 'Menjangkau desa pegunungan selatan dan utara Nganjuk.'
      }
    ],
    counterStrategy: 'Penjagaan ketat pelanggan eksisting di Nganjuk Kota & Loceret oleh 8 teknisi Assurance PT. GTI serta penetrasi kawasan industri Nganjuk.'
  },
  {
    id: 'warujayeng',
    noSa: 7,
    serviceArea: 'NGANJUK',
    sektor: 'WARUJAYENG',
    mitra: 'PT. GTI',
    techProvisioning: 4,
    techAssurance: 7,
    totalTech: 11,
    kabupatenKota: 'Kab. Nganjuk Timur (Tanjunganom & Kertosono)',
    stoCodes: ['WRJ', 'KTS'],
    kecamatanList: [
      'Kec. Tanjunganom (Warujayeng)',
      'Kec. Kertosono',
      'Kec. Baron',
      'Kec. Prambon',
      'Kec. Pace',
      'Kec. Ngronggot',
      'Kec. Patianrowo',
      'Kec. Jatikalen'
    ],
    kecamatanPoints: [
      { name: 'Kec. Tanjunganom (Warujayeng)', lat: -7.6095, lng: 112.0115, isHotspot: true },
      { name: 'Kec. Kertosono', lat: -7.5920, lng: 112.1020, isHotspot: true },
      { name: 'Kec. Baron', lat: -7.6010, lng: 112.0580, isHotspot: true },
      { name: 'Kec. Prambon', lat: -7.6820, lng: 112.0250, isHotspot: true },
      { name: 'Kec. Ngronggot', lat: -7.6580, lng: 112.0780, isHotspot: true },
      { name: 'Kec. Pace', lat: -7.6720, lng: 111.9480, isHotspot: false }
    ],
    centerCoord: [-7.6095, 112.0515],
    polygonCoords: [
      [-7.450, 111.975],
      [-7.450, 112.165],
      [-7.720, 112.165],
      [-7.720, 111.975]
    ],
    color: '#f43f5e',
    saColor: '#e11d48',
    homepassEstimate: 31700,
    activeLisEstimate: 19800,
    occupancyRate: 62.5,
    telkomMarketShare: 69,
    battleZoneStatus: 'AMBER ZONE',
    dominantCompetitor: 'Biznet Kertosono, ICONNET & ISP Lokal',
    competitors: [
      {
        name: 'Biznet Home',
        tier: 'Nasional',
        priceRange: 'Rp 250.000 - Rp 450.000',
        speedOffer: '50 - 150 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Kertosono', 'Kec. Baron', 'Kec. Tanjunganom (Warujayeng)'],
        notes: 'Simpul persimpangan jalur nasional Kertosono - Baron - Warujayeng menjadi fokus Biznet.'
      },
      {
        name: 'ICONNET (PLN Icon Plus)',
        tier: 'BUMN/Utilitas',
        priceRange: 'Rp 239.000 - Rp 349.000',
        speedOffer: '35 - 50 Mbps',
        threatLevel: 'Tinggi',
        hotspotKecamatan: ['Kec. Tanjunganom (Warujayeng)', 'Kec. Kertosono', 'Kec. Prambon', 'Kec. Ngronggot'],
        notes: 'Kuat di area pemukiman padat Warujayeng, Prambon, dan Ngronggot.'
      },
      {
        name: 'RT/RW Net Nganjuk Timur',
        tier: 'Lokal / RT-RW Net',
        priceRange: 'Rp 110.000 - Rp 155.000',
        speedOffer: '10 - 20 Mbps',
        threatLevel: 'Sedang',
        hotspotKecamatan: ['Kec. Pace', 'Kec. Patianrowo', 'Kec. Ngronggot'],
        notes: 'Masif di area pedesaan Ngronggot dan Pace.'
      }
    ],
    counterStrategy: 'Sinergi 4 teknisi PSB & 7 teknisi Assurance di STO Warujayeng (WRJ) & Kertosono (KTS) untuk merespons cepat demand koridor perdagangan Kertosono-Prambon.'
  }
];

export interface ServiceAreaGroupSummary {
  no: number;
  serviceArea: string;
  mitra: 'TELKOM AKSES' | 'PT. DKU' | 'PT. GTI';
  sectors: AdoSectorData[];
  totalTechProv: number;
  totalTechAssu: number;
  totalTechAll: number;
  totalKecamatan: number;
}

export function getGroupedServiceAreas(): ServiceAreaGroupSummary[] {
  const map = new Map<string, ServiceAreaGroupSummary>();
  ADO_MADIUN_SECTORS.forEach((sec) => {
    const existing = map.get(sec.serviceArea);
    if (!existing) {
      map.set(sec.serviceArea, {
        no: sec.noSa,
        serviceArea: sec.serviceArea,
        mitra: sec.mitra,
        sectors: [sec],
        totalTechProv: sec.techProvisioning,
        totalTechAssu: sec.techAssurance,
        totalTechAll: sec.totalTech,
        totalKecamatan: sec.kecamatanList.length
      });
    } else {
      existing.sectors.push(sec);
      existing.totalTechProv += sec.techProvisioning;
      existing.totalTechAssu += sec.techAssurance;
      existing.totalTechAll += sec.totalTech;
      existing.totalKecamatan += sec.kecamatanList.length;
    }
  });
  return Array.from(map.values()).sort((a, b) => a.no - b.no);
}
