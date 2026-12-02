import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Info,
  Loader2,
  MessageSquarePlus,
  Pencil,
  Save,
  X,
} from 'lucide-react';
import { getAccessToken, getGoogleAuthErrorMessage, googleSignIn, initAuth } from '../lib/googleAuth';
import {
  KPI_REASON_SHEET_NAME,
  KPI_REASON_SPREADSHEET_ID,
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

export default function KpiReasonModal({
  isOpen,
  cell,
  existingRecord,
  onClose,
  onSaveReason,
}: KpiReasonModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftReason, setDraftReason] = useState('');
  const [needsAuth, setNeedsAuth] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [confirmingSave, setConfirmingSave] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const savedReason = existingRecord?.reason?.trim() || '';

  useEffect(() => {
    const unsubscribe = initAuth(
      () => setNeedsAuth(false),
      () => setNeedsAuth(true)
    );
    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isOpen || !cell) return;
    setIsEditing(false);
    setDraftReason(savedReason);
    setConfirmingSave(false);
    setErrorMsg(null);
    setSuccessMsg(null);
    getAccessToken().then((token) => {
      setNeedsAuth(!token);
    });
  }, [isOpen, cell]);

  if (!isOpen || !cell) return null;

  const handleOpenEditor = () => {
    setDraftReason(savedReason);
    setIsEditing(true);
    setConfirmingSave(false);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleGoogleSignIn = async () => {
    if (isLoggingIn) return;
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      const res = await googleSignIn();
      if (res?.accessToken) {
        setNeedsAuth(false);
      } else {
        setNeedsAuth(true);
        setErrorMsg(
          'Jendela login Google ditutup sebelum selesai. Klik "Sign in with Google" kembali dan pastikan pop-up diizinkan.'
        );
      }
    } catch (err: any) {
      setErrorMsg(getGoogleAuthErrorMessage(err));
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRequestSave = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      setErrorMsg('Silakan masuk dengan Google terlebih dahulu agar sistem dapat menyimpan ke Google Sheet REASON KPI.');
      return;
    }

    setConfirmingSave(true);
  };

  const handleConfirmSave = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    try {
      await onSaveReason(cell, draftReason);
      setConfirmingSave(false);
      setIsEditing(false);
      setSuccessMsg('Reason berhasil disimpan & disinkronkan ke sheet REASON KPI.');
    } catch (err: any) {
      const msg = err?.message || 'Gagal menyimpan reason ke Google Sheet.';
      if (msg === 'AUTH_REQUIRED' || msg === 'AUTH_EXPIRED') {
        setNeedsAuth(true);
        setConfirmingSave(false);
        setErrorMsg('Sesi akses Google berakhir. Silakan Sign in with Google kembali untuk menyimpan.');
      } else {
        setConfirmingSave(false);
        setErrorMsg(msg);
      }
    } finally {
      setIsSaving(false);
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
        className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Compact Header */}
        <div className="px-5 py-4 bg-slate-800 text-white flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] text-slate-300 font-medium">
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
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
        <div className="p-5 space-y-4">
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
              <span className="text-[10px] font-mono text-slate-400">
                Sheet: {KPI_REASON_SHEET_NAME}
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

                <div className="flex items-center justify-end gap-2">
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
              </div>
            ) : (
              <div className="space-y-3">
                <textarea
                  rows={4}
                  value={draftReason}
                  onChange={(e) => setDraftReason(e.target.value)}
                  placeholder={`Tuliskan alasan detil tercapai atau tidak tercapainya ${cell.indicatorName} (${cell.sektor} - ${cell.bulan})...`}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500/20 focus:border-slate-500"
                  disabled={isSaving}
                />

                {/* Google Sign-In Required Card */}
                {needsAuth && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="text-[11px] text-amber-900 leading-snug">
                      Untuk menyimpan ke Google Sheet <strong>{KPI_REASON_SHEET_NAME}</strong>, silakan masuk dengan Google.
                    </div>
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      disabled={isLoggingIn}
                      className="inline-flex items-center justify-center gap-2 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 shadow-2xs transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48" aria-hidden="true">
                        <path
                          fill="#EA4335"
                          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                        />
                        <path
                          fill="#4285F4"
                          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                        />
                        <path
                          fill="#34A853"
                          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                        />
                      </svg>
                      <span>{isLoggingIn ? 'Memproses...' : 'Sign in with Google'}</span>
                    </button>
                  </div>
                )}

                {/* Explicit Save Confirmation Step */}
                {confirmingSave ? (
                  <div className="p-3 rounded-xl bg-slate-100 border border-slate-300 space-y-2.5">
                    <p className="text-[11px] text-slate-800 leading-relaxed">
                      Konfirmasi simpan/perbarui data reason untuk{' '}
                      <strong>
                        {cell.sektor} — {cell.indicatorName} ({cell.bulan} {cell.tahun})
                      </strong>{' '}
                      ke sheet <strong>{KPI_REASON_SHEET_NAME}</strong>?
                    </p>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmingSave(false)}
                        disabled={isSaving}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmSave}
                        disabled={isSaving}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-50"
                      >
                        {isSaving ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Save className="w-3.5 h-3.5" />
                        )}
                        <span>{isSaving ? 'Menyimpan...' : 'Konfirmasi Simpan'}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setConfirmingSave(false);
                        setErrorMsg(null);
                      }}
                      disabled={isSaving}
                      className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleRequestSave}
                      disabled={isSaving}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save</span>
                    </button>
                  </div>
                )}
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

        {/* Footer Spreadsheet Reference */}
        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
          <span className="font-mono truncate">ID SS: {KPI_REASON_SPREADSHEET_ID}</span>
          <a
            href={`https://docs.google.com/spreadsheets/d/${KPI_REASON_SPREADSHEET_ID}/edit`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-slate-700 hover:text-slate-950 underline shrink-0 ml-2"
          >
            Buka Sheet
          </a>
        </div>
      </div>
    </div>
  );
}
