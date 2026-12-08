import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  ExternalLink,
  Loader2,
  PencilLine,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { ZatcaFallbackOption, ZatcaLookupResponse } from '../types/erp';
import { detectZatcaNumberType } from '../utils/arabicDigits';

export interface VatNoticeState {
  type: 'info' | 'warning';
  message: string;
  vatNo?: string;
  copiedToClipboard?: boolean;
  portalUrl?: string;
  fallbackOptions?: ZatcaFallbackOption[];
}

interface VatLookupSectionProps {
  onLookup: (normalizedNumber: string, category: 'VAT Account Number' | 'VAT Certificate Number' | 'CR / National Number') => Promise<ZatcaLookupResponse>;
  isLoading: boolean;
  inlineNotice: VatNoticeState | null;
  onManualEntry?: (numberInput: string) => void;
}

export const VatLookupSection: React.FC<VatLookupSectionProps> = ({
  onLookup,
  isLoading,
  inlineNotice,
  onManualEntry,
}) => {
  const [inputValue, setInputValue] = useState('');
  const detected = detectZatcaNumberType(inputValue);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detected.isValid || !detected.category) return;
    await onLookup(detected.normalized, detected.category);
  };

  return (
    <section
      aria-label="VAT / CR Lookup"
      className="flex flex-col rounded-xl border border-[#EC681E]/55 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EC681E]/12 text-[#EC681E]">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold tracking-tight text-[#082A4D]">
            VAT / CR Lookup
          </h2>
        </div>
        <span className="text-xs font-medium text-slate-400">
          ZATCA Registry
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="zatca-lookup-input"
              className="mb-1.5 block text-xs font-semibold text-[#082A4D]"
            >
              VAT / CR Number
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center rounded-md bg-[#16A09E]/12 p-1">
                <ShieldCheck className="h-4 w-4 text-[#16A09E]" />
              </div>
              <input
                id="zatca-lookup-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="15-digit VAT (3...3 or 100...) or 10-digit CR"
                aria-label="Enter VAT or CR Number"
                className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-2.5 pl-11 pr-4 font-mono-tabular text-sm text-[#082A4D] placeholder:text-slate-400 focus:border-[#16A09E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16A09E]/20 transition-all"
              />
            </div>

            {inputValue.trim() !== '' && detected.category && (
              <p className="mt-1.5 text-xs font-medium text-[#16A09E]">
                ✓ Detected: {detected.category}
              </p>
            )}

            {inputValue.trim() !== '' && !detected.isValid && (
              <p className="mt-1.5 text-xs font-medium text-[#EC681E]">
                {detected.error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!detected.isValid || isLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#16A09E] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#138B89] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#082A4D] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer whitespace-nowrap"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Looking up...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>ZATCA Lookup</span>
              </>
            )}
          </button>
        </form>

        {inlineNotice && (
          <div
            className={`space-y-3 rounded-lg border px-3.5 py-3 text-xs ${
              inlineNotice.type === 'warning'
                ? 'border-[#EC681E]/35 bg-[#FFF7F2] text-[#9A3D08]'
                : 'border-[#16A09E]/35 bg-[#F0FAFA] text-[#082A4D]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  inlineNotice.type === 'warning' ? 'text-[#EC681E]' : 'text-[#16A09E]'
                }`}
              />
              <span className="leading-relaxed font-medium">{inlineNotice.message}</span>
            </div>

            {inlineNotice.copiedToClipboard && inlineNotice.vatNo && (
              <div className="flex items-center gap-1.5 rounded-md border border-[#16A09E]/30 bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#082A4D]">
                <Check className="h-3.5 w-3.5 shrink-0 text-[#16A09E]" />
                <span>
                  Number <span className="font-mono-tabular font-bold">{inlineNotice.vatNo}</span> copied to clipboard for ZATCA Portal paste.
                </span>
              </div>
            )}

            {inlineNotice.fallbackOptions && inlineNotice.fallbackOptions.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-0.5">
                {inlineNotice.fallbackOptions.map((opt) => {
                  if (opt.id === 'zatca_portal') {
                    return (
                      <a
                        key={opt.id}
                        href={
                          opt.url ||
                          inlineNotice.portalUrl ||
                          'https://zatca.gov.sa/en/eServices/Pages/TaxpayerLookup.aspx'
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#082A4D]/25 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#082A4D] hover:border-[#082A4D] hover:bg-slate-50 transition-colors"
                      >
                        <ExternalLink className="h-3 w-3 text-[#16A09E]" />
                        <span>{opt.label}</span>
                      </a>
                    );
                  }
                  if (opt.id === 'manual_entry' && onManualEntry) {
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onManualEntry(inlineNotice.vatNo || detected.normalized)
                        }
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#EC681E]/45 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#C84E0B] hover:bg-[#FFF7F2] transition-colors cursor-pointer"
                      >
                        <PencilLine className="h-3 w-3" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  }
                  return null;
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
