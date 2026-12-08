import React, { useEffect, useState } from 'react';
import {
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  CheckCircle2,
  CloudUpload,
  Download,
  FolderKanban,
  Info,
  X,
  XCircle,
} from 'lucide-react';
import {
  CustomerFormData,
  CustomerRecord,
  ExtractedDocTypeLabel,
  ZatcaLookupResponse,
} from './types/erp';
import {
  deleteCustomerRecord,
  extractDocuments,
  fetchCustomers,
  lookupVatZatca,
  saveCustomerRecord,
  updateCustomerRecord,
} from './api/client';
import {
  createEmptyCustomerForm,
  generateNextCustomerCode,
  toArabicDigits,
  toWesternDigits,
} from './utils/arabicDigits';
import { DashboardUploadPage } from './pages/DashboardUploadPage';
import {
  DraftExtractionState,
  ReviewExtractionPage,
} from './pages/ReviewExtractionPage';
import { ExtractedDataPage } from './pages/ExtractedDataPage';
import { VatNoticeState } from './components/VatLookupSection';
import {
  CountryPickerModal,
  DeleteConfirmModal,
} from './components/DrawersAndModals';

interface ToastBanner {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

const DALLEX_LOGO_SRC =
  '/assets/aistudio/Gemini_Generated_Image_cughbqcughbqcugh_6057a338.png';

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  // View 1: Upload / Drop Documents & VAT Lookup
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isVatLoading, setIsVatLoading] = useState(false);
  const [vatInlineNotice, setVatInlineNotice] = useState<VatNoticeState | null>(null);

  // View 2: Dedicated Review & Verify Screen (/review)
  const [draftExtraction, setDraftExtraction] =
    useState<DraftExtractionState | null>(null);
  const [isDraftEditing, setIsDraftEditing] = useState(false);

  // View 3: Extracted Data Repository (/data) -> Collapsed summary rows by default
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [isEditingRecord, setIsEditingRecord] = useState(false);
  const [form, setForm] = useState<CustomerFormData>(() =>
    createEmptyCustomerForm('C4344')
  );

  // Modals & Toast
  const [countryModalTarget, setCountryModalTarget] = useState<
    'draft' | 'record' | null
  >(null);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    code: string;
    name: string;
  } | null>(null);
  const [toast, setToast] = useState<ToastBanner | null>(null);

  const notify = (type: ToastBanner['type'], message: string) => {
    setToast({ id: Date.now(), type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Collapse View 3 detail whenever navigating away from /data so arriving on /data starts collapsed
  useEffect(() => {
    if (location.pathname !== '/data') {
      setSelectedRecordId(null);
      setIsEditingRecord(false);
    }
  }, [location.pathname]);

  // Fetch existing saved records on mount
  useEffect(() => {
    let active = true;
    setIsLoadingCustomers(true);
    fetchCustomers()
      .then((rows) => {
        if (!active) return;
        setCustomers(rows);
      })
      .catch((err) => {
        if (!active) return;
        notify(
          'error',
          err instanceof Error ? err.message : 'Unable to reach backend database.'
        );
      })
      .finally(() => {
        if (active) setIsLoadingCustomers(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const loadRecordIntoDetail = (record: CustomerRecord, startEditing = false) => {
    const {
      id: _id,
      updatedAt: _updatedAt,
      sourceDocument: _sd,
      docTypeLabel: _dtl,
      extractionStatus: _es,
      conflictCount: _cc,
      hasMissingFields: _hmf,
      pendingRecordsCount: _prc,
      pendingAmount: _pa,
      pendingNote: _pn,
      provenance: _prov,
      vatMetadata: _vm,
      ...rest
    } = record;
    setForm(structuredClone(rest));
    setSelectedRecordId(record.id);
    setIsEditingRecord(startEditing);
  };

  // View 1 -> View 2: Extract uploaded documents -> navigate to /review
  const handleExtract = async () => {
    if (queuedFiles.length === 0) return;
    setIsExtracting(true);
    try {
      const result = await extractDocuments(queuedFiles);
      const nextCode = generateNextCustomerCode(customers);
      const payload: CustomerFormData = {
        ...createEmptyCustomerForm(nextCode),
        ...result.mergedFields,
      };

      const firstDoc = result.documents[0];
      const sourceDocument =
        result.documents.length > 1
          ? `${firstDoc?.fileName || 'Document'} (+${result.documents.length - 1})`
          : firstDoc?.fileName || 'Uploaded_Document.pdf';

      const docTypeLabel: ExtractedDocTypeLabel =
        result.documents.length > 1
          ? 'Multi-Doc'
          : firstDoc?.documentType === 'vat_certificate'
            ? 'VAT Certificate'
            : firstDoc?.documentType === 'cr_certificate'
              ? 'CR Certificate'
              : 'National Address';

      const vatDocWithMeta = result.documents.find((d) =>
        Boolean((d as { vatMetadata?: unknown }).vatMetadata)
      ) as { vatMetadata?: DraftExtractionState['vatMetadata'] } | undefined;

      setDraftExtraction({
        form: payload,
        sourceDocument,
        docTypeLabel,
        conflictCount: result.conflicts.length,
        hasMissingFields: result.missingFields.length > 0,
        vatMetadata: vatDocWithMeta?.vatMetadata,
        isDuplicate: result.isDuplicate,
        duplicateOf: result.duplicateOf,
      });
      setIsDraftEditing(false);
      setQueuedFiles([]);
      setVatInlineNotice(null);
      navigate('/review');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Extraction failed.');
    } finally {
      setIsExtracting(false);
    }
  };

  // View 1 -> View 2: VAT Lookup -> navigate to /review (or stay on / with inline notice if blocked)
  const handleVatLookup = async (normalizedVat: string, category: 'VAT Account Number' | 'VAT Certificate Number' | 'CR / National Number'): Promise<ZatcaLookupResponse> => {
    setIsVatLoading(true);
    setVatInlineNotice(null);
    try {
      const res = await lookupVatZatca(normalizedVat, category);

      if (!res.success || !res.data) {
        const targetVat = res.vat_no || normalizedVat;
        let copied = false;
        if (targetVat && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          try {
            await navigator.clipboard.writeText(targetVat);
            copied = true;
          } catch {
            copied = false;
          }
        }
        setVatInlineNotice({
          type: 'warning',
          vatNo: targetVat,
          copiedToClipboard: copied,
          portalUrl: res.portal_url,
          fallbackOptions: res.fallback_options,
          message:
            res.message ||
            'ZATCA portal returned a CAPTCHA or access restriction. Please retry or upload the VAT certificate.',
        });
        return res;
      }

      if (res.status === 'partial') {
        setVatInlineNotice({
          type: 'info',
          message: res.message,
        });
      }

      const existing = customers.find((c) => c.vatNo === res.data?.vatNo);
      const targetCode = existing?.code || generateNextCustomerCode(customers);

      // Map Search Result fields correctly:
      // - Certificate Number (100...) → vatMetadata.certificateNumber
      // - VAT Account Number (3...3) → vatNo
      // - TIN (first 10 digits of VAT) → vatMetadata.tin
      // - Name → arabicName (if Arabic) or name (if English)
      const certNo = res.data.certificateNo || res.data.certificate_number || normalizedVat;
      const vatNo = res.data.vatNo || res.data.vat_number || '';
      const tin = res.data.tin || (vatNo ? vatNo.substring(0, 10) : '');
      const crNo = res.data.crNo || res.data.cr_number || '';

      const payload: CustomerFormData = {
        ...(existing ? { ...existing } : createEmptyCustomerForm(targetCode)),
        code: targetCode,
        vatNo: vatNo || existing?.vatNo || '',
        vatNoAr: vatNo ? toArabicDigits(vatNo) : (existing?.vatNoAr || ''),
        name: res.data.nameEn || res.data.company_name_en || existing?.name || '',
        arabicName: res.data.nameAr || res.data.company_name_ar || existing?.arabicName || '',
        identificationType: crNo ? 'Commercial registration number' : (existing?.identificationType || 'Commercial registration number'),
        identificationNo: crNo || existing?.identificationNo || '',
        identificationNoSecondary: crNo || existing?.identificationNoSecondary || '',
        identificationNoSecondaryAr: crNo ? toArabicDigits(crNo) : (existing?.identificationNoSecondaryAr || ''),
        city: res.data.city || existing?.city || '',
      };

      setDraftExtraction({
        form: payload,
        sourceDocument: `ZATCA_Cert_${certNo}`,
        docTypeLabel: 'ZATCA VAT Lookup',
        conflictCount: 0,
        hasMissingFields: res.status === 'partial',
        vatMetadata: {
          certificateNumber: certNo,
          vatNumber: vatNo || undefined,
          tin: tin || undefined,
        },
      });
      setIsDraftEditing(false);
      navigate('/review');
      return res;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'VAT lookup failed.';
      setVatInlineNotice({
        type: 'warning',
        vatNo: normalizedVat,
        message: msg,
      });
      return {
        success: false,
        status: 'blocked',
        message: msg,
      };
    } finally {
      setIsVatLoading(false);
    }
  };

  const handleManualVatEntry = (vatNo: string) => {
    const targetCode = generateNextCustomerCode(customers);
    const payload = createEmptyCustomerForm(targetCode);
    if (vatNo) {
      payload.vatNo = vatNo;
      payload.vatNoAr = toArabicDigits(vatNo);
    }
    setDraftExtraction({
      form: payload,
      sourceDocument: vatNo ? `Manual_VAT_${vatNo}` : 'Manual_Entry',
      docTypeLabel: 'ZATCA VAT Lookup',
      conflictCount: 0,
      hasMissingFields: true,
    });
    setIsDraftEditing(true);
    navigate('/review');
  };

  // View 2 (/review): Edit, Save (-> /data), or Delete (discard -> /)
  const handleChangeDraftField = <K extends keyof CustomerFormData>(
    key: K,
    value: CustomerFormData[K]
  ) => {
    setDraftExtraction((prev) =>
      prev ? { ...prev, form: { ...prev.form, [key]: value } } : prev
    );
  };

  const handleSyncDraftDigits = (
    sourceKey: keyof CustomerFormData,
    targetKey: keyof CustomerFormData
  ) => {
    setDraftExtraction((prev) => {
      if (!prev) return prev;
      const sourceVal = String(prev.form[sourceKey] ?? '');
      const western = toWesternDigits(sourceVal);
      const arabic = toArabicDigits(western);
      return {
        ...prev,
        form: {
          ...prev.form,
          [sourceKey]: western,
          [targetKey]: arabic,
        },
      };
    });
  };

  const handleSyncDraftText = (
    sourceKey: keyof CustomerFormData,
    targetKey: keyof CustomerFormData
  ) => {
    if (!draftExtraction) return;
    const sourceVal = String(draftExtraction.form[sourceKey] ?? '').trim();
    if (!sourceVal) return;
    handleChangeDraftField(targetKey, sourceVal as never);
  };

  const handleSaveDraft = async () => {
    if (!draftExtraction) return;
    const targetCode = draftExtraction.form.code.trim();
    if (!targetCode) {
      notify('error', 'Code is required before saving.');
      return;
    }
    setIsBusy(true);
    try {
      const saved = await saveCustomerRecord(draftExtraction.form, {
        sourceDocument: draftExtraction.sourceDocument,
        docTypeLabel: draftExtraction.docTypeLabel,
        extractionStatus: 'Verified',
        conflictCount: 0,
        hasMissingFields: false,
        vatMetadata: draftExtraction.vatMetadata,
      });

      setCustomers((prev) => {
        const filtered = prev.filter(
          (c) => c.id !== saved.id && c.code.toLowerCase() !== saved.code.toLowerCase()
        );
        return [saved, ...filtered];
      });
      setDraftExtraction(null);
      setIsDraftEditing(false);
      setSelectedRecordId(null);
      setIsEditingRecord(false);
      notify(
        'success',
        `Saved ${saved.name || saved.arabicName || saved.code} to Extracted Data.`
      );
      navigate('/data');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleDiscardDraft = () => {
    setDraftExtraction(null);
    setIsDraftEditing(false);
    notify('info', 'Discarded current extraction.');
    navigate('/');
  };

  // View 3 (/data): Inline record editing, Save, Delete
  const handleChangeField = <K extends keyof CustomerFormData>(
    key: K,
    value: CustomerFormData[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSyncDigits = (
    sourceKey: keyof CustomerFormData,
    targetKey: keyof CustomerFormData
  ) => {
    const sourceVal = String(form[sourceKey] ?? '');
    const western = toWesternDigits(sourceVal);
    const arabic = toArabicDigits(western);
    setForm((prev) => ({
      ...prev,
      [sourceKey]: western,
      [targetKey]: arabic,
    }));
  };

  const handleSyncText = (
    sourceKey: keyof CustomerFormData,
    targetKey: keyof CustomerFormData
  ) => {
    const sourceVal = String(form[sourceKey] ?? '').trim();
    if (!sourceVal) return;
    handleChangeField(targetKey, sourceVal as never);
  };

  const handleSaveSelected = async () => {
    const currentRecord = customers.find((c) => c.id === selectedRecordId);
    const targetCode = currentRecord?.code || form.code;
    if (!targetCode.trim()) {
      notify('error', 'Code is required.');
      return;
    }
    setIsBusy(true);
    try {
      const updated = await updateCustomerRecord(targetCode, form, {
        sourceDocument: currentRecord?.sourceDocument,
        docTypeLabel: currentRecord?.docTypeLabel || 'Multi-Doc',
        extractionStatus: 'Verified',
        conflictCount: 0,
        hasMissingFields: false,
      });

      const mergedRecord: CustomerRecord = {
        ...updated,
        id: currentRecord?.id || updated.id,
      };

      setCustomers((prev) =>
        prev.map((c) => (c.id === selectedRecordId ? mergedRecord : c))
      );
      setIsEditingRecord(false);
      notify('success', `Saved changes for ${mergedRecord.name || mergedRecord.code}.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const { id, code } = pendingDelete;
    setPendingDelete(null);
    setIsBusy(true);
    try {
      await deleteCustomerRecord(code);
      const remaining = customers.filter((c) => c.id !== id);
      setCustomers(remaining);
      if (selectedRecordId === id) {
        setSelectedRecordId(null);
        setIsEditingRecord(false);
      }
      notify('success', `Deleted record ${code}.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(customers, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dallex_autoerp_extracted_data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      {/* Tri-Color Brand Top Accent Hairline (Navy -> Teal -> Orange) */}
      <div
        className="h-1 w-full bg-gradient-to-r from-[#082A4D] via-[#16A09E] to-[#EC681E]"
        aria-hidden="true"
      />

      {/* Persistent Branded Header + Two Main Top Navigation Tabs */}
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-3.5 shrink-0">
              <img
                src={DALLEX_LOGO_SRC}
                alt="Dallex Technologies Logo"
                className="h-9 w-auto object-contain shrink-0"
              />
              <span className="h-6 w-px bg-slate-200" aria-hidden="true" />
              <span className="text-lg font-bold tracking-tight text-[#082A4D] whitespace-nowrap">
                Dallex <span className="text-[#16A09E]">AutoERP</span>
              </span>
            </div>

            <nav aria-label="Primary Navigation" className="flex items-center gap-1.5">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#F0FAFA] text-[#16A09E] ring-1 ring-inset ring-[#16A09E]/35'
                      : 'text-slate-600 hover:bg-[#F8FAFC] hover:text-[#082A4D]'
                  }`
                }
              >
                <CloudUpload className="h-4 w-4 shrink-0" />
                <span>Dashboard / Upload</span>
              </NavLink>

              <NavLink
                to="/data"
                onClick={() => {
                  setSelectedRecordId(null);
                  setIsEditingRecord(false);
                }}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#F0FAFA] text-[#16A09E] ring-1 ring-inset ring-[#16A09E]/35'
                      : 'text-slate-600 hover:bg-[#F8FAFC] hover:text-[#082A4D]'
                  }`
                }
              >
                <FolderKanban className="h-4 w-4 shrink-0" />
                <span>Extracted Data</span>
                {customers.length > 0 && (
                  <span className="font-mono-tabular rounded-md bg-[#EC681E]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#EC681E]">
                    {customers.length}
                  </span>
                )}
              </NavLink>
            </nav>
          </div>

          {customers.length > 0 && (
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#082A4D] shadow-2xs hover:border-[#EC681E] hover:bg-[#FFF7F2] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-[#EC681E]" />
              <span>Export JSON</span>
            </button>
          )}
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-md items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-xs shadow-lg">
          {toast.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A09E]" />
          ) : toast.type === 'error' ? (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          ) : (
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#082A4D]" />
          )}
          <span className="font-medium text-[#082A4D]">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-2 text-slate-400 hover:text-[#082A4D] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Three-View SPA Routes */}
      <main className="mx-auto max-w-[1280px] px-5 py-6">
        <Routes>
          <Route
            path="/"
            element={
              <DashboardUploadPage
                queuedFiles={queuedFiles}
                onAddFiles={(files) => setQueuedFiles((prev) => [...prev, ...files])}
                onRemoveQueuedFile={(idx) =>
                  setQueuedFiles((prev) => prev.filter((_, i) => i !== idx))
                }
                onExtract={handleExtract}
                isExtracting={isExtracting}
                onLookupVat={handleVatLookup}
                isVatLoading={isVatLoading}
                vatInlineNotice={vatInlineNotice}
                onManualVatEntry={handleManualVatEntry}
              />
            }
          />
          <Route
            path="/review"
            element={
              draftExtraction ? (
                <ReviewExtractionPage
                  draft={draftExtraction}
                  isEditing={isDraftEditing}
                  isBusy={isBusy}
                  onBackToUpload={() => navigate('/')}
                  onToggleEdit={() => setIsDraftEditing((prev) => !prev)}
                  onChangeField={handleChangeDraftField}
                  onSyncDigits={handleSyncDraftDigits}
                  onSyncText={handleSyncDraftText}
                  onOpenCountryPicker={() => setCountryModalTarget('draft')}
                  onSave={handleSaveDraft}
                  onDelete={handleDiscardDraft}
                />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/data"
            element={
              <ExtractedDataPage
                customers={customers}
                selectedRecordId={selectedRecordId}
                isLoading={isLoadingCustomers}
                form={form}
                isEditing={isEditingRecord}
                isBusy={isBusy}
                onNewExtraction={() => navigate('/')}
                onSelectRecord={(record) => loadRecordIntoDetail(record, false)}
                onToggleEdit={() => setIsEditingRecord((prev) => !prev)}
                onChangeField={handleChangeField}
                onSyncDigits={handleSyncDigits}
                onSyncText={handleSyncText}
                onOpenCountryPicker={() => setCountryModalTarget('record')}
                onSaveForm={handleSaveSelected}
                onDeleteForm={() => {
                  const cur = customers.find((c) => c.id === selectedRecordId);
                  if (cur) {
                    setPendingDelete({
                      id: cur.id,
                      code: cur.code,
                      name: cur.name || cur.arabicName || cur.code,
                    });
                  }
                }}
                onCloseDetail={() => {
                  setSelectedRecordId(null);
                  setIsEditingRecord(false);
                }}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <CountryPickerModal
        open={countryModalTarget !== null}
        onSelect={(code, name) => {
          if (countryModalTarget === 'draft') {
            handleChangeDraftField('countryCode', code);
            handleChangeDraftField('countryName', name);
          } else {
            handleChangeField('countryCode', code);
            handleChangeField('countryName', name);
          }
        }}
        onClose={() => setCountryModalTarget(null)}
      />

      <DeleteConfirmModal
        open={Boolean(pendingDelete)}
        code={pendingDelete?.code || ''}
        name={pendingDelete?.name || ''}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
