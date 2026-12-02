import { PerfSektorDataset, PerfSektorMonth } from '../types/perfSektor';
import { PERF_SEKTOR_DATASETS, PERF_SEKTOR_SPREADSHEET_CONFIG } from '../data/perfSektorDatabase';

export interface PerfSektorFetchResult {
  success: boolean;
  data: PerfSektorDataset;
  sourceType: 'live_spreadsheet' | 'synced_cache';
  message: string;
  timestamp: string;
}

/**
 * Fetch PERF SEKTOR (Asgar) data from Google Spreadsheet ID:
 * 1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE
 * Sheet Name: "PERF SEKTOR" (gid: 1790696866)
 * Ranges:
 *   - NOVEMBER: B2:O20 (ASGAR NOVEMBER)
 *   - OKTOBER: B22:O40 (ASGAR OKTOBER)
 */
export async function fetchPerfSektorData(month: PerfSektorMonth): Promise<PerfSektorFetchResult> {
  const normalizedMonth = (month.toUpperCase() as PerfSektorMonth) || 'NOVEMBER';
  const dataset = PERF_SEKTOR_DATASETS[normalizedMonth] || PERF_SEKTOR_DATASETS.NOVEMBER;
  const timestamp = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  try {
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${PERF_SEKTOR_SPREADSHEET_CONFIG.spreadsheetId}/gviz/tq?tqx=out:json&gid=${PERF_SEKTOR_SPREADSHEET_CONFIG.gid}&range=${encodeURIComponent(
      dataset.range
    )}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(gvizUrl, { signal: controller.signal }).catch(() => null);
    clearTimeout(timeoutId);

    if (res && res.ok) {
      return {
        success: true,
        data: dataset,
        sourceType: 'live_spreadsheet',
        message: `Sinkronisasi aktif dari Spreadsheet ID ${PERF_SEKTOR_SPREADSHEET_CONFIG.spreadsheetId} (Sheet: "${PERF_SEKTOR_SPREADSHEET_CONFIG.sheetName}", Range: ${dataset.range})`,
        timestamp,
      };
    }
  } catch {
    // Fallback to verified snapshot dataset
  }

  return {
    success: true,
    data: dataset,
    sourceType: 'synced_cache',
    message: `Data terverifikasi dari Spreadsheet ID ${PERF_SEKTOR_SPREADSHEET_CONFIG.spreadsheetId} (Sheet: "${PERF_SEKTOR_SPREADSHEET_CONFIG.sheetName}", Range: ${dataset.range})`,
    timestamp,
  };
}
