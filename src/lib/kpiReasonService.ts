import { getAccessToken, getCurrentGoogleUser, setCachedAccessToken } from './googleAuth';

export const KPI_REASON_SPREADSHEET_ID = '1weBRqT10YFQEg09OuwswJWsHiQWbDnCJl4Ff6OpR_JE';
export const KPI_REASON_SHEET_NAME = 'REASON KPI';

export const KPI_REASON_HEADERS = [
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
] as const;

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
  rowNumber?: number;
}

export interface KpiReasonFetchResult {
  records: KpiReasonRecord[];
  byKey: Record<string, KpiReasonRecord>;
  sheetAvailable: boolean;
  source: 'sheets_api' | 'gviz_public' | 'unavailable';
}

function normalizePart(val: string | undefined | null): string {
  return String(val ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, ' ');
}

export function buildKpiReasonKey(ctx: Pick<
  KpiCellContext,
  'sourcePage' | 'tahun' | 'bulan' | 'serviceArea' | 'sektor' | 'indicatorCode'
>): string {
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

function mapRowsToRecords(rows: string[][], startRowNumber: number): KpiReasonRecord[] {
  const records: KpiReasonRecord[] = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.length === 0) continue;
    const keyId = String(r[0] ?? '').trim();
    if (!keyId || keyId.toUpperCase() === 'KEY_ID') continue;

    records.push({
      keyId,
      tanggalUpdate: String(r[1] ?? '').trim(),
      sumberHalaman: String(r[2] ?? '').trim(),
      tahun: String(r[3] ?? '').trim(),
      bulan: String(r[4] ?? '').trim(),
      serviceArea: String(r[5] ?? '').trim(),
      sektor: String(r[6] ?? '').trim(),
      indikatorKpi: String(r[7] ?? '').trim(),
      kodeIndikator: String(r[8] ?? '').trim(),
      nilaiKpi: String(r[9] ?? '').trim(),
      targetKpi: String(r[10] ?? '').trim(),
      statusKpi: String(r[11] ?? '').trim(),
      reason: String(r[12] ?? '').trim(),
      updatedBy: String(r[13] ?? '').trim(),
      rowNumber: startRowNumber + i,
    });
  }
  return records;
}

function buildRecordMap(records: KpiReasonRecord[]): Record<string, KpiReasonRecord> {
  const byKey: Record<string, KpiReasonRecord> = {};
  for (const rec of records) {
    byKey[rec.keyId] = rec;
  }
  return byKey;
}

function parseGvizResponse(text: string): KpiReasonRecord[] | null {
  const startIdx = text.indexOf('{');
  const endIdx = text.lastIndexOf('}');
  if (startIdx === -1 || endIdx === -1) return null;

  const json = JSON.parse(text.slice(startIdx, endIdx + 1));
  const table = json?.table;
  if (!table || !Array.isArray(table.cols) || !Array.isArray(table.rows)) {
    return null;
  }

  // Verify this actually came from REASON KPI (gviz falls back to sheet 0 if tab doesn't exist)
  const colLabels: string[] = table.cols.map((c: any) => String(c?.label ?? '').trim().toUpperCase());
  const firstRowVals: string[] = (table.rows[0]?.c || []).map((cell: any) =>
    String(cell?.v ?? '').trim().toUpperCase()
  );

  const hasExpectedHeaders =
    (colLabels[0] === 'KEY_ID' && (colLabels[12] === 'REASON' || colLabels[2] === 'SUMBER_HALAMAN')) ||
    (firstRowVals[0] === 'KEY_ID' && (firstRowVals[12] === 'REASON' || firstRowVals[2] === 'SUMBER_HALAMAN'));

  if (!hasExpectedHeaders) {
    return null;
  }

  const rawRows: string[][] = table.rows.map((row: any) => {
    const cells = row?.c || [];
    return Array.from({ length: 14 }, (_, idx) => {
      const cell = cells[idx];
      if (!cell || cell.v === null || cell.v === undefined) return '';
      return String(cell.f ?? cell.v);
    });
  });

  // Determine if row 0 is the header row inside table.rows
  const startsWithHeader = firstRowVals[0] === 'KEY_ID';
  const dataRows = startsWithHeader ? rawRows.slice(1) : rawRows;
  const startRow = startsWithHeader ? 2 : 2;
  return mapRowsToRecords(dataRows, startRow);
}

/**
 * Fetch KPI Reason records from Google Spreadsheet (Sheet: 'REASON KPI').
 * Uses Sheets API v4 when authenticated, and falls back to public GViz JSON read when unauthenticated.
 */
export async function fetchKpiReasonsFromSheet(): Promise<KpiReasonFetchResult> {
  const token = await getAccessToken();

  if (token) {
    try {
      const range = encodeURIComponent(`'${KPI_REASON_SHEET_NAME}'!A1:N`);
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${KPI_REASON_SPREADSHEET_ID}/values/${range}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });

      if (res.ok) {
        const data = await res.json();
        const values: string[][] = Array.isArray(data?.values) ? data.values : [];
        const hasHeader =
          values.length > 0 && String(values[0]?.[0] ?? '').trim().toUpperCase() === 'KEY_ID';
        const dataRows = hasHeader ? values.slice(1) : values;
        const records = mapRowsToRecords(dataRows, hasHeader ? 2 : 1);
        return {
          records,
          byKey: buildRecordMap(records),
          sheetAvailable: true,
          source: 'sheets_api',
        };
      }

      if (res.status === 401 || res.status === 403) {
        setCachedAccessToken(null);
      } else if (res.status === 400 || res.status === 404) {
        // Tab likely doesn't exist yet
        return {
          records: [],
          byKey: {},
          sheetAvailable: false,
          source: 'sheets_api',
        };
      }
    } catch {
      // Fallback to public read below
    }
  }

  try {
    const gvizUrl = `https://docs.google.com/spreadsheets/d/${KPI_REASON_SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(
      KPI_REASON_SHEET_NAME
    )}&_ts=${Date.now()}`;
    const res = await fetch(gvizUrl, { cache: 'no-store' });
    if (res.ok) {
      const text = await res.text();
      const parsed = parseGvizResponse(text);
      if (parsed !== null) {
        return {
          records: parsed,
          byKey: buildRecordMap(parsed),
          sheetAvailable: true,
          source: 'gviz_public',
        };
      }
    }
  } catch {
    // Ignore read errors
  }

  return {
    records: [],
    byKey: {},
    sheetAvailable: false,
    source: 'unavailable',
  };
}

async function ensureReasonSheetAndHeader(token: string): Promise<void> {
  // 1. Check spreadsheet tabs metadata
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${KPI_REASON_SPREADSHEET_ID}?fields=sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    }
  );

  if (metaRes.status === 401 || metaRes.status === 403) {
    setCachedAccessToken(null);
    throw new Error('AUTH_EXPIRED');
  }
  if (!metaRes.ok) {
    const errText = await metaRes.text().catch(() => '');
    throw new Error(`Gagal memeriksa sheet REASON KPI (${metaRes.status}): ${errText}`);
  }

  const meta = await metaRes.json();
  const sheetTitles: string[] = (meta?.sheets || []).map((s: any) =>
    String(s?.properties?.title ?? '')
  );

  if (!sheetTitles.includes(KPI_REASON_SHEET_NAME)) {
    // Create 'REASON KPI' tab
    const createRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${KPI_REASON_SPREADSHEET_ID}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              addSheet: {
                properties: {
                  title: KPI_REASON_SHEET_NAME,
                },
              },
            },
          ],
        }),
      }
    );
    if (!createRes.ok) {
      const errText = await createRes.text().catch(() => '');
      throw new Error(`Gagal membuat tab '${KPI_REASON_SHEET_NAME}': ${errText}`);
    }
  }

  // 2. Check header row A1:N1
  const headerRange = encodeURIComponent(`'${KPI_REASON_SHEET_NAME}'!A1:N1`);
  const headerCheck = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${KPI_REASON_SPREADSHEET_ID}/values/${headerRange}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    }
  );

  let needsHeader = true;
  if (headerCheck.ok) {
    const headerJson = await headerCheck.json();
    const firstCell = String(headerJson?.values?.[0]?.[0] ?? '').trim().toUpperCase();
    if (firstCell === 'KEY_ID') {
      needsHeader = false;
    }
  }

  if (needsHeader) {
    const writeHeaderRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${KPI_REASON_SPREADSHEET_ID}/values/${headerRange}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: `'${KPI_REASON_SHEET_NAME}'!A1:N1`,
          majorDimension: 'ROWS',
          values: [[...KPI_REASON_HEADERS]],
        }),
      }
    );
    if (!writeHeaderRes.ok) {
      const errText = await writeHeaderRes.text().catch(() => '');
      throw new Error(`Gagal menulis header sheet '${KPI_REASON_SHEET_NAME}': ${errText}`);
    }
  }
}

/**
 * Save or update a KPI Reason row in Google Spreadsheet ('REASON KPI' tab)
 * and immediately re-fetch the latest table from the spreadsheet.
 */
export async function saveKpiReasonToSheet(
  context: KpiCellContext,
  reasonText: string
): Promise<KpiReasonFetchResult> {
  const token = await getAccessToken();
  if (!token) {
    throw new Error('AUTH_REQUIRED');
  }

  await ensureReasonSheetAndHeader(token);

  const keyId = buildKpiReasonKey(context);
  const currentUser = getCurrentGoogleUser();
  const updatedBy = currentUser?.email || currentUser?.displayName || 'User';
  const nowStr = formatReadableTimestamp();

  const rowValues: string[] = [
    keyId,
    nowStr,
    context.sourcePage,
    context.tahun || '2026',
    normalizePart(context.bulan),
    context.serviceArea || '-',
    context.sektor || '-',
    context.indicatorName,
    context.indicatorCode,
    context.valueDisplay,
    context.targetDisplay,
    context.status,
    reasonText.trim(),
    updatedBy,
  ];

  // Read existing column A to check whether this KEY_ID already has a row
  const colARange = encodeURIComponent(`'${KPI_REASON_SHEET_NAME}'!A1:A`);
  const existingRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${KPI_REASON_SPREADSHEET_ID}/values/${colARange}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    }
  );

  if (existingRes.status === 401 || existingRes.status === 403) {
    setCachedAccessToken(null);
    throw new Error('AUTH_EXPIRED');
  }

  let existingRowNumber: number | null = null;
  if (existingRes.ok) {
    const existingData = await existingRes.json();
    const colValues: string[][] = Array.isArray(existingData?.values) ? existingData.values : [];
    for (let i = 0; i < colValues.length; i++) {
      const cellKey = String(colValues[i]?.[0] ?? '').trim();
      if (cellKey === keyId) {
        existingRowNumber = i + 1; // 1-indexed sheet row
        break;
      }
    }
  }

  if (existingRowNumber !== null) {
    const updateRange = encodeURIComponent(
      `'${KPI_REASON_SHEET_NAME}'!A${existingRowNumber}:N${existingRowNumber}`
    );
    const putRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${KPI_REASON_SPREADSHEET_ID}/values/${updateRange}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: `'${KPI_REASON_SHEET_NAME}'!A${existingRowNumber}:N${existingRowNumber}`,
          majorDimension: 'ROWS',
          values: [rowValues],
        }),
      }
    );

    if (putRes.status === 401 || putRes.status === 403) {
      setCachedAccessToken(null);
      throw new Error('AUTH_EXPIRED');
    }
    if (!putRes.ok) {
      const errText = await putRes.text().catch(() => '');
      throw new Error(`Gagal memperbarui reason ke sheet REASON KPI: ${errText}`);
    }
  } else {
    const appendRange = encodeURIComponent(`'${KPI_REASON_SHEET_NAME}'!A:N`);
    const postRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${KPI_REASON_SPREADSHEET_ID}/values/${appendRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          majorDimension: 'ROWS',
          values: [rowValues],
        }),
      }
    );

    if (postRes.status === 401 || postRes.status === 403) {
      setCachedAccessToken(null);
      throw new Error('AUTH_EXPIRED');
    }
    if (!postRes.ok) {
      const errText = await postRes.text().catch(() => '');
      throw new Error(`Gagal menyimpan reason baru ke sheet REASON KPI: ${errText}`);
    }
  }

  // Re-fetch from spreadsheet so state stays 100% synced with REASON KPI sheet
  return fetchKpiReasonsFromSheet();
}
