import React, { useRef } from 'react';
import { ZatcaLookupResponse } from '../types/erp';
import { DocumentUploadSection } from '../components/DocumentUploadSection';
import { VatLookupSection, VatNoticeState } from '../components/VatLookupSection';

interface DashboardUploadPageProps {
  queuedFiles: File[];
  onAddFiles: (files: File[]) => void;
  onRemoveQueuedFile: (index: number) => void;
  onExtract: () => void;
  isExtracting: boolean;
  onLookupVat: (normalizedVat: string, category: 'VAT Account Number' | 'VAT Certificate Number' | 'CR / National Number') => Promise<ZatcaLookupResponse>;
  isVatLoading: boolean;
  vatInlineNotice: VatNoticeState | null;
  onManualVatEntry: (vatNo: string) => void;
}

export const DashboardUploadPage: React.FC<DashboardUploadPageProps> = ({
  queuedFiles,
  onAddFiles,
  onRemoveQueuedFile,
  onExtract,
  isExtracting,
  onLookupVat,
  isVatLoading,
  vatInlineNotice,
  onManualVatEntry,
}) => {
  const uploadContainerRef = useRef<HTMLDivElement | null>(null);

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold tracking-tight text-[#082A4D]">
            Document &amp; VAT Intake
          </h1>
          <span className="inline-flex items-center rounded-full bg-[#F0FAFA] border border-[#16A09E]/30 px-3 py-1 text-[13px] font-semibold text-[#0F7674] whitespace-nowrap">
            KSA Statutory &amp; ZATCA Compliance Engine
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-500 w-full">
          Upload Saudi statutory documents or query ZATCA VAT to review and verify extracted company details.
        </p>
      </div>

      {/* Intake Grid: Card 1 (Upload) + Card 2 (VAT Lookup) ONLY */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
        <div ref={uploadContainerRef} className="lg:col-span-7 flex flex-col">
          <DocumentUploadSection
            queuedFiles={queuedFiles}
            onAddFiles={onAddFiles}
            onRemoveQueuedFile={onRemoveQueuedFile}
            onExtract={onExtract}
            isExtracting={isExtracting}
          />
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <VatLookupSection
            onLookup={onLookupVat}
            isLoading={isVatLoading}
            inlineNotice={vatInlineNotice}
            onManualEntry={onManualVatEntry}
          />
        </div>
      </div>
    </div>
  );
};
