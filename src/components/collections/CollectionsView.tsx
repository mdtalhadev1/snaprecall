import { Layers } from 'lucide-react';
import { useMemo } from 'react';
import { useObjectUrl } from '../../hooks/useObjectUrl';
import { COLLECTION_LIST } from '../../lib/intelligence';
import type { CollectionSlug, ScreenshotRecord } from '../../types/screenshot';

interface CollectionsViewProps {
  screenshots: ScreenshotRecord[];
  onSelectCollection: (slug: CollectionSlug) => void;
}

function CoverThumb({ blob, coverId }: { blob?: Blob; coverId?: string }) {
  const url = useObjectUrl(blob, coverId);
  if (!url) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#faf8f5] text-zinc-300">
        <Layers className="w-8 h-8" />
      </div>
    );
  }
  return <img src={url} alt="" className="w-full h-full object-contain p-2" />;
}

export function CollectionsView({ screenshots, onSelectCollection }: CollectionsViewProps) {
  const cards = useMemo(() => {
    return COLLECTION_LIST.map((meta) => {
      const items = screenshots.filter((s) => s.collections.includes(meta.slug));
      return { meta, count: items.length, cover: items[0]?.thumbBlob, coverId: items[0]?.id };
    });
  }, [screenshots]);

  return (
    <div className="space-y-6 pb-24 sm:pb-8">
      <div className="border-b border-[#e5dcd2] pb-3">
        <h2 className="font-serif-editorial text-3xl text-[#1c1917]">
          Automatic <span className="italic text-[#c2410c]">Smart Collections</span>
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          Screenshots are automatically organized on-device using Zero-Shot CLIP + OCR keyword rules.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map(({ meta, count, cover, coverId }) => (
          <button
            key={meta.slug}
            type="button"
            onClick={() => onSelectCollection(meta.slug)}
            className="text-left rounded-[24px] overflow-hidden bg-white border border-[#e5dcd2] hover:border-[#ea580c]/60 hover:shadow-[0_18px_40px_-18px_rgba(234,88,12,0.18)] transition group cursor-pointer flex flex-col"
          >
            <div className="aspect-[16/9] bg-[#faf8f5] overflow-hidden relative flex items-center justify-center">
              <CoverThumb blob={cover} coverId={coverId} />
              <span
                className={`absolute top-3 right-3 text-xs px-2.5 py-0.5 rounded-full border font-semibold backdrop-blur bg-white/90 ${meta.accentClass}`}
              >
                {count} {count === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className="p-4 space-y-1 border-t border-[#f0e9e0]">
              <h3 className="font-semibold text-[#1c1917] group-hover:text-[#ea580c] transition">
                {meta.label}
              </h3>
              <p className="text-xs text-zinc-500 line-clamp-2">{meta.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
