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
      className="relative rounded-xl overflow-hidden border border-[#e5dcd2] hover:border-[#ea580c] aspect-square bg-[#faf8f5] cursor-pointer group"
      title={`${item.filename} (${Math.round(score * 100)}% similar)`}
    >
      {url && <img src={url} alt={item.filename} className="w-full h-full object-contain p-0.5" />}
      <span className="absolute bottom-1 right-1 text-[10px] px-1.5 py-0.5 rounded-md bg-white/95 text-[#ea580c] font-semibold border border-orange-200/80">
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
      className="fixed inset-0 z-50 bg-[#1c1917]/75 backdrop-blur-md flex items-center justify-center p-2 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] bg-white border border-[#e5dcd2] rounded-[28px] overflow-hidden flex flex-col lg:flex-row shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Full Resolution Image on neutral studio surface */}
        <div className="relative flex-1 bg-[#141312] flex items-center justify-center min-h-[42vh] lg:min-h-[75vh] p-4">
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
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 border border-[#e5dcd2] text-[#1c1917] hover:bg-white shadow-md cursor-pointer"
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {currentIndex >= 0 && currentIndex < allScreenshots.length - 1 && (
            <button
              type="button"
              onClick={() => onSelect(allScreenshots[currentIndex + 1])}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/90 border border-[#e5dcd2] text-[#1c1917] hover:bg-white shadow-md cursor-pointer"
              aria-label="Next screenshot"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Right: Warm Editorial Inspector Drawer */}
        <aside className="w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-[#e5dcd2] bg-[#faf8f5] p-5 flex flex-col gap-5 overflow-y-auto max-h-[45vh] lg:max-h-[92vh]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-semibold text-[#1c1917] text-sm truncate" title={screenshot.filename}>
                {screenshot.filename}
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                {screenshot.width}×{screenshot.height} • {(screenshot.fileSize / 1024).toFixed(0)} KB •{' '}
                {new Date(screenshot.capturedAt).toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full text-zinc-500 hover:text-[#1c1917] hover:bg-[#ebe3d9] cursor-pointer transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(screenshot.id)}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border text-xs font-medium cursor-pointer transition ${
                screenshot.isFavorite === 1
                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                  : 'bg-white border-[#e5dcd2] text-zinc-700 hover:border-[#24211e]'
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
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#e5dcd2] text-zinc-600 hover:text-rose-600 hover:border-rose-200 text-xs font-medium cursor-pointer transition"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>

          {/* Auto-Collections & Dominant Color */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Smart Collections
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
                <span
                  className="w-3 h-3 rounded-full border border-zinc-300"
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
                <span className="text-xs text-zinc-400">Uncategorized</span>
              )}
            </div>
          </div>

          {/* Extracted OCR Text + 1-Click Copy, Offline Re-Scan & HD AI Scan */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Text Found in Image
              </span>
              <div className="flex items-center gap-2.5">
                {onHdScan && (
                  <button
                    type="button"
                    onClick={() => void handleHdScan()}
                    disabled={hdScanning || isReindexing}
                    title="Scan text in high detail"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[11px] font-semibold text-[#c2410c] disabled:opacity-50 cursor-pointer transition"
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
                    className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-[#ea580c] disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`w-3 h-3 ${isReindexing ? 'animate-spin text-[#ea580c]' : ''}`} />
                    {isReindexing ? 'Scanning…' : 'Re-Scan'}
                  </button>
                )}
                {screenshot.ocrText && (
                  <button
                    type="button"
                    onClick={handleCopyOcr}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#ea580c] hover:text-[#c2410c] cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied!' : 'Copy All'}
                  </button>
                )}
              </div>
            </div>
            {hdError && (
              <p className="text-[11px] text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-2.5 py-1.5">
                {hdError}
              </p>
            )}
            <div className="rounded-2xl bg-white border border-[#e5dcd2] p-3.5 font-mono text-[11.5px] text-zinc-700 max-h-64 overflow-y-auto whitespace-pre-wrap break-words leading-relaxed select-text">
              {screenshot.ocrText ||
                (screenshot.status === 'pending' || isReindexing || hdScanning
                  ? 'OCR indexing in progress…'
                  : 'No readable text detected in this screenshot.')}
            </div>
          </div>

          {/* Visually Similar Screenshots */}
          {similarItems.length > 0 && (
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-[#ea580c]" /> Visually Similar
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
