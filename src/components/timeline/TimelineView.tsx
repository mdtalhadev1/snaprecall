import { FolderOpen, ImagePlus, Smartphone, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import type { ScreenshotRecord, SearchResult } from '../../types/screenshot';
import { ScreenshotCard } from './ScreenshotCard';

interface TimelineViewProps {
  results: SearchResult[];
  isSearchActive: boolean;
  totalCount: number;
  onOpenLightbox: (screenshot: ScreenshotRecord) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onPickPhotos: () => void;
  onPickFolder: () => void;
  onScanAndroidGallery?: () => void;
  isScanningGallery?: boolean;
  onLoadDemo: () => void;
  isLoadingDemo: boolean;
}

function getDateGroupLabel(
  timestamp: number,
  startOfToday: number,
  startOfYesterday: number,
  startOfWeek: number
): string {
  if (timestamp >= startOfToday) return 'Today';
  if (timestamp >= startOfYesterday) return 'Yesterday';
  if (timestamp >= startOfWeek) return 'This Week';
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function TimelineView({
  results,
  isSearchActive,
  totalCount,
  onOpenLightbox,
  onToggleFavorite,
  onDelete,
  onPickPhotos,
  onPickFolder,
  onScanAndroidGallery,
  isScanningGallery = false,
  onLoadDemo,
  isLoadingDemo,
}: TimelineViewProps) {
  const grouped = useMemo(() => {
    if (isSearchActive) {
      return [{ label: `Top Matches (${results.length})`, items: results }];
    }

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfYesterday = startOfToday - 24 * 3600 * 1000;
    const startOfWeek = startOfToday - 7 * 24 * 3600 * 1000;

    const map = new Map<string, SearchResult[]>();
    for (const item of results) {
      const label = getDateGroupLabel(
        item.screenshot.capturedAt,
        startOfToday,
        startOfYesterday,
        startOfWeek
      );
      const list = map.get(label);
      if (list) list.push(item);
      else map.set(label, [item]);
    }

    return Array.from(map.entries()).map(([label, items]) => ({ label, items }));
  }, [results, isSearchActive]);

  if (totalCount === 0) {
    return (
      <div className="rounded-[28px] border border-dashed border-[#d6ccc2] bg-white p-8 sm:p-14 text-center max-w-2xl mx-auto my-8 space-y-6 shadow-xs">
        <div className="w-24 h-24 rounded-3xl bg-[#faf8f5] border border-[#efe7dd] flex items-center justify-center mx-auto p-3 shadow-xs">
          <img
            src="/icons3d/devices-3d.png"
            alt="Add screenshots"
            className="w-full h-full object-contain select-none"
          />
        </div>

        <div className="space-y-2">
          <h2 className="font-serif-editorial text-3xl sm:text-4xl text-[#1c1917]">
            Add screenshots to <span className="italic text-[#c2410c]">start searching</span>
          </h2>
          <p className="text-sm text-zinc-500 max-w-md mx-auto leading-relaxed">
            100% on-device indexing. Your screenshots never leave your device — drag &amp; drop
            images anywhere or load our built-in demo pack to test immediately.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          {onScanAndroidGallery && (
            <button
              type="button"
              onClick={onScanAndroidGallery}
              disabled={isScanningGallery}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#ea580c] hover:bg-[#c2410c] text-white font-semibold text-sm transition cursor-pointer disabled:opacity-60 shadow-xs"
            >
              <Smartphone className="w-4 h-4" />
              {isScanningGallery ? 'Scanning Phone Screenshots…' : 'Allow & Scan Phone Screenshots'}
            </button>
          )}

          <button
            type="button"
            onClick={onLoadDemo}
            disabled={isLoadingDemo}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#24211e] hover:bg-[#ea580c] text-white font-medium text-sm transition cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4 text-orange-300" />
            {isLoadingDemo ? 'Generating Demo Pack…' : 'Try 1-Click Demo Pack (8 Screenshots)'}
          </button>

          <button
            type="button"
            onClick={onPickPhotos}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#f5f0ea] hover:bg-orange-50 border border-[#e5dcd2] text-[#1c1917] font-medium text-sm transition cursor-pointer"
          >
            <ImagePlus className="w-4 h-4 text-[#ea580c]" /> Select Screenshots
          </button>

          <button
            type="button"
            onClick={onPickFolder}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white hover:bg-[#faf8f5] border border-[#e5dcd2] text-zinc-700 font-medium text-sm transition cursor-pointer"
          >
            <FolderOpen className="w-4 h-4" /> Select Folder
          </button>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="rounded-[24px] border border-[#e5dcd2] bg-white p-10 text-center space-y-2 my-6">
        <p className="text-[#1c1917] font-semibold">No matching screenshots found</p>
        <p className="text-xs text-zinc-500">
          Try switching between Hybrid, Visual (CLIP), and Text (OCR) modes or wait for background
          indexing to finish.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-24 sm:pb-8">
      {grouped.map((group) => (
        <section key={group.label} className="space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#e5dcd2] pb-2">
            <h3 className="font-serif-editorial text-2xl text-[#1c1917]">{group.label}</h3>
            <span className="text-xs font-medium text-zinc-400">{group.items.length} items</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {group.items.map((item) => (
              <ScreenshotCard
                key={item.screenshot.id}
                result={item}
                isSearchActive={isSearchActive}
                onOpen={onOpenLightbox}
                onToggleFavorite={onToggleFavorite}
                onDelete={onDelete}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
