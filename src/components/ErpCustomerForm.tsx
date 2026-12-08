import React, { useState } from 'react';
import {
  ArrowRightLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  BalanceType,
  CustomerFormData,
  CustomerStatus,
  IdentificationType,
} from '../types/erp';
import { CUSTOMER_GROUPS } from '../data/mockFixtures';
import {
  isValidUnifiedNationalNo,
  normalizeVatNumber,
  toArabicDigits,
} from '../utils/arabicDigits';

interface ErpCustomerFormProps {
  form: CustomerFormData;
  sourceLabel?: string;
  reviewBadge?: string;
  isEditing: boolean;
  isBusy: boolean;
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
  onClose?: () => void;
}

export const ErpCustomerForm: React.FC<ErpCustomerFormProps> = ({
  form,
  sourceLabel,
  reviewBadge,
  isEditing,
  isBusy,
  onToggleEdit,
  onChangeField,
  onSyncDigits,
  onSyncText,
  onOpenCountryPicker,
  onSave,
  onDelete,
  onClose,
}) => {
  const [showDetailsNotes, setShowDetailsNotes] = useState(false);
  const [newDeliveryLine, setNewDeliveryLine] = useState('');

  const vatCheck = normalizeVatNumber(form.vatNo);
  const unifiedValid = form.otherCustomerId
    ? isValidUnifiedNationalNo(form.otherCustomerId)
    : false;

  const inputClass = (extra = '') =>
    `w-full rounded-md border px-2.5 py-1.5 text-xs transition-all focus:outline-none ${
      isEditing
        ? 'border-slate-300 bg-white text-[#082A4D] focus:border-[#16A09E] focus:ring-2 focus:ring-[#16A09E]/20'
        : 'border-slate-200 bg-[#F8FAFC] text-slate-700'
    } ${extra}`;

  const handleAddDeliveryLine = () => {
    if (!isEditing) return;
    const trimmed = newDeliveryLine.trim();
    if (!trimmed) return;
    onChangeField('extraDeliveryLines', [...form.extraDeliveryLines, trimmed]);
    setNewDeliveryLine('');
  };

  const handleRemoveDeliveryLine = (idx: number) => {
    if (!isEditing) return;
    onChangeField(
      'extraDeliveryLines',
      form.extraDeliveryLines.filter((_, i) => i !== idx)
    );
  };

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white shadow-sm overflow-hidden">
      {/* Selected Record Header with Edit, Save, Delete */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-[#082A4D] truncate">
              {form.name || form.arabicName || form.code}
            </span>
            {reviewBadge && (
              <span className="inline-flex items-center rounded-md border border-[#EC681E]/35 bg-[#FFF7F2] px-2 py-0.5 text-[11px] font-semibold text-[#C84E0B]">
                {reviewBadge}
              </span>
            )}
          </div>
          {sourceLabel && (
            <div className="mt-0.5 text-xs text-slate-500 truncate">
              {sourceLabel} <span aria-hidden="true">·</span> ERP Code{' '}
              <span className="font-mono-tabular font-semibold text-[#082A4D]">
                {form.code}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleEdit}
            disabled={isBusy}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              isEditing
                ? 'border-[#EC681E] bg-[#FFF7F2] text-[#C84E0B]'
                : 'border-slate-300 bg-white text-[#082A4D] hover:border-[#16A09E] hover:bg-[#F0FAFA]'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>{isEditing ? 'Editing' : 'Edit'}</span>
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#082A4D] px-3.5 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#0B3259] disabled:opacity-50 transition-all cursor-pointer"
          >
            <Check className="h-3.5 w-3.5 text-[#16A09E]" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={onDelete}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:border-rose-300 disabled:opacity-50 transition-all cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Collapse selected record"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#082A4D] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* 1. Top Customer Identity Header */}
      <div className="border-b border-[#E2E8F0] bg-[#F1F5F9]/60 px-4 py-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
          <div className="md:col-span-2 flex items-center gap-2">
            <label
              htmlFor="erp-field-code"
              className="w-11 shrink-0 text-xs font-bold text-[#082A4D]"
            >
              Code
            </label>
            <input
              id="erp-field-code"
              type="text"
              readOnly={!isEditing}
              value={form.code}
              onChange={(e) => onChangeField('code', e.target.value)}
              className={inputClass('font-mono-tabular font-bold')}
            />
          </div>

          <div className="md:col-span-5 flex items-center gap-2">
            <label
              htmlFor="erp-field-name"
              className="w-12 shrink-0 text-xs font-bold text-[#082A4D]"
            >
              Name
            </label>
            <input
              id="erp-field-name"
              type="text"
              readOnly={!isEditing}
              value={form.name}
              onChange={(e) => onChangeField('name', e.target.value)}
              placeholder="English Company Name"
              className={inputClass()}
            />
          </div>

          <div className="md:col-span-5 flex items-center gap-2">
            <label
              htmlFor="erp-field-arabicName"
              className="w-20 shrink-0 text-xs font-bold text-[#082A4D]"
            >
              Arabic Name
            </label>
            <input
              id="erp-field-arabicName"
              type="text"
              dir="rtl"
              readOnly={!isEditing}
              value={form.arabicName}
              onChange={(e) => onChangeField('arabicName', e.target.value)}
              placeholder="اسم الشركة بالعربية"
              className={inputClass('font-arabic text-right')}
            />
            <button
              type="button"
              onClick={() => setShowDetailsNotes((s) => !s)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#082A4D] hover:border-[#16A09E] transition-colors cursor-pointer whitespace-nowrap"
            >
              {showDetailsNotes ? (
                <ChevronDown className="h-3.5 w-3.5 text-[#16A09E]" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-[#16A09E]" />
              )}
              <span>Details</span>
            </button>
          </div>
        </div>

        {showDetailsNotes && (
          <div className="mt-3 border-t border-slate-200 pt-2.5">
            <textarea
              id="erp-field-detailsNotes"
              rows={2}
              readOnly={!isEditing}
              value={form.detailsNotes}
              onChange={(e) => onChangeField('detailsNotes', e.target.value)}
              placeholder="Customer remarks and internal notes..."
              className={inputClass()}
            />
          </div>
        )}
      </div>

      {/* 2. Main Two-Column ERP Grid */}
      <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* LEFT PANEL */}
        <div className="lg:col-span-5 p-4 space-y-2.5 bg-white">
          <div className="grid grid-cols-12 items-center gap-2">
            <label
              htmlFor="erp-field-contact"
              className="col-span-4 text-xs font-medium text-slate-600"
            >
              Contact
            </label>
            <div className="col-span-8">
              <input
                id="erp-field-contact"
                type="text"
                readOnly={!isEditing}
                value={form.contact}
                onChange={(e) => onChangeField('contact', e.target.value)}
                className={inputClass()}
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-2">
            <label
              htmlFor="erp-field-telephone"
              className="col-span-4 text-xs font-medium text-slate-600"
            >
              Telephone
            </label>
            <div className="col-span-8 flex items-center gap-1.5">
              <input
                id="erp-field-telephone"
                type="text"
                readOnly={!isEditing}
                value={form.telephone}
                onChange={(e) => onChangeField('telephone', e.target.value)}
                className={inputClass('font-mono-tabular')}
              />
              <button
                type="button"
                disabled={!isEditing}
                title="Copy Telephone to Mobile"
                onClick={() => onSyncText('telephone', 'mobile')}
                className="shrink-0 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1.5 text-[10px] font-bold text-[#16A09E] hover:border-[#16A09E] hover:bg-[#F0FAFA] disabled:opacity-40 transition-colors cursor-pointer"
              >
                &gt;&gt;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-2">
            <label
              htmlFor="erp-field-fax"
              className="col-span-4 text-xs font-medium text-slate-600"
            >
              FAX
            </label>
            <div className="col-span-8 flex items-center gap-1.5">
              <input
                id="erp-field-fax"
                type="text"
                readOnly={!isEditing}
                value={form.fax}
                onChange={(e) => onChangeField('fax', e.target.value)}
                className={inputClass('font-mono-tabular')}
              />
              <button
                type="button"
                disabled={!isEditing}
                title="Copy Telephone to FAX"
                onClick={() => onSyncText('telephone', 'fax')}
                className="shrink-0 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1.5 text-[10px] font-bold text-[#16A09E] hover:border-[#16A09E] hover:bg-[#F0FAFA] disabled:opacity-40 transition-colors cursor-pointer"
              >
                &gt;&gt;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-2">
            <label
              htmlFor="erp-field-email"
              className="col-span-4 text-xs font-medium text-slate-600"
            >
              e-mail
            </label>
            <div className="col-span-8">
              <input
                id="erp-field-email"
                type="email"
                readOnly={!isEditing}
                value={form.email}
                onChange={(e) => onChangeField('email', e.target.value)}
                className={inputClass()}
              />
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-2">
            <label
              htmlFor="erp-field-mobile"
              className="col-span-4 text-xs font-medium text-slate-600"
            >
              Mobile
            </label>
            <div className="col-span-8 flex items-center gap-1.5">
              <input
                id="erp-field-mobile"
                type="text"
                readOnly={!isEditing}
                value={form.mobile}
                onChange={(e) => onChangeField('mobile', e.target.value)}
                className={inputClass('font-mono-tabular')}
              />
              <button
                type="button"
                disabled={!isEditing}
                title="Copy Mobile to Telephone"
                onClick={() => onSyncText('mobile', 'telephone')}
                className="shrink-0 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1.5 text-[10px] font-bold text-[#16A09E] hover:border-[#16A09E] hover:bg-[#F0FAFA] disabled:opacity-40 transition-colors cursor-pointer"
              >
                &gt;&gt;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 items-start gap-2">
            <label
              htmlFor="erp-field-vatNo"
              className="col-span-4 pt-1.5 text-xs font-bold text-[#082A4D]"
            >
              VAT NO
            </label>
            <div className="col-span-8 space-y-1">
              <div className="flex items-center gap-1.5">
                <input
                  id="erp-field-vatNo"
                  type="text"
                  maxLength={15}
                  readOnly={!isEditing}
                  value={form.vatNo}
                  onChange={(e) => onChangeField('vatNo', e.target.value)}
                  placeholder="3xxxxxxxxxxxxx3"
                  className={inputClass('font-mono-tabular')}
                />
                <button
                  type="button"
                  disabled={!isEditing}
                  title="Convert VAT digits to Arabic-Indic"
                  onClick={() => onSyncDigits('vatNo', 'vatNoAr')}
                  className="shrink-0 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1.5 text-[10px] font-bold text-[#16A09E] hover:border-[#16A09E] hover:bg-[#F0FAFA] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  &gt;&gt;
                </button>
                <input
                  id="erp-field-vatNoAr"
                  type="text"
                  dir="rtl"
                  readOnly={!isEditing}
                  value={form.vatNoAr}
                  onChange={(e) => onChangeField('vatNoAr', e.target.value)}
                  placeholder="٣٠٠٠٠٠٠٠٠٠٠٠٠٠٣"
                  className={inputClass('font-arabic text-right')}
                />
              </div>
              {form.vatNo && !vatCheck.isValid && (
                <div className="text-[11px] font-medium text-[#EC681E]">
                  {vatCheck.error}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-2">
            <label
              htmlFor="erp-field-plotIdentification"
              className="col-span-4 text-xs font-medium text-slate-600"
            >
              PlotIdentification
            </label>
            <div className="col-span-8 flex items-center gap-1.5">
              <input
                id="erp-field-plotIdentification"
                type="text"
                readOnly={!isEditing}
                value={form.plotIdentification}
                onChange={(e) => onChangeField('plotIdentification', e.target.value)}
                className={inputClass('font-mono-tabular')}
              />
              <button
                type="button"
                disabled={!isEditing}
                title="Sync PlotIdentification to Additional No"
                onClick={() => onSyncText('plotIdentification', 'additionalNo')}
                className="shrink-0 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1.5 text-[10px] font-bold text-[#16A09E] hover:border-[#16A09E] hover:bg-[#F0FAFA] disabled:opacity-40 transition-colors cursor-pointer"
              >
                &gt;&gt;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-2">
            <label
              htmlFor="erp-field-citySubdivName"
              className="col-span-4 text-xs font-medium text-slate-600"
            >
              CitySubdiv Name
            </label>
            <div className="col-span-8 flex items-center gap-1.5">
              <input
                id="erp-field-citySubdivName"
                type="text"
                readOnly={!isEditing}
                value={form.citySubdivName}
                onChange={(e) => onChangeField('citySubdivName', e.target.value)}
                className={inputClass()}
              />
              <button
                type="button"
                disabled={!isEditing}
                title="Sync CitySubdiv Name to District & Neighbourhood"
                onClick={() => {
                  onSyncText('citySubdivName', 'district');
                  onSyncText('citySubdivName', 'neighbourhood');
                }}
                className="shrink-0 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1.5 text-[10px] font-bold text-[#16A09E] hover:border-[#16A09E] hover:bg-[#F0FAFA] disabled:opacity-40 transition-colors cursor-pointer"
              >
                &gt;&gt;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-2">
            <label
              htmlFor="erp-field-countrySubentity"
              className="col-span-4 text-xs font-medium text-slate-600"
            >
              CountrySubentity
            </label>
            <div className="col-span-8 flex items-center gap-1.5">
              <input
                id="erp-field-countrySubentity"
                type="text"
                readOnly={!isEditing}
                value={form.countrySubentity}
                onChange={(e) => onChangeField('countrySubentity', e.target.value)}
                className={inputClass()}
              />
              <button
                type="button"
                disabled={!isEditing}
                title="Copy CountrySubentity to City"
                onClick={() => onSyncText('countrySubentity', 'city')}
                className="shrink-0 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1.5 text-[10px] font-bold text-[#16A09E] hover:border-[#16A09E] hover:bg-[#F0FAFA] disabled:opacity-40 transition-colors cursor-pointer"
              >
                &gt;&gt;
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 items-start gap-2 pt-0.5">
            <div className="col-span-5">
              <label
                htmlFor="erp-field-identificationType"
                className="mb-1 block text-[11px] font-medium text-slate-500"
              >
                IdentificationNo Type
              </label>
              <select
                id="erp-field-identificationType"
                disabled={!isEditing}
                value={form.identificationType}
                onChange={(e) =>
                  onChangeField('identificationType', e.target.value as IdentificationType)
                }
                className={inputClass()}
              >
                <option value="Commercial registration number">
                  Commercial registration number
                </option>
                <option value="Unified National Number">Unified National Number</option>
                <option value="Momra License">Momra License</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="col-span-7">
              <label
                htmlFor="erp-field-identificationNo"
                className="mb-1 block text-[11px] font-medium text-slate-500"
              >
                IdentificationNo
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="erp-field-identificationNo"
                  type="text"
                  readOnly={!isEditing}
                  value={form.identificationNo}
                  onChange={(e) => onChangeField('identificationNo', e.target.value)}
                  placeholder="CR e.g. 2050110106"
                  className={inputClass('font-mono-tabular')}
                />
                <button
                  type="button"
                  disabled={!isEditing}
                  title="Sync IdentificationNo to Secondary CR row"
                  onClick={() => {
                    onChangeField('identificationNoSecondary', form.identificationNo);
                    onChangeField(
                      'identificationNoSecondaryAr',
                      toArabicDigits(form.identificationNo)
                    );
                  }}
                  className="shrink-0 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1.5 text-[10px] font-bold text-[#16A09E] hover:border-[#16A09E] hover:bg-[#F0FAFA] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL — Bilingual National Address */}
        <div className="lg:col-span-7 p-4 bg-white">
          <div className="mb-2.5 grid grid-cols-12 items-center gap-2 border-b border-[#E2E8F0] pb-1.5 text-[11px] font-bold tracking-wide text-[#082A4D]">
            <div className="col-span-3">National Address</div>
            <div className="col-span-4">English</div>
            <div className="col-span-1 text-center text-[#16A09E]">&gt;&gt;</div>
            <div className="col-span-4 text-right font-arabic">Arabic</div>
          </div>

          <div className="space-y-2">
            <BilingualRow
              label="Building No"
              enKey="buildingNo"
              arKey="buildingNoAr"
              enValue={form.buildingNo}
              arValue={form.buildingNoAr}
              enPlaceholder="4 digits"
              arPlaceholder="٣٤٢١"
              isNumeric
              isEditing={isEditing}
              onChangeField={onChangeField}
              onSync={() => onSyncDigits('buildingNo', 'buildingNoAr')}
            />
            <BilingualRow
              label="Street Name"
              enKey="streetName"
              arKey="streetNameAr"
              enValue={form.streetName}
              arValue={form.streetNameAr}
              enPlaceholder="Street Name"
              arPlaceholder="اسم الشارع"
              isEditing={isEditing}
              onChangeField={onChangeField}
              onSync={() => onSyncText('streetName', 'streetNameAr')}
            />
            <BilingualRow
              label="District"
              enKey="district"
              arKey="districtAr"
              enValue={form.district}
              arValue={form.districtAr}
              enPlaceholder="District"
              arPlaceholder="الحي"
              isEditing={isEditing}
              onChangeField={onChangeField}
              onSync={() => onSyncText('district', 'districtAr')}
            />
            <BilingualRow
              label="City"
              enKey="city"
              arKey="cityAr"
              enValue={form.city}
              arValue={form.cityAr}
              enPlaceholder="City"
              arPlaceholder="المدينة"
              isEditing={isEditing}
              onChangeField={onChangeField}
              onSync={() => onSyncText('city', 'cityAr')}
            />

            <div className="grid grid-cols-12 items-center gap-2 py-0.5">
              <label
                htmlFor="erp-field-countryCode"
                className="col-span-3 text-xs font-medium text-slate-600"
              >
                Country
              </label>
              <div className="col-span-9 flex items-center gap-1.5">
                <input
                  id="erp-field-countryCode"
                  type="text"
                  maxLength={3}
                  readOnly={!isEditing}
                  value={form.countryCode}
                  onChange={(e) =>
                    onChangeField('countryCode', e.target.value.toUpperCase())
                  }
                  className={`${inputClass('text-center font-mono-tabular font-bold')} !w-14 shrink-0`}
                />
                <input
                  id="erp-field-countryName"
                  type="text"
                  readOnly={!isEditing}
                  value={form.countryName}
                  onChange={(e) => onChangeField('countryName', e.target.value)}
                  className={inputClass('flex-1')}
                />
                <button
                  type="button"
                  disabled={!isEditing}
                  onClick={onOpenCountryPicker}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#082A4D] hover:border-[#16A09E] hover:bg-[#F0FAFA] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Search className="h-3.5 w-3.5 text-[#16A09E]" />
                  <span>Search</span>
                </button>
              </div>
            </div>

            <BilingualRow
              label="Postal Code"
              enKey="postalCode"
              arKey="postalCodeAr"
              enValue={form.postalCode}
              arValue={form.postalCodeAr}
              enPlaceholder="5 digits"
              arPlaceholder="٣٢٢٢١"
              isNumeric
              isEditing={isEditing}
              onChangeField={onChangeField}
              onSync={() => onSyncDigits('postalCode', 'postalCodeAr')}
            />
            <BilingualRow
              label="Additonal No"
              enKey="additionalNo"
              arKey="additionalNoAr"
              enValue={form.additionalNo}
              arValue={form.additionalNoAr}
              enPlaceholder="4 digits"
              arPlaceholder="٧٨١٤"
              isNumeric
              isEditing={isEditing}
              onChangeField={onChangeField}
              onSync={() => onSyncDigits('additionalNo', 'additionalNoAr')}
            />
            <BilingualRow
              label="Other Customer ID"
              subLabel={unifiedValid ? 'Unified No (Valid)' : 'Unified No (7xxxxxxxxx)'}
              enKey="otherCustomerId"
              arKey="otherCustomerIdAr"
              enValue={form.otherCustomerId}
              arValue={form.otherCustomerIdAr}
              enPlaceholder="7003522872"
              arPlaceholder="٧٠٠٣٥٢٢٨٧٢"
              isNumeric
              isEditing={isEditing}
              onChangeField={onChangeField}
              onSync={() => onSyncDigits('otherCustomerId', 'otherCustomerIdAr')}
            />
            <BilingualRow
              label="Neighbourhood"
              enKey="neighbourhood"
              arKey="neighbourhoodAr"
              enValue={form.neighbourhood}
              arValue={form.neighbourhoodAr}
              enPlaceholder="Neighbourhood"
              arPlaceholder="الحي"
              isEditing={isEditing}
              onChangeField={onChangeField}
              onSync={() => onSyncText('neighbourhood', 'neighbourhoodAr')}
            />
            <BilingualRow
              label="IdentificationNo"
              subLabel="CR Sync"
              enKey="identificationNoSecondary"
              arKey="identificationNoSecondaryAr"
              enValue={form.identificationNoSecondary}
              arValue={form.identificationNoSecondaryAr}
              enPlaceholder="CR Number"
              arPlaceholder="رقم السجل"
              isNumeric
              isEditing={isEditing}
              onChangeField={onChangeField}
              onSync={() =>
                onSyncDigits(
                  'identificationNoSecondary',
                  'identificationNoSecondaryAr'
                )
              }
            />
          </div>
        </div>
      </div>

      {/* 3. Bottom Financial, Credit & Delivery Strip */}
      <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3.5 space-y-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 items-end">
          <div>
            <label
              htmlFor="erp-field-creditLimit"
              className="mb-1 block text-[11px] font-semibold text-slate-600"
            >
              Credit Limit
            </label>
            <input
              id="erp-field-creditLimit"
              type="number"
              min={0}
              readOnly={!isEditing}
              value={form.creditLimit}
              onChange={(e) =>
                onChangeField('creditLimit', Number(e.target.value) || 0)
              }
              className={inputClass('text-right font-mono-tabular')}
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <label
              htmlFor="erp-field-openingBalance"
              className="mb-1 block text-[11px] font-semibold text-slate-600"
            >
              Opening Balance
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id="erp-field-openingBalance"
                type="number"
                readOnly={!isEditing}
                value={form.openingBalance}
                onChange={(e) =>
                  onChangeField('openingBalance', Number(e.target.value) || 0)
                }
                className={inputClass('text-right font-mono-tabular')}
              />
              <select
                aria-label="Opening Balance Type"
                disabled={!isEditing}
                value={form.openingBalanceType}
                onChange={(e) =>
                  onChangeField('openingBalanceType', e.target.value as BalanceType)
                }
                className={`${inputClass()} !w-24 shrink-0`}
              >
                <option value="Debit">Debit</option>
                <option value="Credit">Credit</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="erp-field-creditDays"
              className="mb-1 block text-[11px] font-semibold text-slate-600"
            >
              Credit Days
            </label>
            <input
              id="erp-field-creditDays"
              type="number"
              min={0}
              readOnly={!isEditing}
              value={form.creditDays}
              onChange={(e) =>
                onChangeField('creditDays', Number(e.target.value) || 0)
              }
              className={inputClass('text-right font-mono-tabular')}
            />
          </div>

          <div>
            <label
              htmlFor="erp-field-custGroup"
              className="mb-1 block text-[11px] font-semibold text-slate-600"
            >
              Cust Group
            </label>
            <input
              id="erp-field-custGroup"
              list="cust-group-options"
              readOnly={!isEditing}
              value={form.custGroup}
              onChange={(e) => onChangeField('custGroup', e.target.value)}
              className={inputClass()}
            />
            <datalist id="cust-group-options">
              {CUSTOMER_GROUPS.map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </div>

          <div>
            <label
              htmlFor="erp-field-custStatus"
              className="mb-1 block text-[11px] font-semibold text-slate-600"
            >
              Cust status
            </label>
            <select
              id="erp-field-custStatus"
              disabled={!isEditing}
              value={form.custStatus}
              onChange={(e) =>
                onChangeField('custStatus', e.target.value as CustomerStatus)
              }
              className={inputClass('font-semibold')}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-[#E2E8F0] pt-3 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#082A4D] cursor-pointer">
              <input
                type="checkbox"
                disabled={!isEditing}
                checked={form.fillPendingRecords}
                onChange={(e) =>
                  onChangeField('fillPendingRecords', e.target.checked)
                }
                className="h-3.5 w-3.5 rounded border-slate-300 text-[#16A09E] focus:ring-[#16A09E]"
              />
              <span>Fill Pending Records in Customer Receipt</span>
            </label>
          </div>

          <div className="lg:col-span-8 flex items-center gap-2">
            <label
              htmlFor="erp-field-deliveryToName"
              className="w-28 shrink-0 text-xs font-medium text-slate-600"
            >
              Delivery To Name
            </label>
            <input
              id="erp-field-deliveryToName"
              type="text"
              readOnly={!isEditing}
              value={form.deliveryToName}
              onChange={(e) => onChangeField('deliveryToName', e.target.value)}
              placeholder="Recipient / Warehouse Name"
              className={inputClass()}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <label
              htmlFor="erp-field-deliveryDetails"
              className="w-28 shrink-0 text-xs font-medium text-slate-600"
            >
              Details
            </label>
            <input
              id="erp-field-deliveryDetails"
              type="text"
              readOnly={!isEditing}
              value={form.deliveryDetails}
              onChange={(e) => onChangeField('deliveryDetails', e.target.value)}
              placeholder="Delivery instructions..."
              className={inputClass()}
            />
            {isEditing && (
              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="text"
                  value={newDeliveryLine}
                  onChange={(e) => setNewDeliveryLine(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddDeliveryLine();
                    }
                  }}
                  placeholder="Add note..."
                  className="hidden sm:block w-40 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-[#082A4D] focus:border-[#16A09E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddDeliveryLine}
                  title="Add delivery detail line"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-[#16A09E] hover:border-[#16A09E] hover:bg-[#F0FAFA] transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {form.extraDeliveryLines.length > 0 && (
            <div className="ml-0 sm:ml-30 flex flex-wrap gap-1.5">
              {form.extraDeliveryLines.map((line, i) => (
                <span
                  key={`${line}-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-700"
                >
                  <span>{line}</span>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => handleRemoveDeliveryLine(i)}
                      aria-label="Remove delivery line"
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface BilingualRowProps {
  label: string;
  subLabel?: string;
  enKey: keyof CustomerFormData;
  arKey: keyof CustomerFormData;
  enValue: string;
  arValue: string;
  enPlaceholder?: string;
  arPlaceholder?: string;
  isNumeric?: boolean;
  isEditing: boolean;
  onChangeField: <K extends keyof CustomerFormData>(
    key: K,
    value: CustomerFormData[K]
  ) => void;
  onSync: () => void;
}

const BilingualRow: React.FC<BilingualRowProps> = ({
  label,
  subLabel,
  enKey,
  arKey,
  enValue,
  arValue,
  enPlaceholder,
  arPlaceholder,
  isNumeric = false,
  isEditing,
  onChangeField,
  onSync,
}) => {
  const fieldStyle = `w-full rounded-md border px-2.5 py-1.5 text-xs focus:outline-none transition-all ${
    isEditing
      ? 'border-slate-300 bg-white text-[#082A4D] focus:border-[#16A09E] focus:ring-2 focus:ring-[#16A09E]/20'
      : 'border-slate-200 bg-[#F8FAFC] text-slate-700'
  }`;

  return (
    <div className="grid grid-cols-12 items-center gap-2">
      <div className="col-span-3">
        <label
          htmlFor={`erp-field-${String(enKey)}`}
          className="text-xs font-medium text-slate-600"
        >
          {label}
        </label>
        {subLabel && <div className="text-[10px] text-slate-400">{subLabel}</div>}
      </div>

      <div className="col-span-4">
        <input
          id={`erp-field-${String(enKey)}`}
          type="text"
          readOnly={!isEditing}
          value={enValue}
          onChange={(e) => onChangeField(enKey, e.target.value as never)}
          placeholder={enPlaceholder}
          className={`${fieldStyle} ${isNumeric ? 'font-mono-tabular' : ''}`}
        />
      </div>

      <div className="col-span-1 flex justify-center">
        <button
          type="button"
          disabled={!isEditing}
          onClick={onSync}
          title={
            isNumeric
              ? `Convert ${label} digits to Arabic-Indic`
              : `Sync ${label} to Arabic column`
          }
          className="rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1.5 text-[10px] font-bold text-[#16A09E] hover:border-[#16A09E] hover:bg-[#F0FAFA] disabled:opacity-40 transition-colors cursor-pointer"
        >
          &gt;&gt;
        </button>
      </div>

      <div className="col-span-4">
        <input
          id={`erp-field-${String(arKey)}`}
          type="text"
          dir="rtl"
          readOnly={!isEditing}
          value={arValue}
          onChange={(e) => onChangeField(arKey, e.target.value as never)}
          placeholder={arPlaceholder}
          className={`${fieldStyle} font-arabic text-right`}
        />
      </div>
    </div>
  );
};
