import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { SAUDI_COUNTRIES } from '../data/mockFixtures';

export const CountryPickerModal: React.FC<{
  open: boolean;
  onSelect: (code: string, name: string) => void;
  onClose: () => void;
}> = ({ open, onSelect, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#082A4D]/35 backdrop-blur-[1px] p-4">
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
          <span className="text-xs font-bold text-[#082A4D]">Select Country Code</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-[#082A4D] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="divide-y divide-[#E2E8F0]">
          {SAUDI_COUNTRIES.map((country) => (
            <button
              key={country.code}
              type="button"
              onClick={() => {
                onSelect(country.code, country.name);
                onClose();
              }}
              className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs hover:bg-[#F0FAFA] transition-colors cursor-pointer"
            >
              <div>
                <span className="font-mono-tabular font-bold text-[#16A09E]">
                  {country.code}
                </span>{' '}
                — <span className="font-semibold text-[#082A4D]">{country.fullName}</span>
              </div>
              <span className="text-slate-500">{country.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const DeleteConfirmModal: React.FC<{
  open: boolean;
  code: string;
  name: string;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({ open, code, name, onConfirm, onCancel }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#082A4D]/35 backdrop-blur-[1px] p-4">
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xl space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#082A4D]">
              Delete Record {code}?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              This will permanently remove{' '}
              <span className="font-semibold text-[#082A4D]">{name || code}</span>{' '}
              from Extracted Data.
            </p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};
