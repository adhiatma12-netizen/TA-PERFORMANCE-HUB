import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  HardDrive,
  Info,
  Loader2,
  MessageSquarePlus,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  buildKpiReasonKey,
  deleteKpiReasonFromLocal,
  exportLocalKpiReasonsCsv,
  KpiCellContext,
  KpiReasonRecord,
} from '../lib/kpiReasonService';

interface KpiReasonModalProps {
  isOpen: boolean;
  cell: KpiCellContext | null;
  existingRecord: KpiReasonRecord | null;
  onClose: () => void;
  onSaveReason: (cell: KpiCellContext, reasonText: string) => Promise<void>;
}

const unsavedDraftCache = new Map<string, string>();

export default function KpiReasonModal({
  isOpen,
  cell,
  existingRecord,
  onClose,
  onSaveReason,
}: KpiReasonModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftReason, setDraftReason] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const savedReason = existingRecord?.reason?.trim() || '';
  const cellKey = cell ? buildKpiReasonKey(cell) : '';

  useEffect(() => {
    if (!isOpen || !cell) return;
    const cachedDraft = unsavedDraftCache.get(cellKey);
    const hasPendingDraft = cachedDraft !== undefined && cachedDraft !== savedReason;

    setIsEditing(hasPendingDraft);
    setDraftReason(hasPendingDraft ? cachedDraft : savedReason);
    setConfirmingDelete(false);
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [isOpen, cell, cellKey, savedReason]);

  if (!isOpen || !cell) return null;

  const handleDraftChange = (val: string) => {
    setDraftReason(val);
    if (cellKey) {
      if (val.trim() === savedReason) {
        unsavedDraftCache.delete(cellKey);
      } else {
        unsavedDraftCache.set(cellKey, val);
      }
    }
  };

  const handleOpenEditor = () => {
    const cachedDraft = unsavedDraftCache.get(cellKey);
    setDraftReason(cachedDraft !== undefined ? cachedDraft : savedReason);
    setIsEditing(true);
    setConfirmingDelete(false);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await onSaveReason(cell, draftReason);
      if (cellKey) {
        unsavedDraftCache.delete(cellKey);
      }
      setIsEditing(false);
      setConfirmingDelete(false);
      setSuccessMsg(
        draftReason.trim()
          ? 'Reason berhasil disimpan ke penyimpanan lokal browser.'
          : 'Reason berhasil dihapus dari penyimpanan lokal.'
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menyimpan reason ke penyimpanan lokal.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await deleteKpiReasonFromLocal(cell);
      if (cellKey) {
        unsavedDraftCache.delete(cellKey);
      }
      setDraftReason('');
      setConfirmingDelete(false);
      setIsEditing(false);
      setSuccessMsg('Reason telah dihapus dari penyimpanan lokal.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal menghapus reason.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportCsv = () => {
    const count = exportLocalKpiReasonsCsv();
    if (count === 0) {
      setErrorMsg('Belum ada catatan reason lokal yang tersimpan untuk diekspor.');
    } else {
      setErrorMsg(null);
      setSuccessMsg(`${count} catatan reason lokal berhasil diekspor ke file CSV.`);
    }
  };

  const isAchieved = cell.status === 'TERCAPAI';
  const isUnder = cell.status === 'TIDAK TERCAPAI';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kpi-reason-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Header */}
        <div className="px-5 py-4 bg-slate-800 text-white flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] text-slate-300 font-medium">
              <HardDrive className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="truncate">{cell.sourcePage}</span>
              <span>·</span>
              <span className="font-bold text-white whitespace-nowrap">
                {cell.bulan} {cell.tahun}
              </span>
            </div>
            <h3
              id="kpi-reason-modal-title"
              className="text-sm sm:text-base font-bold text-white mt-1 truncate"
            >
              {cell.indicatorName}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5 truncate">
              SA: <strong className="text-white">{cell.serviceArea || '-'}</strong> · Sektor/Unit:{' '}
              <strong className="text-white">{cell.sektor || '-'}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
            aria-label="Tutup dialog reason"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Metric Summary Strip */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="text-[10px] font-semibold text-slate-500 uppercase">Nilai KPI</div>
              <div
                className={`text-base font-black font-mono mt-0.5 ${
                  isUnder ? 'text-rose-700' : isAchieved ? 'text-emerald-700' : 'text-slate-900'
                }`}
              >
                {cell.valueDisplay}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="text-[10px] font-semibold text-slate-500 uppercase">Target</div>
              <div className="text-base font-bold font-mono text-slate-800 mt-0.5">
                {cell.targetDisplay || '-'}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between">
              <div className="text-[10px] font-semibold text-slate-500 uppercase">Status</div>
              <div className="mt-1">
                {isAchieved ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    <span>Tercapai</span>
                  </span>
                ) : isUnder ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 text-[10px] font-bold">
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                    <span>Di Bawah</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200 text-slate-700 text-[10px] font-bold">
                    <Info className="w-3 h-3 shrink-0" />
                    <span>Realisasi</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Reason Content Area */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Reason / Alasan Pencapaian
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                <HardDrive className="w-3 h-3 shrink-0" />
                <span>Penyimpanan Lokal</span>
              </span>
            </div>

            {!isEditing ? (
              <div className="space-y-3">
                {savedReason ? (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {savedReason}
                    {existingRecord?.tanggalUpdate && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200/80 text-[10px] text-slate-500 font-mono flex items-center justify-between gap-2">
                        <span>Update: {existingRecord.tanggalUpdate}</span>
                        {existingRecord.updatedBy && <span>Oleh: {existingRecord.updatedBy}</span>}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50/70 border border-dashed border-slate-300 text-center text-xs text-slate-500">
                    Kosong — Belum ada reason / alasan yang dicatat untuk bulan {cell.bulan}.
                  </div>
                )}

                {confirmingDelete ? (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-2 text-xs text-rose-900">
                    <span>Hapus catatan reason lokal ini?</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmingDelete(false)}
                        disabled={isSaving}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-700 font-semibold cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleDelete}
                        disabled={isSaving}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-end gap-2">
                    {savedReason && (
                      <button
                        type="button"
                        onClick={() => setConfirmingDelete(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleOpenEditor}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white transition-colors cursor-pointer"
                    >
                      {savedReason ? (
                        <>
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit Reason</span>
                        </>
                      ) : (
                        <>
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                          <span>Tambah Reason</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <textarea
                  rows={5}
                  value={draftReason}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  placeholder={`Tuliskan alasan detil tercapai atau tidak tercapainya ${cell.indicatorName} (${cell.sektor} - ${cell.bulan})...`}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500"
                  disabled={isSaving}
                />

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (cellKey) unsavedDraftCache.delete(cellKey);
                      setDraftReason(savedReason);
                      setIsEditing(false);
                      setErrorMsg(null);
                    }}
                    disabled={isSaving}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {isSaving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>{isSaving ? 'Menyimpan...' : 'Simpan Lokal'}</span>
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800">
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Local Storage Reference & CSV Backup */}
        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500 shrink-0">
          <span className="truncate">Tersimpan langsung di Penyimpanan Lokal Browser</span>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-950 underline cursor-pointer shrink-0 ml-2"
          >
            <Download className="w-3 h-3" />
            <span>Export CSV Lokal</span>
          </button>
        </div>
      </div>
    </div>
  );
}
