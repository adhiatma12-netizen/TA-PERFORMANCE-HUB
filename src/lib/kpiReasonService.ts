export const KPI_REASON_STORAGE_KEY = 'telkom_akses_kpi_reasons_v1';

export type KpiAchievementStatus = 'TERCAPAI' | 'TIDAK TERCAPAI' | 'INFO';

export interface KpiCellContext {
  sourcePage: string;
  tahun: string;
  bulan: string;
  serviceArea: string;
  sektor: string;
  indicatorName: string;
  indicatorCode: string;
  valueDisplay: string;
  targetDisplay: string;
  status: KpiAchievementStatus;
}

export interface KpiReasonRecord {
  keyId: string;
  tanggalUpdate: string;
  sumberHalaman: string;
  tahun: string;
  bulan: string;
  serviceArea: string;
  sektor: string;
  indikatorKpi: string;
  kodeIndikator: string;
  nilaiKpi: string;
  targetKpi: string;
  statusKpi: string;
  reason: string;
  updatedBy: string;
}

export interface KpiReasonFetchResult {
  records: KpiReasonRecord[];
  byKey: Record<string, KpiReasonRecord>;
  sheetAvailable: boolean;
  source: 'local_storage';
}

type LocalReasonListener = (byKey: Record<string, KpiReasonRecord>) => void;
const localReasonListeners = new Set<LocalReasonListener>();

export function subscribeLocalReasons(listener: LocalReasonListener): () => void {
  localReasonListeners.add(listener);
  return () => {
    localReasonListeners.delete(listener);
  };
}

function notifyLocalReasonListeners(byKey: Record<string, KpiReasonRecord>) {
  localReasonListeners.forEach((listener) => {
    try {
      listener(byKey);
    } catch {
      // Ignore listener errors
    }
  });
}

function normalizePart(val: string | undefined | null): string {
  return String(val ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' ');
}

export function buildKpiReasonKey(
  ctx: Pick<KpiCellContext, 'sourcePage' | 'tahun' | 'bulan' | 'serviceArea' | 'sektor' | 'indicatorCode'>
): string {
  return [
    normalizePart(ctx.sourcePage),
    normalizePart(ctx.tahun || '2026'),
    normalizePart(ctx.bulan),
    normalizePart(ctx.serviceArea || '-'),
    normalizePart(ctx.sektor || '-'),
    normalizePart(ctx.indicatorCode),
  ].join('|');
}

function formatReadableTimestamp(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function getCurrentOperatorName(): string {
  if (typeof window === 'undefined') return 'Operator';
  return (
    localStorage.getItem('telkom_akses_auth_user') ||
    sessionStorage.getItem('telkom_akses_auth_user') ||
    'Operator Dashboard'
  );
}

function readLocalReasonMap(): Record<string, KpiReasonRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(KPI_REASON_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, KpiReasonRecord>;
  } catch {
    return {};
  }
}

function writeLocalReasonMap(byKey: Record<string, KpiReasonRecord>): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KPI_REASON_STORAGE_KEY, JSON.stringify(byKey));
  notifyLocalReasonListeners(byKey);
}

export async function fetchKpiReasonsFromLocal(): Promise<KpiReasonFetchResult> {
  const byKey = readLocalReasonMap();
  const records = Object.values(byKey);
  return {
    records,
    byKey,
    sheetAvailable: true,
    source: 'local_storage',
  };
}

export async function saveKpiReasonToLocal(
  context: KpiCellContext,
  reasonText: string
): Promise<KpiReasonFetchResult> {
  const byKey = { ...readLocalReasonMap() };
  const keyId = buildKpiReasonKey(context);
  const cleanReason = reasonText.trim();

  if (!cleanReason) {
    delete byKey[keyId];
  } else {
    byKey[keyId] = {
      keyId,
      tanggalUpdate: formatReadableTimestamp(),
      sumberHalaman: context.sourcePage,
      tahun: context.tahun || '2026',
      bulan: normalizePart(context.bulan),
      serviceArea: context.serviceArea || '-',
      sektor: context.sektor || '-',
      indikatorKpi: context.indicatorName,
      kodeIndikator: context.indicatorCode,
      nilaiKpi: context.valueDisplay,
      targetKpi: context.targetDisplay,
      statusKpi: context.status,
      reason: cleanReason,
      updatedBy: getCurrentOperatorName(),
    };
  }

  writeLocalReasonMap(byKey);
  return fetchKpiReasonsFromLocal();
}

export async function deleteKpiReasonFromLocal(
  context: KpiCellContext
): Promise<KpiReasonFetchResult> {
  const byKey = { ...readLocalReasonMap() };
  const keyId = buildKpiReasonKey(context);
  delete byKey[keyId];
  writeLocalReasonMap(byKey);
  return fetchKpiReasonsFromLocal();
}

export function exportLocalKpiReasonsCsv(): number {
  const records = Object.values(readLocalReasonMap());
  if (records.length === 0) return 0;

  const headers = [
    'KEY_ID',
    'TANGGAL_UPDATE',
    'SUMBER_HALAMAN',
    'TAHUN',
    'BULAN',
    'SERVICE_AREA',
    'SEKTOR',
    'INDIKATOR_KPI',
    'KODE_INDIKATOR',
    'NILAI_KPI',
    'TARGET_KPI',
    'STATUS_KPI',
    'REASON',
    'UPDATED_BY',
  ];

  const escape = (v: string) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = records.map((r) =>
    [
      r.keyId,
      r.tanggalUpdate,
      r.sumberHalaman,
      r.tahun,
      r.bulan,
      r.serviceArea,
      r.sektor,
      r.indikatorKpi,
      r.kodeIndikator,
      r.nilaiKpi,
      r.targetKpi,
      r.statusKpi,
      r.reason,
      r.updatedBy,
    ]
      .map(escape)
      .join(';')
  );

  const csv = [headers.join(';'), ...rows].join('\n');
  const link = document.createElement('a');
  link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
  link.download = `REASON_KPI_LOKAL_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return records.length;
}

// Backwards-compatible aliases
export const fetchKpiReasonsFromSheet = fetchKpiReasonsFromLocal;
export const saveKpiReasonToSheet = saveKpiReasonToLocal;
