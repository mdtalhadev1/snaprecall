import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useObjectUrl } from '../../hooks/useObjectUrl';
import { COLLECTION_META_MAP } from '../../lib/intelligence';
import { findVisuallySimilar } from '../../lib/searchEngine';
import type { ScreenshotRecord } from '../../types/screenshot';

interface LightboxModalProps {
  screenshot: ScreenshotRecord;
  allScreenshots: ScreenshotRecord[];
  onClose: () => void;
  onSelect: (screenshot: ScreenshotRecord) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onReindex?: (screenshot: ScreenshotRecord) => void;
  isReindexing?: boolean;
  onHdScan?: (screenshot: ScreenshotRecord) => Promise<void>;
}

function SimilarThumb({
  item,
  score,
  onClick,
}: {
  item: ScreenshotRecord;
  score: number;
  onClick: () => void;
}) {
  const url = useObjectUrl(item.thumbBlob, item.id);
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative rounded-xl overflow-hidden border border-[#E2E8F0] hover:border-[#0066FF] aspect-square bg-[#F1F5F9] cursor-pointer group"
      title={`${item.filename} (${Math.round(score * 100)}% similar)`}
    >
      {url && <img src={url} alt={item.filename} className="w-full h-full object-contain p-0.5" />}
      <span className="absolute bottom-1 right-1 text-[10px] px-1.5 py-0.5 rounded-md bg-white/95 text-[#059669] font-semibold border border-[#A7F3D0] tabular-nums">
        {Math.round(score * 100)}%
      </span>
    </button>
  );
}

export function LightboxModal({
  screenshot,
  allScreenshots,
  onClose,
  onSelect,
  onToggleFavorite,
  onDelete,
  onReindex,
  isReindexing = false,
  onHdScan,
}: LightboxModalProps) {
  const displayUrl = useObjectUrl(screenshot.displayBlob, `display:${screenshot.id}`);
  const [copied, setCopied] = useState(false);
  const [hdScanning, setHdScanning] = useState(false);
  const [hdError, setHdError] = useState<string | null>(null);

  useEffect(() => {
    setHdError(null);
    setCopied(false);
  }, [screenshot.id]);

  const currentIndex = useMemo(
    () => allScreenshots.findIndex((s) => s.id === screenshot.id),
    [allScreenshots, screenshot.id]
  );

  const similarItems = useMemo(
    () => findVisuallySimilar(screenshot, allScreenshots, 4),
    [screenshot, allScreenshots]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        onSelect(allScreenshots[currentIndex - 1]);
      } else if (
        e.key === 'ArrowRight' &&
        currentIndex >= 0 &&
        currentIndex < allScreenshots.length - 1
      ) {
        onSelect(allScreenshots[currentIndex + 1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [allScreenshots, currentIndex, onClose, onSelect]);

  const handleCopyOcr = async () => {
    if (!screenshot.ocrText) return;
    try {
      await navigator.clipboard.writeText(screenshot.ocrText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleHdScan = async () => {
    if (!onHdScan || hdScanning) return;
    setHdError(null);
    setHdScanning(true);
    try {
      await onHdScan(screenshot);
    } catch (err) {
      setHdError(err instanceof Error ? err.message : 'HD Scan failed.');
    } finally {
      setHdScanning(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-md flex items-center justify-center p-2 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] bg-white border border-[#E2E8F0] rounded-[26px] overflow-hidden flex flex-col lg:flex-row shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex-1 bg-[#0F172A] flex items-center justify-center min-h-[42vh] lg:min-h-[75vh] p-4">
          {displayUrl && (
            <img
              src={displayUrl}
              alt={screenshot.filename}
              className="max-h-[78vh] max-w-full object-contain rounded-lg"
            />
          )}

          {currentIndex > 0 && (
            <button
              type="button"
              onClick={() => onSelect(allScreenshots[currentIndex - 1])}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/95 border border-[#E2E8F0] text-[#0F172A] hover:bg-white cursor-pointer shadow-md"
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {currentIndex >= 0 && currentIndex < allScreenshots.length - 1 && (
            <button
              type="button"
              onClick={() => onSelect(allScreenshots[currentIndex + 1])}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/95 border border-[#E2E8F0] text-[#0F172A] hover:bg-white cursor-pointer shadow-md"
              aria-label="Next screenshot"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        <aside className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-[#E2E8F0] bg-[#F7F9FC] p-5 flex flex-col gap-5 overflow-y-auto max-h-[45vh] lg:max-h-[92vh]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-semibold text-[#0F172A] text-sm truncate" title={screenshot.filename}>
                {screenshot.filename}
              </h3>
              <p className="text-xs text-[#475569] mt-0.5 tabular-nums">
                {screenshot.width}×{screenshot.height} • {(screenshot.fileSize / 1024).toFixed(0)} KB •{' '}
                {new Date(screenshot.capturedAt).toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-[#475569] hover:text-[#0F172A] hover:bg-[#E2E8F0] cursor-pointer transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(screenshot.id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border text-xs font-medium cursor-pointer transition ${
                screenshot.isFavorite === 1
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]'
                  : 'bg-white border-[#E2E8F0] text-[#0F172A] hover:border-[#0066FF]/60'
              }`}
            >
              <Heart
                className="w-3.5 h-3.5"
                fill={screenshot.isFavorite === 1 ? 'currentColor' : 'none'}
              />
              {screenshot.isFavorite === 1 ? 'Favorited' : 'Favorite'}
            </button>

            <button
              type="button"
              onClick={() => {
                onDelete(screenshot.id);
                onClose();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#DC2626] hover:border-[#FECACA] text-xs font-medium cursor-pointer transition"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                Smart Collections
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#475569] font-mono">
                <span
                  className="w-3 h-3 rounded-full border border-[#CBD5E1]"
                  style={{ backgroundColor: screenshot.dominantColor }}
                />
                {screenshot.dominantColor}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {screenshot.collections.length > 0 ? (
                screenshot.collections.map((slug) => {
                  const meta = COLLECTION_META_MAP[slug];
                  return (
                    <span
                      key={slug}
                      className={`text-xs px-2.5 py-1 rounded-full border font-semibold ${meta.accentClass}`}
                    >
                      {meta.label}
                    </span>
                  );
                })
              ) : (
                <span className="text-xs text-[#64748B]">Uncategorized</span>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                Text Found in Image
              </span>
              <div className="flex items-center gap-2.5">
                {onHdScan && (
                  <button
                    type="button"
                    onClick={() => void handleHdScan()}
                    disabled={hdScanning || isReindexing}
                    title="Scan text in high detail"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0066FF]/10 hover:bg-[#0066FF]/20 border border-[#0066FF]/30 text-[11px] font-semibold text-[#0052CC] disabled:opacity-50 cursor-pointer transition"
                  >
                    <Sparkles className={`w-3 h-3 ${hdScanning ? 'animate-spin' : ''}`} />
                    {hdScanning ? 'Scanning…' : 'HD Scan'}
                  </button>
                )}
                {onReindex && (
                  <button
                    type="button"
                    onClick={() => onReindex(screenshot)}
                    disabled={isReindexing || hdScanning}
                    title="Scan again offline"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] hover:text-[#0066FF] disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`w-3 h-3 ${isReindexing ? 'animate-spin text-[#0066FF]' : ''}`} />
                    {isReindexing ? 'Scanning…' : 'Re-Scan'}
                  </button>
                )}
                {screenshot.ocrText && (
                  <button
                    type="button"
                    onClick={handleCopyOcr}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066FF] hover:text-[#1A75FF] cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied!' : 'Copy All'}
                  </button>
                )}
              </div>
            </div>
            {hdError && (
              <p className="text-[11px] text-[#DC2626] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-2.5 py-1.5">
                {hdError}
              </p>
            )}
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5 font-mono text-[11.5px] text-[#0F172A] max-h-64 overflow-y-auto whitespace-pre-wrap break-words leading-relaxed select-text">
              {screenshot.ocrText ||
                (screenshot.status === 'pending' || isReindexing || hdScanning
                  ? 'OCR indexing in progress…'
                  : 'No readable text detected in this screenshot.')}
            </div>
          </div>

          {similarItems.length > 0 && (
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#0066FF]" /> Visually Similar
              </span>
              <div className="grid grid-cols-4 gap-2">
                {similarItems.map((sim) => (
                  <SimilarThumb
                    key={sim.screenshot.id}
                    item={sim.screenshot}
                    score={sim.visualScore}
                    onClick={() => onSelect(sim.screenshot)}
                  />
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
