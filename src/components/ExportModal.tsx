import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  FileSpreadsheet,
  Image,
  X,
  XCircle,
} from 'lucide-react';
import { GeneratedWall } from '../types/lego';
import {
  buildLdrFilename,
  generateLdrContent,
} from '../exporters/ldrExporter';
import { useI18n } from '../i18n';

interface ExportModalProps {
  open: boolean;
  wall: GeneratedWall;
  onClose: () => void;
  onDownloadLdr: () => void;
  onDownloadCsv: () => void;
  onDownloadXml: () => void;
  onDownloadPng: () => void;
}

export function ExportModal({
  open,
  wall,
  onClose,
  onDownloadLdr,
  onDownloadCsv,
  onDownloadXml,
  onDownloadPng,
}: ExportModalProps) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const filename = useMemo(() => buildLdrFilename(wall), [wall]);
  const ldrContent = useMemo(() => generateLdrContent(wall), [wall]);
  const previewLines = useMemo(
    () => ldrContent.split(/\r?\n/).slice(0, 24).join('\n'),
    [ldrContent]
  );

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ldrContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const checkEntries = [
    { key: 'noNaN', ok: wall.validation.checks.noNaN, label: t.exportModal.checks.noNaN },
    { key: 'withinBounds', ok: wall.validation.checks.withinBounds, label: t.exportModal.checks.withinBounds },
    { key: 'noOverlap', ok: wall.validation.checks.noOverlap, label: t.exportModal.checks.noOverlap },
    { key: 'noVoidIntrusion', ok: wall.validation.checks.noVoidIntrusion, label: t.exportModal.checks.noVoidIntrusion },
    { key: 'lintelsIntact', ok: wall.validation.checks.lintelsIntact, label: t.exportModal.checks.lintelsIntact },
    { key: 'snotAnchored', ok: wall.validation.checks.snotAnchored, label: t.exportModal.checks.snotAnchored },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      data-testid="export-modal"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-base font-extrabold text-[#1E293B]">
              {t.exportModal.title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">{t.exportModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.exportModal.close}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="lego-scroll space-y-4 overflow-y-auto p-5">
          {/* Output Filename Banner */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-2.5">
            <span className="text-xs font-bold text-[#006CB7]">
              {t.exportModal.filenameLabel}
            </span>
            <code className="rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-extrabold text-[#1E293B] ring-1 ring-blue-200/80">
              {filename}
            </code>
          </div>

          {/* Automated Validation Checklist */}
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3.5">
            <h4 className="mb-2 text-xs font-extrabold text-[#1E293B]">
              {t.exportModal.validationTitle}
            </h4>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {checkEntries.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-700"
                >
                  {item.ok ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-red-600" />
                  )}
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* LDraw Math Spec */}
          <div className="rounded-xl border border-amber-200/70 bg-amber-50/50 px-3.5 py-2.5">
            <div className="text-xs font-extrabold text-amber-950">
              {t.exportModal.specSummaryTitle}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-amber-900/90">
              {t.exportModal.specSummaryBody}
            </p>
          </div>

          {/* .ldr Code Preview */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600">
                {t.exportModal.ldrPreviewTitle}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">{t.exportModal.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t.exportModal.copyLdr}</span>
                  </>
                )}
              </button>
            </div>
            <pre className="lego-scroll max-h-48 overflow-auto rounded-xl bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
              {previewLines}
            </pre>
          </div>
        </div>

        {/* Footer Export Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/80 px-5 py-3.5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onDownloadCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
              <span>{t.exportModal.downloadCsv}</span>
            </button>
            <button
              type="button"
              onClick={onDownloadXml}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              <FileCode2 className="h-3.5 w-3.5 text-[#006CB7]" />
              <span>{t.exportModal.downloadXml}</span>
            </button>
            <button
              type="button"
              onClick={onDownloadPng}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 cursor-pointer"
            >
              <Image className="h-3.5 w-3.5 text-amber-600" />
              <span>{t.exportModal.downloadPng}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onDownloadLdr}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#006CB7] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#005a99] cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>{t.exportModal.downloadLdr}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
