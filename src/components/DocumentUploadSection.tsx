import React, { useRef, useState, useEffect } from 'react';
import { CloudUpload, FileCheck, Loader2, ScanText, X, ShieldCheck, Building2, MapPin } from 'lucide-react';
import { formatBytes } from '../utils/arabicDigits';

interface DocumentUploadSectionProps {
  queuedFiles: File[];
  onAddFiles: (files: File[]) => void;
  onRemoveQueuedFile: (index: number) => void;
  onExtract: () => void;
  isExtracting: boolean;
}

export const DocumentUploadSection: React.FC<DocumentUploadSectionProps> = ({
  queuedFiles,
  onAddFiles,
  onRemoveQueuedFile,
  onExtract,
  isExtracting,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Tooltip state management
  const [hoveredIcon, setHoveredIcon] = useState<string | null>(null);
  const [showTooltip, setShowTooltip] = useState<boolean>(false);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hideTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Document type icons configuration
  const documentIcons: Array<{
    id: string;
    Icon: React.ComponentType<{ className?: string }>;
    tooltip: string;
  }> = [
    { id: 'vat', Icon: ShieldCheck, tooltip: 'VAT Certificate' },
    { id: 'cr', Icon: Building2, tooltip: 'CR Certificate' },
    { id: 'national-address', Icon: MapPin, tooltip: 'National Address' },
  ];

  // Tooltip interaction handlers
  const handleIconMouseEnter = (iconId: string): void => {
    // Clear any pending hide timeout
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }

    setHoveredIcon(iconId);
    
    // Show tooltip after 500ms hover
    hoverTimeoutRef.current = setTimeout(() => {
      setShowTooltip(true);
      
      // Auto-hide after 2 seconds
      hideTimeoutRef.current = setTimeout(() => {
        setShowTooltip(false);
        setHoveredIcon(null);
      }, 2000);
    }, 500);
  };

  const handleIconMouseLeave = (): void => {
    // Clear hover timer if user leaves before 500ms
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    
    // Don't immediately hide - let the 2s display timer complete
    // Only reset if tooltip hasn't been shown yet
    if (!showTooltip) {
      setHoveredIcon(null);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = Array.from(e.dataTransfer.files).filter((f) =>
      /\.(pdf|png|jpe?g)$/i.test(f.name)
    );
    if (dropped.length > 0) {
      onAddFiles(dropped);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(Array.from(e.target.files));
      e.target.value = '';
    }
  };

  return (
    <section
      aria-label="Upload and Drop Documents"
      className="flex flex-col rounded-xl border border-[#16A09E]/55 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
    >
      <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#16A09E]/12 text-[#16A09E]">
            <CloudUpload className="h-4 w-4" />
          </div>
          <h2 className="text-sm font-bold tracking-tight text-[#082A4D]">
            Upload / Drop Documents
          </h2>
        </div>
        
        {/* Format text and icons wrapper */}
        <div className="flex flex-col items-end gap-2">
          <span className="text-xs font-medium text-slate-400">
            PDF · PNG · JPG · JPEG
          </span>
          
          {/* Document type icons with 16px vertical spacing from format text */}
          <div className="flex items-center gap-3 relative">
            {documentIcons.map((item) => (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => handleIconMouseEnter(item.id)}
                onMouseLeave={handleIconMouseLeave}
              >
                <item.Icon 
                  className="h-5 w-5 text-[#16A09E] cursor-help" 
                  aria-label={item.tooltip}
                />
                
                {/* Tooltip */}
                {hoveredIcon === item.id && showTooltip && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[#082A4D] text-white text-xs rounded whitespace-nowrap z-10">
                    {item.tooltip}
                    {/* Arrow pointing down */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#082A4D]" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={`group flex flex-1 flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-8 text-center transition-all duration-200 cursor-pointer ${
            isDragging
              ? 'border-[#16A09E] bg-[#F0FAFA]'
              : 'border-slate-300 bg-[#F8FAFC] hover:border-[#16A09E] hover:bg-[#F4FBFB]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={handleFileInput}
            className="hidden"
          />

          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#16A09E]/25 bg-gradient-to-br from-[#16A09E]/12 to-[#082A4D]/8 transition-transform duration-200 group-hover:scale-105">
            <CloudUpload className="h-6 w-6 text-[#16A09E]" />
          </div>

          <p className="text-sm font-semibold text-[#082A4D] text-balance">
            Drop Saudi Statutory Files (PDF, PNG, JPG, JPEG) here, or click to browse.
          </p>

          {queuedFiles.length > 0 && (
            <div
              className="mt-4 flex flex-wrap items-center justify-center gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {queuedFiles.map((file, idx) => (
                <span
                  key={`${file.name}-${idx}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs text-[#082A4D] shadow-2xs"
                >
                  <FileCheck className="h-3.5 w-3.5 shrink-0 text-[#16A09E]" />
                  <span className="max-w-[200px] truncate font-semibold">
                    {file.name}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-slate-400">
                    {formatBytes(file.size)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveQueuedFile(idx)}
                    aria-label={`Remove ${file.name}`}
                    className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onExtract}
          disabled={isExtracting || queuedFiles.length === 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#EC681E] px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#D85A14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#082A4D] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 cursor-pointer whitespace-nowrap"
        >
          {isExtracting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Extracting...</span>
            </>
          ) : (
            <>
              <ScanText className="h-4 w-4" />
              <span>Extract</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
};
