import { Check, Copy, Heart, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { memo, useState } from 'react';
import { useObjectUrl } from '../../hooks/useObjectUrl';
import { COLLECTION_META_MAP } from '../../lib/intelligence';
import type { ScreenshotRecord, SearchResult } from '../../types/screenshot';

interface ScreenshotCardProps {
  result: SearchResult;
  isSearchActive: boolean;
  onOpen: (screenshot: ScreenshotRecord) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
}

export const ScreenshotCard = memo(function ScreenshotCard({
  result,
  isSearchActive,
  onOpen,
  onToggleFavorite,
  onDelete,
}: ScreenshotCardProps) {
  const { screenshot, matchReason, visualScore, ocrSnippet } = result;
  const thumbUrl = useObjectUrl(screenshot.thumbBlob, screenshot.id);
  const [copied, setCopied] = useState(false);

  const handleCopyOcr = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!screenshot.ocrText) return;
    try {
      await navigator.clipboard.writeText(screenshot.ocrText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const primaryCollection = screenshot.collections[0]
    ? COLLECTION_META_MAP[screenshot.collections[0]]
    : null;

  return (
    <article
      onClick={() => onOpen(screenshot)}
      className="group relative rounded-[22px] overflow-hidden bg-white border border-[#e5dcd2] hover:border-[#ea580c]/60 shadow-[0_8px_24px_-16px_rgba(28,25,23,0.12)] hover:shadow-[0_18px_40px_-18px_rgba(234,88,12,0.18)] transition-all cursor-pointer flex flex-col"
    >
      {/* Full uncropped thumbnail preview */}
      <div className="relative bg-[#faf8f5] aspect-[4/3] overflow-hidden flex items-center justify-center p-2">
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={screenshot.filename}
            loading="lazy"
            className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-400 text-xs">
            Loading…
          </div>
        )}

        {/* Top-left status or match badge */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {screenshot.status === 'pending' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 text-[#c2410c] border border-orange-200 shadow-xs backdrop-blur">
              <Loader2 className="w-3 h-3 animate-spin" /> Indexing
            </span>
          )}

          {isSearchActive && screenshot.status === 'indexed' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 text-[#ea580c] border border-orange-200 shadow-xs backdrop-blur">
              <Sparkles className="w-3 h-3" />
              {matchReason === 'ocr'
                ? 'OCR Match'
                : matchReason === 'visual'
                  ? `Visual ${Math.round(visualScore * 100)}%`
                  : `Hybrid ${visualScore > 0 ? `${Math.round(visualScore * 100)}%` : ''}`}
            </span>
          )}
        </div>

        {/* Top-right hover actions */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            title="Toggle Favorite"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(screenshot.id);
            }}
            className={`p-1.5 rounded-full backdrop-blur border shadow-xs transition cursor-pointer ${
              screenshot.isFavorite === 1
                ? 'bg-rose-50 border-rose-200 text-rose-500'
                : 'bg-white/95 border-[#e5dcd2] text-zinc-500 hover:text-[#1c1917]'
            }`}
          >
            <Heart
              className="w-3.5 h-3.5"
              fill={screenshot.isFavorite === 1 ? 'currentColor' : 'none'}
            />
          </button>

          {screenshot.ocrText && (
            <button
              type="button"
              title="Copy OCR Text"
              onClick={handleCopyOcr}
              className="p-1.5 rounded-full bg-white/95 border border-[#e5dcd2] text-zinc-500 hover:text-[#ea580c] shadow-xs backdrop-blur transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          )}

          <button
            type="button"
            title="Delete Screenshot"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(screenshot.id);
            }}
            className="p-1.5 rounded-full bg-white/95 border border-[#e5dcd2] text-zinc-500 hover:text-rose-600 shadow-xs backdrop-blur transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Footer metadata */}
      <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between border-t border-[#f0e9e0]">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-[#1c1917] truncate" title={screenshot.filename}>
            {screenshot.filename}
          </p>
          {primaryCollection && (
            <span
              className={`shrink-0 text-[10px] px-2 py-0.5 rounded-full border font-semibold ${primaryCollection.accentClass}`}
            >
              {primaryCollection.label}
            </span>
          )}
        </div>

        {isSearchActive && ocrSnippet ? (
          <p className="text-[11.5px] text-zinc-500 line-clamp-2 leading-relaxed">
            &ldquo;{ocrSnippet}&rdquo;
          </p>
        ) : (
          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <span>
              {screenshot.width}×{screenshot.height}
            </span>
            <span>{new Date(screenshot.capturedAt).toLocaleDateString()}</span>
          </div>
        )}
      </div>
    </article>
  );
});
