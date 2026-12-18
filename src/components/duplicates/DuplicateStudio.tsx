import { CheckCircle2, CopyCheck, ShieldCheck, Trash2 } from 'lucide-react';
import { useObjectUrl } from '../../hooks/useObjectUrl';
import type { DuplicateCluster, ScreenshotRecord } from '../../types/screenshot';

interface DuplicateStudioProps {
  clusters: DuplicateCluster[];
  onCleanCluster: (deleteIds: string[]) => void;
  onOpenLightbox: (screenshot: ScreenshotRecord) => void;
}

function DuplicateMemberTile({
  item,
  isKeep,
  onOpen,
}: {
  item: ScreenshotRecord;
  isKeep: boolean;
  onOpen: () => void;
}) {
  const url = useObjectUrl(item.thumbBlob, item.id);
  return (
    <div
      onClick={onOpen}
      className={`rounded-2xl overflow-hidden border bg-white cursor-pointer transition ${
        isKeep ? 'border-emerald-500/70 ring-1 ring-emerald-500/20' : 'border-[#e5dcd2] hover:border-rose-400'
      }`}
    >
      <div className="relative aspect-[4/3] bg-[#faf8f5] flex items-center justify-center p-1.5">
        {url && <img src={url} alt={item.filename} className="w-full h-full object-contain" />}
        <span
          className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full border backdrop-blur ${
            isKeep
              ? 'bg-emerald-50/95 border-emerald-200 text-emerald-700'
              : 'bg-rose-50/95 border-rose-200 text-rose-600'
          }`}
        >
          {isKeep ? 'Keep Best' : 'Duplicate'}
        </span>
      </div>
      <div className="p-2.5 text-[11px] space-y-0.5 border-t border-[#f0e9e0]">
        <p className="text-[#1c1917] font-semibold truncate" title={item.filename}>
          {item.filename}
        </p>
        <p className="text-zinc-500">
          {item.width}×{item.height} • {(item.fileSize / 1024).toFixed(0)} KB
        </p>
      </div>
    </div>
  );
}

export function DuplicateStudio({
  clusters,
  onCleanCluster,
  onOpenLightbox,
}: DuplicateStudioProps) {
  if (clusters.length === 0) {
    return (
      <div className="rounded-[28px] border border-[#e5dcd2] bg-white p-12 text-center max-w-xl mx-auto my-8 space-y-3 shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h2 className="font-serif-editorial text-3xl text-[#1c1917]">Zero duplicates found</h2>
        <p className="text-xs text-zinc-500 leading-relaxed">
          Your screenshot library is clean. SnapRecall checks exact SHA-256 hashes, 64-bit dHash
          perceptual similarity, and CLIP semantic vectors (≥ 95%).
        </p>
      </div>
    );
  }

  const totalExtra = clusters.reduce((sum, c) => sum + (c.members.length - 1), 0);

  return (
    <div className="space-y-6 pb-24 sm:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5dcd2] pb-3">
        <div>
          <h2 className="font-serif-editorial text-3xl text-[#1c1917] flex items-center gap-2">
            <CopyCheck className="w-6 h-6 text-[#ea580c]" />
            Duplicate <span className="italic text-[#c2410c]">Cleanup Studio</span>
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Found {clusters.length} duplicate {clusters.length === 1 ? 'group' : 'groups'} ({totalExtra}{' '}
            redundant {totalExtra === 1 ? 'copy' : 'copies'}). Highest-resolution original is marked{' '}
            <span className="text-emerald-700 font-semibold">Keep Best</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            const allRemovable = clusters.flatMap((c) =>
              c.members.filter((m) => m.id !== c.recommendedKeepId).map((m) => m.id)
            );
            onCleanCluster(allRemovable);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition cursor-pointer"
        >
          <Trash2 className="w-4 h-4" /> Clean All ({totalExtra})
        </button>
      </div>

      <div className="space-y-4">
        {clusters.map((cluster) => {
          const removableIds = cluster.members
            .filter((m) => m.id !== cluster.recommendedKeepId)
            .map((m) => m.id);

          return (
            <section
              key={cluster.id}
              className="rounded-[24px] bg-white border border-[#e5dcd2] p-5 space-y-4 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-50 border border-orange-200 text-[#c2410c] font-semibold capitalize">
                    {cluster.matchType} Match • {Math.round(cluster.similarity * 100)}%
                  </span>
                  <span className="text-zinc-500">{cluster.members.length} screenshots</span>
                </div>

                <button
                  type="button"
                  onClick={() => onCleanCluster(removableIds)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#24211e] hover:bg-rose-600 text-xs font-medium text-white transition cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Keep Best &amp; Remove {removableIds.length}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {cluster.members.map((member) => (
                  <DuplicateMemberTile
                    key={member.id}
                    item={member}
                    isKeep={member.id === cluster.recommendedKeepId}
                    onOpen={() => onOpenLightbox(member)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
