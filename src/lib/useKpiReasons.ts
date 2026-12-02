import { useCallback, useEffect, useState } from 'react';
import { subscribeAccessToken } from './googleAuth';
import {
  buildKpiReasonKey,
  fetchKpiReasonsFromSheet,
  KpiCellContext,
  KpiReasonRecord,
  saveKpiReasonToSheet,
} from './kpiReasonService';

export function useKpiReasons(monthTrigger?: string | number) {
  const [reasonMap, setReasonMap] = useState<Record<string, KpiReasonRecord>>({});
  const [activeCell, setActiveCell] = useState<KpiCellContext | null>(null);
  const [isLoadingReasons, setIsLoadingReasons] = useState<boolean>(false);

  const reloadReasons = useCallback(async () => {
    setIsLoadingReasons(true);
    try {
      const res = await fetchKpiReasonsFromSheet();
      if (res.sheetAvailable || Object.keys(res.byKey).length > 0) {
        setReasonMap(res.byKey);
      }
    } catch {
      // Keep current map silently if offline
    } finally {
      setIsLoadingReasons(false);
    }
  }, []);

  useEffect(() => {
    reloadReasons();
  }, [reloadReasons, monthTrigger]);

  useEffect(() => {
    return subscribeAccessToken((token) => {
      if (token) {
        reloadReasons();
      }
    });
  }, [reloadReasons]);

  const getReasonRecord = useCallback(
    (
      ctx: Pick<
        KpiCellContext,
        'sourcePage' | 'tahun' | 'bulan' | 'serviceArea' | 'sektor' | 'indicatorCode'
      >
    ): KpiReasonRecord | null => {
      const key = buildKpiReasonKey(ctx);
      return reasonMap[key] ?? null;
    },
    [reasonMap]
  );

  const openReasonModal = useCallback((ctx: KpiCellContext) => {
    setActiveCell(ctx);
  }, []);

  const closeReasonModal = useCallback(() => {
    setActiveCell(null);
  }, []);

  const handleSaveReason = useCallback(
    async (ctx: KpiCellContext, reasonText: string) => {
      const fresh = await saveKpiReasonToSheet(ctx, reasonText);
      setReasonMap(fresh.byKey);
    },
    []
  );

  const activeRecord = activeCell ? getReasonRecord(activeCell) : null;

  return {
    reasonMap,
    isLoadingReasons,
    activeCell,
    activeRecord,
    reloadReasons,
    getReasonRecord,
    openReasonModal,
    closeReasonModal,
    handleSaveReason,
  };
}
