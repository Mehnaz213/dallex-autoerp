import React from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  CustomerFormData,
  ExtractedDocTypeLabel,
  VatCertificateMetadata,
} from '../types/erp';
import { ErpCustomerForm } from '../components/ErpCustomerForm';

export interface DraftExtractionState {
  form: CustomerFormData;
  sourceDocument: string;
  docTypeLabel: ExtractedDocTypeLabel;
  conflictCount: number;
  hasMissingFields: boolean;
  vatMetadata?: VatCertificateMetadata;
  isDuplicate?: boolean;
  duplicateOf?: { code: string; name: string };
}

interface ReviewExtractionPageProps {
  draft: DraftExtractionState;
  isEditing: boolean;
  isBusy: boolean;
  onBackToUpload: () => void;
  onToggleEdit: () => void;
  onChangeField: <K extends keyof CustomerFormData>(
    key: K,
    value: CustomerFormData[K]
  ) => void;
  onSyncDigits: (
    sourceKey: keyof CustomerFormData,
    targetKey: keyof CustomerFormData
  ) => void;
  onSyncText: (
    sourceKey: keyof CustomerFormData,
    targetKey: keyof CustomerFormData
  ) => void;
  onOpenCountryPicker: () => void;
  onSave: () => void;
  onDelete: () => void;
}

export const ReviewExtractionPage: React.FC<ReviewExtractionPageProps> = ({
  draft,
  isEditing,
  isBusy,
  onBackToUpload,
  onToggleEdit,
  onChangeField,
  onSyncDigits,
  onSyncText,
  onOpenCountryPicker,
  onSave,
  onDelete,
}) => {
  return (
    <div className="space-y-5">
      {/* Dedicated Review Header with Back to Upload */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBackToUpload}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16A09E] hover:text-[#0F7674] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Upload</span>
          </button>

          <h1 className="text-xl font-bold tracking-tight text-[#082A4D]">
            Review &amp; Verify Extraction
          </h1>
          <p className="text-xs text-slate-500">
            Cross-check and edit extracted English and Arabic fields before saving to Extracted Data.
          </p>
        </div>
      </div>

      {/* Duplicate Warning Banner */}
      {draft.isDuplicate && draft.duplicateOf && (
        <div className="rounded-lg border-2 border-[#F97316] bg-[#FFF7F2] px-4 py-3">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <svg className="h-5 w-5 text-[#F97316]" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-[#C84E0B] mb-1">
                ⚠ Repeated Record — Already in Repository
              </h3>
              <p className="text-xs text-[#9A3D08] leading-relaxed">
                This document matches existing record <span className="font-mono font-bold">{draft.duplicateOf.code}</span> ({draft.duplicateOf.name}). 
                Saving will update the existing record instead of creating a duplicate. You can also discard this upload.
              </p>
            </div>
            <button
              type="button"
              onClick={onDelete}
              className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-md border border-[#F97316]/45 bg-white px-3 py-1.5 text-xs font-semibold text-[#C84E0B] hover:bg-[#FFF7F2] transition-colors cursor-pointer"
            >
              <span>Discard</span>
            </button>
          </div>
        </div>
      )}

      {/* Full-Page Extracted ERP Customer Registration Form */}
      <ErpCustomerForm
        form={draft.form}
        sourceLabel={`${draft.docTypeLabel}: ${draft.sourceDocument}`}
        reviewBadge={
          draft.conflictCount > 0 || draft.hasMissingFields
            ? 'Review & Verify Before Saving'
            : 'Ready to Save'
        }
        isEditing={isEditing}
        isBusy={isBusy}
        onToggleEdit={onToggleEdit}
        onChangeField={onChangeField}
        onSyncDigits={onSyncDigits}
        onSyncText={onSyncText}
        onOpenCountryPicker={onOpenCountryPicker}
        onSave={onSave}
        onDelete={onDelete}
      />
    </div>
  );
};
