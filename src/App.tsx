import { useLiveQuery } from 'dexie-react-hooks';
import {
  Clock,
  Cloud,
  CopyCheck,
  Cpu,
  Download,
  FolderOpen,
  Heart,
  ImagePlus,
  Layers,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  Search,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CollectionsView } from './components/collections/CollectionsView';
import { DuplicateStudio } from './components/duplicates/DuplicateStudio';
import { DriveSyncModal } from './components/layout/DriveSyncModal';
import { InstallAppModal } from './components/layout/InstallAppModal';
import { ScanModeSwitch } from './components/layout/ScanModeSwitch';
import { LightboxModal } from './components/lightbox/LightboxModal';
import { TimelineView } from './components/timeline/TimelineView';
import { db, deleteScreenshotsByIds, toggleFavorite } from './db/db';
import { useAIEngine } from './hooks/useAIEngine';
import { useGoogleDrive } from './hooks/useGoogleDrive';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useSearch } from './hooks/useSearch';
import { useVoiceSearch } from './hooks/useVoiceSearch';
import { generateDemoScreenshots } from './lib/demoGenerator';
import { isHdScanConfigured } from './lib/geminiOcr';
import {
  extractImagesFromDrop,
  isNativeAndroidApp,
  pickFolderFromDesktop,
  pickPhotosFromDevice,
  scanAndroidScreenshots,
} from './lib/galleryAdapter';
import { COLLECTION_META_MAP, findDuplicateClusters } from './lib/intelligence';
import type { CollectionSlug, ScreenshotRecord, SearchMode } from './types/screenshot';

type AppTab = 'landing' | 'timeline' | 'favorites' | 'collections' | 'duplicates';

const Landing3D = lazy(() => import('./components/landing/Landing3D'));

const EXAMPLE_QUERIES = [
  'Wo black dashboard design with green buttons',
  'JazzCash payment 2500',
  'JavaScript wala error',
  'Hackathon registration deadline',
];

export default function App() {
  const isNativeAndroid = isNativeAndroidApp();
  const [tab, setTab] = useState<AppTab>(() => (isNativeAndroid ? 'timeline' : 'landing'));
  const [query, setQuery] = useState('');
  const [searchMode, setSearchMode] = useState<SearchMode>('hybrid');
  const [activeCollection, setActiveCollection] = useState<CollectionSlug | 'all' | 'favorites'>(
    'all'
  );
  const [selectedScreenshotId, setSelectedScreenshotId] = useState<string | null>(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [driveModalOpen, setDriveModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [isScanningGallery, setIsScanningGallery] = useState(false);
  const [galleryScanNotice, setGalleryScanNotice] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const dragDepthRef = useRef(0);
  const noticeTimerRef = useRef<number | null>(null);

  const { platform, isInstalled, canNativeInstall, triggerNativeInstall } = usePwaInstall();
  const {
    modelProgress,
    indexing,
    hdOcrEnabled,
    setHdOcrEnabled,
    initModels,
    ingestFiles,
    reindexAll,
    reindexSingle,
    hdScanSingle,
    encodeText,
  } = useAIEngine();
  const drive = useGoogleDrive();

  const {
    isSupported: isVoiceSupported,
    isListening,
    error: voiceError,
    toggleListening,
  } = useVoiceSearch({
    onTranscript: (spoken) => {
      setQuery(spoken);
      if (tab === 'collections' || tab === 'duplicates') setTab('timeline');
    },
  });

  const isLanding = tab === 'landing';
  const allScreenshots = useLiveQuery(
    () => (isLanding ? [] : db.screenshots.orderBy('capturedAt').reverse().toArray()),
    [isLanding],
    []
  );

  const duplicateClusters = useMemo(
    () => (isLanding || indexing.active ? [] : findDuplicateClusters(allScreenshots)),
    [allScreenshots, isLanding, indexing.active]
  );

  const favoritesCount = useMemo(
    () => allScreenshots.filter((s) => s.isFavorite === 1).length,
    [allScreenshots]
  );

  const effectiveCollection = tab === 'favorites' ? 'favorites' : activeCollection;

  const { results, isSearching, totalCount, searchLatencyMs } = useSearch({
    screenshots: allScreenshots,
    query,
    mode: searchMode,
    collection: effectiveCollection,
    encodeText,
  });

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (tab !== 'landing' && modelProgress.stage === 'idle') {
      initModels();
    }
  }, [tab, modelProgress.stage, initModels]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        tab !== 'landing' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab]);

  const handlePickPhotos = useCallback(async () => {
    const files = await pickPhotosFromDevice();
    if (files.length > 0) await ingestFiles(files);
  }, [ingestFiles]);

  const handlePickFolder = useCallback(async () => {
    const files = await pickFolderFromDesktop();
    if (files.length > 0) await ingestFiles(files);
  }, [ingestFiles]);

  const handleScanAndroidGallery = useCallback(async () => {
    if (isScanningGallery) return;
    setIsScanningGallery(true);
    setGalleryScanNotice(null);
    try {
      let files = await scanAndroidScreenshots('screenshots', 40);
      if (files.length === 0) {
        files = await scanAndroidScreenshots('all', 30);
      }
      if (files.length > 0) {
        const { added } = await ingestFiles(files);
        setGalleryScanNotice(
          added > 0
            ? `Imported ${added} screenshots from your phone gallery.`
            : 'All recent phone screenshots are already in SnapRecall.'
        );
      } else {
        setGalleryScanNotice('No screenshots found in your phone gallery.');
      }
    } catch (err) {
      setGalleryScanNotice(
        err instanceof Error ? err.message : 'Please allow Photos permission to scan your gallery.'
      );
    } finally {
      setIsScanningGallery(false);
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      noticeTimerRef.current = window.setTimeout(() => {
        noticeTimerRef.current = null;
        setGalleryScanNotice(null);
      }, 5000);
    }
  }, [ingestFiles, isScanningGallery]);

  const handleLoadDemo = useCallback(async () => {
    setIsLoadingDemo(true);
    try {
      const demoFiles = await generateDemoScreenshots();
      await ingestFiles(demoFiles);
    } finally {
      setIsLoadingDemo(false);
    }
  }, [ingestFiles]);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      dragDepthRef.current = 0;
      setIsDragging(false);
      const files = extractImagesFromDrop(e.dataTransfer);
      if (files.length > 0) {
        if (tab === 'landing') setTab('timeline');
        await ingestFiles(files);
      }
    },
    [ingestFiles, tab]
  );

  const handleDeleteOne = useCallback(async (id: string) => {
    await deleteScreenshotsByIds([id]);
    setSelectedScreenshotId((prev) => (prev === id ? null : prev));
  }, []);

  const handleCleanDuplicates = useCallback(async (ids: string[]) => {
    await deleteScreenshotsByIds(ids);
  }, []);

  const handleToggleFavorite = useCallback((id: string) => {
    void toggleFavorite(id);
  }, []);

  const handleOpenLightbox = useCallback((s: ScreenshotRecord) => {
    setSelectedScreenshotId(s.id);
  }, []);

  const liveSelectedScreenshot = useMemo(() => {
    if (!selectedScreenshotId) return null;
    return allScreenshots.find((s) => s.id === selectedScreenshotId) ?? null;
  }, [allScreenshots, selectedScreenshotId]);

  const handleSelectScanMode = useCallback(
    (enableHd: boolean) => {
      if (enableHd && !isHdScanConfigured()) {
        setDriveModalOpen(true);
        return;
      }
      setHdOcrEnabled(enableHd);
    },
    [setHdOcrEnabled]
  );

  // ---------------------------------------------------------------------------
  // LANDING VIEW
  // ---------------------------------------------------------------------------
  if (tab === 'landing') {
    return (
      <>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#f4efe9] text-[#1c1917] flex items-center justify-center gap-2 text-sm">
              <Loader2 className="w-4 h-4 animate-spin text-[#ea580c]" />
              Loading SnapRecall…
            </div>
          }
        >
          <Landing3D
            onLaunch={() => {
              window.scrollTo({ top: 0 });
              setTab('timeline');
            }}
            onLaunchWithQuery={(q, mode) => {
              window.scrollTo({ top: 0 });
              setQuery(q);
              if (mode) setSearchMode(mode);
              setTab('timeline');
            }}
            showInstallButton={!isInstalled}
            onOpenInstall={() => setInstallModalOpen(true)}
            hdScanEnabled={hdOcrEnabled}
            onChangeScanMode={handleSelectScanMode}
          />
        </Suspense>

        <InstallAppModal
          open={installModalOpen}
          onClose={() => setInstallModalOpen(false)}
          platform={platform}
          canNativeInstall={canNativeInstall}
          onTriggerNativeInstall={triggerNativeInstall}
        />

        <DriveSyncModal
          open={driveModalOpen}
          onClose={() => setDriveModalOpen(false)}
          isConfigured={drive.isConfigured}
          isConnected={drive.isConnected}
          isSyncing={drive.isSyncing}
          lastSyncedAt={drive.lastSyncedAt}
          progress={drive.progress}
          error={drive.error}
          onConnectAndSync={() => void drive.connectAndSync()}
          onDisconnect={drive.disconnect}
          hdOcrEnabled={hdOcrEnabled}
          onToggleHdOcr={setHdOcrEnabled}
        />
      </>
    );
  }

  // ---------------------------------------------------------------------------
  // MAIN WORKSPACE — UNIFIED AVELA WARM PORCELAIN & CORAL-ORANGE EDITORIAL UI
  // ---------------------------------------------------------------------------
  const isSearchActive = query.trim().length > 0;

  return (
    <div
      className="min-h-screen bg-[#f4efe9] text-[#1c1917] flex flex-col relative overflow-x-hidden pb-20 sm:pb-0"
      onDragEnter={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
        dragDepthRef.current += 1;
        if (dragDepthRef.current === 1) setIsDragging(true);
      }}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return;
        e.preventDefault();
      }}
      onDragLeave={(e) => {
        if (!e.dataTransfer.types.includes('Files')) return;
        dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
        if (dragDepthRef.current === 0) setIsDragging(false);
      }}
      onDrop={handleDrop}
    >
      {/* Full-screen Drag & Drop overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-[#1c1917]/80 backdrop-blur-sm border-4 border-dashed border-[#ea580c] flex flex-col items-center justify-center gap-3 pointer-events-none">
          <UploadCloud className="w-12 h-12 text-orange-400" />
          <p className="font-serif-editorial text-3xl text-white">
            Drop screenshots to index locally
          </p>
          <p className="text-xs text-orange-200">100% on-device • Zero cloud upload</p>
        </div>
      )}

      {/* Top Sticky Warm Porcelain Header */}
      <header className="sticky top-0 z-30 border-b border-[#e5dcd2] bg-white/90 backdrop-blur-xl px-3 sm:px-6 py-3 space-y-2.5 shadow-[0_6px_24px_-18px_rgba(28,25,23,0.12)]">
        <div className="max-w-7xl mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 sm:gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setTab('landing')}
            className="flex items-center gap-2 shrink-0 cursor-pointer order-1"
          >
            <img src="/favicon.svg" alt="SnapRecall" className="w-6 h-6 rounded-md" />
            <span className="font-serif-editorial text-[22px] sm:text-[24px] leading-none text-[#1c1917]">
              Snap<span className="italic text-[#c2410c]">Recall</span>
            </span>
          </button>

          {/* Hybrid Search Bar — Full width on mobile (Row 2), inline on desktop */}
          <div className="w-full sm:flex-1 sm:max-w-2xl relative order-3 sm:order-2">
            <Search className="w-4 h-4 text-[#ea580c] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (tab === 'collections' || tab === 'duplicates') setTab('timeline');
              }}
              placeholder={
                isListening
                  ? 'Listening… speak what you remember'
                  : 'Search screenshots by words or visuals…'
              }
              className={`w-full rounded-full pl-10 pr-16 sm:pr-20 py-2 text-sm text-[#1c1917] placeholder:text-zinc-400 focus:outline-none transition border ${
                isListening
                  ? 'bg-orange-50/70 border-[#ea580c] ring-2 ring-orange-500/20'
                  : 'bg-[#faf8f5] border-[#e5dcd2] focus:border-[#ea580c] focus:bg-white'
              }`}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-1 text-zinc-400 hover:text-[#1c1917] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              {isVoiceSupported && (
                <button
                  type="button"
                  onClick={toggleListening}
                  title={isListening ? 'Stop listening' : 'Search by voice'}
                  className={`p-1.5 rounded-full transition cursor-pointer ${
                    isListening
                      ? 'bg-[#ea580c] text-white animate-pulse shadow-md shadow-orange-500/40'
                      : 'text-zinc-500 hover:text-[#ea580c] hover:bg-orange-50'
                  }`}
                  aria-label="Voice search"
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}
            </div>
            {voiceError && (
              <p className="absolute left-4 -bottom-5 text-[10.5px] text-rose-600 font-medium">
                {voiceError}
              </p>
            )}
          </div>

          {/* Right Add Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 order-2 sm:order-3">
            <button
              type="button"
              onClick={isNativeAndroid ? () => void handleScanAndroidGallery() : handlePickPhotos}
              disabled={isScanningGallery}
              title={
                isNativeAndroid
                  ? 'Scan your Android Screenshots folder automatically'
                  : 'Add screenshots from your device'
              }
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-[#24211e] hover:bg-[#ea580c] text-white text-xs font-medium transition cursor-pointer shadow-xs disabled:opacity-60"
            >
              {isScanningGallery ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ImagePlus className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {isNativeAndroid ? 'Scan Gallery' : 'Add Screenshots'}
              </span>
            </button>
            <button
              type="button"
              onClick={handlePickFolder}
              title="Select Local Folder"
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f5f0ea] hover:bg-orange-50 border border-[#e5dcd2] text-[#1c1917] text-xs font-medium transition cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#ea580c]" /> Folder
            </button>
            {totalCount > 0 && (
              <button
                type="button"
                onClick={() => void reindexAll()}
                disabled={indexing.active}
                title="Re-scan all screenshots with full top-to-bottom OCR + CLIP"
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-orange-50 border border-[#e5dcd2] text-zinc-700 hover:text-[#ea580c] text-xs font-medium transition cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${indexing.active ? 'animate-spin' : ''}`} />
                Re-Scan
              </button>
            )}
            <button
              type="button"
              onClick={() => setDriveModalOpen(true)}
              title="Optional Google Drive Sync & HD AI Scan"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-medium transition cursor-pointer ${
                drive.isConnected
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-white hover:bg-orange-50 border-[#e5dcd2] text-zinc-700 hover:text-[#ea580c]'
              }`}
            >
              {drive.isSyncing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#ea580c]" />
              ) : (
                <Cloud className={`w-3.5 h-3.5 ${drive.isConnected ? 'text-emerald-600' : 'text-[#ea580c]'}`} />
              )}
              <span className="hidden lg:inline">
                {drive.isConnected ? 'Drive Synced' : 'Drive Sync'}
              </span>
              {hdOcrEnabled && (
                <Sparkles className="w-3 h-3 text-[#ea580c]" aria-label="HD AI Scan enabled" />
              )}
            </button>
            {!isInstalled && !isNativeAndroid && (
              <button
                type="button"
                onClick={() => setInstallModalOpen(true)}
                title="Install SnapRecall on Android, iPhone, or Desktop"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white hover:bg-orange-50 border border-[#e5dcd2] text-zinc-700 hover:text-[#ea580c] text-xs font-medium transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#ea580c]" />
                <span className="hidden lg:inline">Install</span>
              </button>
            )}
          </div>
        </div>

        {/* Second Row: Pill Navigation + Search Mode + AI Status */}
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          {/* Desktop Navigation Pills */}
          <nav className="hidden sm:flex items-center gap-1 p-1 rounded-full bg-[#f5f0ea] border border-[#e5dcd2]">
            {(
              [
                { id: 'timeline', label: 'Timeline', icon: Clock, count: totalCount },
                {
                  id: 'favorites',
                  label: 'Favorites',
                  icon: Heart,
                  count: favoritesCount,
                },
                { id: 'collections', label: 'Collections', icon: Layers, count: 6 },
                {
                  id: 'duplicates',
                  label: 'Duplicates',
                  icon: CopyCheck,
                  count: duplicateClusters.length,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    if (item.id === 'timeline') setActiveCollection('all');
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[#24211e] text-white shadow-xs'
                      : 'text-zinc-600 hover:text-[#1c1917]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                  {item.count > 0 && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
                        active
                          ? 'bg-white/20 text-white'
                          : item.id === 'duplicates'
                            ? 'bg-orange-100 text-[#c2410c]'
                            : 'bg-[#e5dcd2] text-zinc-700'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Mode Pills & AI Engine Status */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex rounded-full bg-[#f5f0ea] border border-[#e5dcd2] p-0.5">
              {(['hybrid', 'visual', 'text'] as SearchMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSearchMode(m)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold capitalize transition cursor-pointer ${
                    searchMode === m
                      ? 'bg-white text-[#ea580c] shadow-xs'
                      : 'text-zinc-500 hover:text-[#1c1917]'
                  }`}
                >
                  {m === 'hybrid' ? 'Hybrid' : m === 'visual' ? 'Visual (CLIP)' : 'Text (OCR)'}
                </button>
              ))}
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#faf8f5] border border-[#e5dcd2] text-[11px] font-medium text-zinc-700">
              {modelProgress.stage === 'ready' ? (
                <>
                  <Cpu className="w-3.5 h-3.5 text-emerald-600" />
                  AI Ready ({modelProgress.device.toUpperCase()})
                </>
              ) : modelProgress.stage === 'error' ? (
                <span className="text-rose-600">AI Error (OCR Fallback)</span>
              ) : (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#ea580c]" />
                  {modelProgress.stage === 'loading-ocr'
                    ? 'Loading OCR (~5MB)…'
                    : `Loading CLIP ${modelProgress.clipProgress}%`}
                </>
              )}
            </span>

            {isSearchActive && (
              <span className="text-[11px] font-medium text-zinc-500">
                {isSearching ? 'Encoding…' : `${searchLatencyMs} ms`}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Native Android Gallery Scan Notice */}
      {galleryScanNotice && (
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs text-emerald-800 text-center font-medium">
          {galleryScanNotice}
        </div>
      )}

      {/* Live Indexing Progress Banner */}
      {indexing.active && (
        <div className="bg-orange-50 border-b border-orange-200 px-4 py-2 text-xs text-[#9a3412] flex items-center justify-center gap-3">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#ea580c] shrink-0" />
          <span>
            Indexing locally ({indexing.completed}/{indexing.total}):{' '}
            <strong className="text-[#1c1917]">{indexing.currentFilename}</strong>
          </span>
        </div>
      )}

      {/* Dedicated Prominent Scan Mode Bar (Offline Scan <-> HD Scan) */}
      <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 flex-wrap">
          <ScanModeSwitch hdEnabled={hdOcrEnabled} onChange={handleSelectScanMode} />
          <span className="text-[11.5px] text-zinc-500">
            {hdOcrEnabled
              ? 'HD Scan active — reads tiny tables, logos & Urdu (~2s)'
              : 'Offline Scan active — 100% private on your device'}
          </span>
        </div>
      </div>

      {/* Active Collection Filter Chip & Example Query Chips */}
      <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 pt-3 space-y-2">
        {totalCount > 0 && (tab === 'timeline' || tab === 'favorites') && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-[11px] font-medium text-zinc-400 shrink-0">Try:</span>
            {EXAMPLE_QUERIES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuery(sample)}
                className="shrink-0 text-[11.5px] px-3 py-1 rounded-full bg-white hover:bg-orange-50 border border-[#e5dcd2] text-zinc-700 hover:text-[#ea580c] hover:border-orange-200 transition cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </div>
        )}

        {activeCollection !== 'all' && activeCollection !== 'favorites' && tab === 'timeline' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">Filtered by collection:</span>
            <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#c2410c] font-semibold">
              {COLLECTION_META_MAP[activeCollection].label}
              <button
                type="button"
                onClick={() => setActiveCollection('all')}
                className="hover:text-[#1c1917] cursor-pointer"
                aria-label="Remove collection filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          </div>
        )}
      </div>

      {/* Main View Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4">
        {(tab === 'timeline' || tab === 'favorites') && (
          <TimelineView
            results={results}
            isSearchActive={isSearchActive}
            totalCount={totalCount}
            onOpenLightbox={handleOpenLightbox}
            onToggleFavorite={handleToggleFavorite}
            onDelete={(id) => void handleDeleteOne(id)}
            onPickPhotos={() => void handlePickPhotos()}
            onPickFolder={() => void handlePickFolder()}
            onScanAndroidGallery={isNativeAndroid ? () => void handleScanAndroidGallery() : undefined}
            isScanningGallery={isScanningGallery}
            onLoadDemo={() => void handleLoadDemo()}
            isLoadingDemo={isLoadingDemo}
          />
        )}

        {tab === 'collections' && (
          <CollectionsView
            screenshots={allScreenshots}
            onSelectCollection={(slug) => {
              setActiveCollection(slug);
              setTab('timeline');
            }}
          />
        )}

        {tab === 'duplicates' && (
          <DuplicateStudio
            clusters={duplicateClusters}
            onCleanCluster={(ids) => void handleCleanDuplicates(ids)}
            onOpenLightbox={handleOpenLightbox}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#e5dcd2] px-2 py-2 grid grid-cols-4 gap-1">
        {(
          [
            { id: 'timeline', label: 'Timeline', icon: Clock },
            { id: 'favorites', label: 'Favorites', icon: Heart },
            { id: 'collections', label: 'Albums', icon: Layers },
            { id: 'duplicates', label: 'Dupes', icon: CopyCheck },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                if (item.id === 'timeline') setActiveCollection('all');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-2xl text-[11px] font-semibold cursor-pointer ${
                active ? 'text-[#ea580c] bg-orange-50' : 'text-zinc-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Fullscreen Lightbox Modal */}
      {liveSelectedScreenshot && (
        <LightboxModal
          screenshot={liveSelectedScreenshot}
          allScreenshots={allScreenshots}
          onClose={() => setSelectedScreenshotId(null)}
          onSelect={handleOpenLightbox}
          onToggleFavorite={handleToggleFavorite}
          onDelete={(id) => void handleDeleteOne(id)}
          onReindex={(item) => reindexSingle(item)}
          isReindexing={indexing.active && indexing.currentId === liveSelectedScreenshot.id}
          onHdScan={async (item) => {
            await hdScanSingle(item);
          }}
        />
      )}

      {/* Optional Google Drive Sync & HD AI Scan Modal */}
      <DriveSyncModal
        open={driveModalOpen}
        onClose={() => setDriveModalOpen(false)}
        isConfigured={drive.isConfigured}
        isConnected={drive.isConnected}
        isSyncing={drive.isSyncing}
        lastSyncedAt={drive.lastSyncedAt}
        progress={drive.progress}
        error={drive.error}
        onConnectAndSync={() => void drive.connectAndSync()}
        onDisconnect={drive.disconnect}
        hdOcrEnabled={hdOcrEnabled}
        onToggleHdOcr={setHdOcrEnabled}
      />

      {/* Cross-Platform Install Modal */}
      <InstallAppModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        platform={platform}
        canNativeInstall={canNativeInstall}
        onTriggerNativeInstall={triggerNativeInstall}
      />
    </div>
  );
}
