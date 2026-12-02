import { useCallback, useEffect, useState } from 'react';
import {
  buildKpiReasonKey,
  deleteKpiReasonFromLocal,
  fetchKpiReasonsFromLocal,
  KPI_REASON_STORAGE_KEY,
  KpiCellContext,
  KpiReasonRecord,
  saveKpiReasonToLocal,
  subscribeLocalReasons,
} from './kpiReasonService';

export function useKpiReasons(monthTrigger?: string | number) {
  const [reasonMap, setReasonMap] = useState<Record<string, KpiReasonRecord>>({});
  const [activeCell, setActiveCell] = useState<KpiCellContext | null>(null);
  const [isLoadingReasons, setIsLoadingReasons] = useState<boolean>(false);

  const reloadReasons = useCallback(async () => {
    setIsLoadingReasons(true);
    try {
      const res = await fetchKpiReasonsFromLocal();
      setReasonMap(res.byKey);
    } finally {
      setIsLoadingReasons(false);
    }
  }, []);

  useEffect(() => {
    reloadReasons();
  }, [reloadReasons, monthTrigger]);

  useEffect(() => {
    const unsub = subscribeLocalReasons((byKey) => {
      setReasonMap({ ...byKey });
    });

    const handleStorage = (e: StorageEvent) => {
      if (e.key === KPI_REASON_STORAGE_KEY) {
        reloadReasons();
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => {
      unsub();
      window.removeEventListener('storage', handleStorage);
    };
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
      const fresh = await saveKpiReasonToLocal(ctx, reasonText);
      setReasonMap(fresh.byKey);
    },
    []
  );

  const handleDeleteReason = useCallback(async (ctx: KpiCellContext) => {
    const fresh = await deleteKpiReasonFromLocal(ctx);
    setReasonMap(fresh.byKey);
  }, []);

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
    handleDeleteReason,
  };
}
