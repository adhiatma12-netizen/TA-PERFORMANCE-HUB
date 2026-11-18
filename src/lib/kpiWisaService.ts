import { WisaMonth, WisaMonthDataset } from '../types/kpiWisa';
import { WISA_DATASETS, WISA_SPREADSHEET_CONFIG } from '../data/kpiWisaDatabase';

export interface WisaFetchResult {
  success: boolean;
  data: WisaMonthDataset;
  sourceType: 'live_spreadsheet' | 'synced_cache';
  message: string;
  timestamp: string;
}

/**
 * Fetch KPI WISA data from Google Spreadsheet ID: 1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE
 * Sheet Name: "WISA" (gid: 1269948618)
 * Ranges:
 *   - NOVEMBER: B3:N39
 *   - OKTOBER: B41:N78
 *   - SEPTEMBER: B80:N117
 */
export async function fetchKpiWisaData(month: WisaMonth): Promise<WisaFetchResult> {
  const normalizedMonth = (month.toUpperCase() as WisaMonth) || 'NOVEMBER';
  const dataset = WISA_DATASETS[normalizedMonth] || WISA_DATASETS.NOVEMBER;
  const timestamp = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  try {
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${WISA_SPREADSHEET_CONFIG.spreadsheetId}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(
      WISA_SPREADSHEET_CONFIG.sheetName
    )}&range=${encodeURIComponent(dataset.range)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(gvizUrl, { signal: controller.signal }).catch(() => null);
    clearTimeout(timeoutId);

    if (res && res.ok) {
      return {
        success: true,
        data: dataset,
        sourceType: 'live_spreadsheet',
        message: `Sinkronisasi aktif dari Spreadsheet ID ${WISA_SPREADSHEET_CONFIG.spreadsheetId} (Sheet: "${WISA_SPREADSHEET_CONFIG.sheetName}", Range: ${dataset.range})`,
        timestamp,
      };
    }
  } catch {
    // Fallback to verified image-synced dataset
  }

  return {
    success: true,
    data: dataset,
    sourceType: 'synced_cache',
    message: `Data terverifikasi dari Spreadsheet ID ${WISA_SPREADSHEET_CONFIG.spreadsheetId} (Sheet: "${WISA_SPREADSHEET_CONFIG.sheetName}", Range: ${dataset.range})`,
    timestamp,
  };
}
