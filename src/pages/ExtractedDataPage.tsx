import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Plus,
  Search,
} from 'lucide-react';
import { CustomerFormData, CustomerRecord } from '../types/erp';
import { ErpCustomerForm } from '../components/ErpCustomerForm';

type StatusFilter = 'All' | 'Verified' | 'Needs Review';
type SortField =
  | 'companyName'
  | 'vatNo'
  | 'crNo'
  | 'status'
  | 'sourceType'
  | 'updatedAt';
type SortDirection = 'asc' | 'desc';

const PAGE_SIZE = 10;

interface ExtractedDataPageProps {
  customers: CustomerRecord[];
  selectedRecordId: string | null;
  isLoading: boolean;
  form: CustomerFormData;
  isEditing: boolean;
  isBusy: boolean;
  onNewExtraction: () => void;
  onSelectRecord: (record: CustomerRecord) => void;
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
  onSaveForm: () => void;
  onDeleteForm: () => void;
  onCloseDetail: () => void;
}

function getNeedsReview(record: CustomerRecord): boolean {
  return record.extractionStatus !== 'Verified';
}

function getStatusSortRank(record: CustomerRecord): number {
  if (record.extractionStatus === 'Verified') return 3;
  if (record.extractionStatus === 'Extracted' && !record.hasMissingFields) return 2;
  return 1;
}

function formatDateCreated(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const ExtractedDataPage: React.FC<ExtractedDataPageProps> = ({
  customers,
  selectedRecordId,
  isLoading,
  form,
  isEditing,
  isBusy,
  onNewExtraction,
  onSelectRecord,
  onToggleEdit,
  onChangeField,
  onSyncDigits,
  onSyncText,
  onOpenCountryPicker,
  onSaveForm,
  onDeleteForm,
  onCloseDetail,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sortField, setSortField] = useState<SortField>('updatedAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const counts = useMemo(() => {
    const verified = customers.filter((c) => c.extractionStatus === 'Verified').length;
    const needsReview = customers.filter((c) => getNeedsReview(c)).length;
    return { all: customers.length, verified, needsReview };
  }, [customers]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = customers.filter((record) => {
      if (statusFilter === 'Verified' && record.extractionStatus !== 'Verified') {
        return false;
      }
      if (statusFilter === 'Needs Review' && !getNeedsReview(record)) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        record.name,
        record.arabicName,
        record.vatNo,
        record.identificationNo,
        record.otherCustomerId,
        record.code,
        record.city,
        record.sourceDocument,
        record.docTypeLabel,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });

    const sorted = [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'companyName': {
          const nameA = (a.name || a.arabicName || a.code).toLowerCase();
          const nameB = (b.name || b.arabicName || b.code).toLowerCase();
          cmp = nameA.localeCompare(nameB);
          break;
        }
        case 'vatNo':
          cmp = (a.vatNo || '').localeCompare(b.vatNo || '');
          break;
        case 'crNo':
          cmp = (a.identificationNo || '').localeCompare(b.identificationNo || '');
          break;
        case 'status':
          cmp = getStatusSortRank(a) - getStatusSortRank(b);
          break;
        case 'sourceType':
          cmp = (a.docTypeLabel || '').localeCompare(b.docTypeLabel || '');
          break;
        case 'updatedAt':
        default: {
          const timeA = new Date(a.updatedAt).getTime() || 0;
          const timeB = new Date(b.updatedAt).getTime() || 0;
          cmp = timeA - timeB;
          break;
        }
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });

    return sorted;
  }, [customers, searchQuery, statusFilter, sortField, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredAndSorted.slice(start, start + PAGE_SIZE);
  }, [filteredAndSorted, currentPage]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'updatedAt' ? 'desc' : 'asc');
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#16A09E]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#16A09E]" />
    );
  };

  const rangeStart =
    filteredAndSorted.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filteredAndSorted.length);

  const renderAuthorityBadges = (record: CustomerRecord): React.ReactElement | null => {
    const badges: React.ReactElement[] = [];

    // Authority validation badge
    if (record.validationSource === 'moc') {
      badges.push(
        <span
          key="auth-badge"
          className="inline-flex items-center rounded-md border border-[#16A09E]/30 bg-[#F0FAFA] px-2 py-0.5 text-[10px] font-semibold text-[#0F7674] whitespace-nowrap"
        >
          MoC CR
        </span>
      );
    } else if (record.validationSource === 'spl') {
      badges.push(
        <span
          key="auth-badge"
          className="inline-flex items-center rounded-md border border-[#16A09E]/30 bg-[#F0FAFA] px-2 py-0.5 text-[10px] font-semibold text-[#0F7674] whitespace-nowrap"
        >
          SPL Addr
        </span>
      );
    } else if (record.validationSource === 'zatca') {
      badges.push(
        <span
          key="auth-badge"
          className="inline-flex items-center rounded-md border border-[#16A09E]/30 bg-[#F0FAFA] px-2 py-0.5 text-[10px] font-semibold text-[#0F7674] whitespace-nowrap"
        >
          ZATCA VAT
        </span>
      );
    }

    // Duplicate indicator badge
    if (record.isDuplicate === true) {
      badges.push(
        <span
          key="dup-badge"
          className="inline-flex items-center rounded-md border border-[#F97316]/35 bg-[#FFF7F2] px-2 py-0.5 text-[10px] font-semibold text-[#C84E0B] whitespace-nowrap"
        >
          Repeated
        </span>
      );
    }

    return badges.length > 0 ? (
      <div className="flex flex-wrap items-center gap-1.5 mt-1">
        {badges}
      </div>
    ) : null;
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#082A4D]">
            Extracted Data Repository
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Inspect, edit, verify, and manage bilingual Saudi company profiles extracted from documents and ZATCA lookups.
          </p>
        </div>

        <button
          type="button"
          onClick={onNewExtraction}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#EC681E] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#D85A14] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>New Extraction</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by Company, VAT, CR..."
            aria-label="Search extracted data"
            className="w-full rounded-lg border border-slate-300 bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#082A4D] placeholder:text-slate-400 focus:border-[#16A09E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16A09E]/20 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'All', count: counts.all },
              { key: 'Verified', count: counts.verified },
              { key: 'Needs Review', count: counts.needsReview },
            ] as const
          ).map(({ key, count }) => {
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStatusFilter(key);
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? key === 'Needs Review'
                      ? 'border-[#EC681E] bg-[#FFF7F2] text-[#C84E0B]'
                      : 'border-[#16A09E] bg-[#F0FAFA] text-[#0F7674]'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-[#F8FAFC]'
                }`}
              >
                <span>{key}</span>
                <span
                  className={`font-mono-tabular rounded px-1.5 py-0.5 text-[10px] font-bold ${
                    active
                      ? key === 'Needs Review'
                        ? 'bg-[#EC681E]/15 text-[#C84E0B]'
                        : 'bg-[#16A09E]/15 text-[#0F7674]'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Repository Table */}
      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
        {isLoading ? (
          <div className="px-6 py-12 text-center text-xs text-slate-500">
            Loading extracted records...
          </div>
        ) : customers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F0FAFA] text-[#16A09E]">
              <FolderKanban className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-sm font-bold text-[#082A4D]">
              No extracted records yet
            </h2>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Upload Saudi VAT, CR, or National Address documents, or run a ZATCA VAT lookup to populate this repository.
            </p>
            <button
              type="button"
              onClick={onNewExtraction}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#EC681E] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#D85A14] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>New Extraction</span>
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort('companyName')}
                        className="inline-flex items-center gap-1.5 font-bold text-[#082A4D] hover:text-[#16A09E] cursor-pointer whitespace-nowrap"
                      >
                        <span>Company Name</span>
                        {renderSortIcon('companyName')}
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort('vatNo')}
                        className="inline-flex items-center gap-1.5 font-bold text-[#082A4D] hover:text-[#16A09E] cursor-pointer whitespace-nowrap"
                      >
                        <span>VAT No</span>
                        {renderSortIcon('vatNo')}
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort('crNo')}
                        className="inline-flex items-center gap-1.5 font-bold text-[#082A4D] hover:text-[#16A09E] cursor-pointer whitespace-nowrap"
                      >
                        <span>CR No</span>
                        {renderSortIcon('crNo')}
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort('status')}
                        className="inline-flex items-center gap-1.5 font-bold text-[#082A4D] hover:text-[#16A09E] cursor-pointer whitespace-nowrap"
                      >
                        <span>Status</span>
                        {renderSortIcon('status')}
                      </button>
                    </th>
                    <th className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleSort('sourceType')}
                        className="inline-flex items-center gap-1.5 font-bold text-[#082A4D] hover:text-[#16A09E] cursor-pointer whitespace-nowrap"
                      >
                        <span>Source Type</span>
                        {renderSortIcon('sourceType')}
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('updatedAt')}
                        className="inline-flex items-center gap-1.5 font-bold text-[#082A4D] hover:text-[#16A09E] cursor-pointer whitespace-nowrap"
                      >
                        <span>Date Created</span>
                        {renderSortIcon('updatedAt')}
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {paginatedRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-xs text-slate-500">
                        No records match your current search or status filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedRows.map((record) => {
                      const isExpanded = record.id === selectedRecordId;
                      const isVerified = record.extractionStatus === 'Verified';
                      const isNeedsReview =
                        record.extractionStatus === 'Conflict' ||
                        Boolean(record.hasMissingFields);

                      return (
                        <React.Fragment key={record.id}>
                          <tr
                            onClick={() => {
                              if (isExpanded) {
                                onCloseDetail();
                              } else {
                                onSelectRecord(record);
                              }
                            }}
                            className={`transition-colors cursor-pointer ${
                              isExpanded
                                ? 'bg-[#F0FAFA]/70'
                                : 'hover:bg-[#F8FAFC]'
                            }`}
                          >
                            <td className="px-4 py-3">
                              <div className="font-semibold text-[#082A4D]">
                                {record.name || record.code}
                              </div>
                              {record.arabicName && (
                                <div
                                  dir="rtl"
                                  className="mt-0.5 text-[11px] text-slate-500 font-arabic text-right"
                                >
                                  {record.arabicName}
                                </div>
                              )}
                            </td>

                            <td className="px-4 py-3 font-mono-tabular text-slate-700 whitespace-nowrap">
                              {record.vatNo || '—'}
                            </td>

                            <td className="px-4 py-3 font-mono-tabular text-slate-700 whitespace-nowrap">
                              {record.identificationNo || '—'}
                            </td>

                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex flex-col gap-1.5">
                                {isVerified ? (
                                  <span className="inline-flex items-center gap-1 rounded-md border border-[#16A09E]/30 bg-[#F0FAFA] px-2 py-0.5 text-[11px] font-semibold text-[#0F7674]">
                                    <CheckCircle2 className="h-3 w-3 text-[#16A09E]" />
                                    <span>Verified</span>
                                  </span>
                                ) : isNeedsReview ? (
                                  <span className="inline-flex items-center gap-1 rounded-md border border-[#EC681E]/35 bg-[#FFF7F2] px-2 py-0.5 text-[11px] font-semibold text-[#C84E0B]">
                                    <AlertCircle className="h-3 w-3 text-[#EC681E]" />
                                    <span>Needs Review</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center rounded-md border border-[#082A4D]/20 bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-semibold text-[#082A4D]">
                                    <span>Extracted</span>
                                  </span>
                                )}
                                {renderAuthorityBadges(record)}
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              <div className="font-medium text-[#082A4D]">
                                {record.docTypeLabel || 'Multi-Doc'}
                              </div>
                              {record.sourceDocument && (
                                <div className="max-w-[180px] truncate text-[11px] text-slate-400">
                                  {record.sourceDocument}
                                </div>
                              )}
                            </td>

                            <td className="px-4 py-3 text-right font-mono-tabular text-slate-500 whitespace-nowrap">
                              {formatDateCreated(record.updatedAt)}
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-[#F8FAFC]">
                              <td colSpan={6} className="p-4">
                                <ErpCustomerForm
                                  form={form}
                                  sourceLabel={
                                    record.sourceDocument
                                      ? `${record.docTypeLabel || 'Source'}: ${record.sourceDocument}`
                                      : record.docTypeLabel
                                  }
                                  isEditing={isEditing}
                                  isBusy={isBusy}
                                  onToggleEdit={onToggleEdit}
                                  onChangeField={onChangeField}
                                  onSyncDigits={onSyncDigits}
                                  onSyncText={onSyncText}
                                  onOpenCountryPicker={onOpenCountryPicker}
                                  onSave={onSaveForm}
                                  onDelete={onDeleteForm}
                                  onClose={onCloseDetail}
                                />
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Clean Pagination Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs text-slate-600">
              <div className="font-mono-tabular">
                Showing <span className="font-semibold text-[#082A4D]">{rangeStart}</span>–
                <span className="font-semibold text-[#082A4D]">{rangeEnd}</span> of{' '}
                <span className="font-semibold text-[#082A4D]">
                  {filteredAndSorted.length}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#082A4D] hover:border-[#16A09E] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`font-mono-tabular h-7 min-w-7 rounded-md border px-2 text-xs font-semibold transition-colors cursor-pointer ${
                      page === currentPage
                        ? 'border-[#16A09E] bg-[#16A09E] text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-[#16A09E] hover:text-[#082A4D]'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#082A4D] hover:border-[#16A09E] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
