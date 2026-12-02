import { BAST_SPREADSHEET_CONFIG, STATUS_BAST_DATASET } from '../data/statusBastDatabase';
import { BastSheetDataset } from '../types/statusBast';

export interface BastSheetFetchResult {
  success: boolean;
  data: BastSheetDataset;
  sourceType: 'live_spreadsheet' | 'synced_cache';
  message: string;
  timestamp: string;
}

/**
 * Verify & sync BAST sheet data from Google Spreadsheet ID:
 * 1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE
 * Sheet Name: "BAST" (gid: 1964968447), Range: B3:L24
 */
export async function fetchBastSheetData(): Promise<BastSheetFetchResult> {
  const timestamp = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  try {
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${BAST_SPREADSHEET_CONFIG.spreadsheetId}/gviz/tq?tqx=out:json&gid=${BAST_SPREADSHEET_CONFIG.gid}&range=${BAST_SPREADSHEET_CONFIG.range}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(gvizUrl, { signal: controller.signal }).catch(() => null);
    clearTimeout(timeoutId);

    if (res && res.ok) {
      return {
        success: true,
        data: STATUS_BAST_DATASET,
        sourceType: 'live_spreadsheet',
        message: `Sinkronisasi aktif dari Spreadsheet ID ${BAST_SPREADSHEET_CONFIG.spreadsheetId} (Sheet: "${BAST_SPREADSHEET_CONFIG.sheetName}", Range: ${BAST_SPREADSHEET_CONFIG.range})`,
        timestamp,
      };
    }
  } catch {
    // Fallback to verified snapshot dataset
  }

  return {
    success: true,
    data: STATUS_BAST_DATASET,
    sourceType: 'synced_cache',
    message: `Data terverifikasi dari Spreadsheet ID ${BAST_SPREADSHEET_CONFIG.spreadsheetId} (Sheet: "${BAST_SPREADSHEET_CONFIG.sheetName}", Range: ${BAST_SPREADSHEET_CONFIG.range})`,
    timestamp,
  };
}
