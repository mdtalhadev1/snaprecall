import {
  CheckCircle2,
  Cloud,
  CloudOff,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import {
  getGeminiApiKey,
  isHdScanConfigured,
  setCustomGeminiApiKey,
} from '../../lib/geminiOcr';
import type { DriveSyncProgress } from '../../lib/googleDriveSync';

interface DriveSyncModalProps {
  open: boolean;
  onClose: () => void;
  isConfigured: boolean;
  isConnected: boolean;
  isSyncing: boolean;
  lastSyncedAt: number | null;
  progress: DriveSyncProgress;
  error: string | null;
  onConnectAndSync: () => void;
  onDisconnect: () => void;
  hdOcrEnabled: boolean;
  onToggleHdOcr: (enabled: boolean) => void;
}

export function DriveSyncModal({
  open,
  onClose,
  isConfigured,
  isConnected,
  isSyncing,
  lastSyncedAt,
  progress,
  error,
  onConnectAndSync,
  onDisconnect,
  hdOcrEnabled,
  onToggleHdOcr,
}: DriveSyncModalProps) {
  const [customKey, setCustomKey] = useState(() => getGeminiApiKey());
  const [keySaved, setKeySaved] = useState(false);

  if (!open) return null;

  const hasEnvGeminiKey = Boolean((import.meta.env.VITE_GEMINI_API_KEY as string | undefined)?.trim());
  const hdReady = isHdScanConfigured() || customKey.trim().length > 0;

  const handleSaveKey = () => {
    setCustomGeminiApiKey(customKey);
    setKeySaved(true);
    window.setTimeout(() => setKeySaved(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1c1917]/65 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-[#e5dcd2] rounded-[28px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#e5dcd2] bg-[#faf8f5] flex items-center justify-between">
          <div>
            <h2 className="font-serif-editorial text-2xl text-[#1c1917] leading-tight">
              Cloud Sync &amp; HD Scan
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Optional upgrades — SnapRecall stays 100% on-device by default.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-zinc-500 hover:text-[#1c1917] hover:bg-[#ebe3d9] cursor-pointer transition"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Section 1: Bring Your Own Cloud — Google Drive */}
          <div className="rounded-2xl border border-[#e5dcd2] bg-[#faf8f5] p-4 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#e5dcd2] flex items-center justify-center shrink-0">
                  <Cloud className={`w-4 h-4 ${isConnected ? 'text-emerald-600' : 'text-[#ea580c]'}`} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#1c1917]">
                    Google Drive Sync (Your Own Cloud)
                  </h3>
                  <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                    Back up screenshots &amp; search index to your own Google Drive so you can use
                    SnapRecall across phone and laptop.
                  </p>
                </div>
              </div>
              {isConnected && (
                <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="w-3 h-3" /> Connected
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-zinc-500 bg-white border border-[#ebe3d9] rounded-xl px-3 py-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                Uses minimal <code className="font-mono text-[#1c1917]">drive.file</code> access —
                SnapRecall only touches its own <strong className="text-[#1c1917]">SnapRecall Sync</strong> folder. Zero SnapRecall servers.
              </span>
            </div>

            {!isConfigured && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                Add <code className="font-mono font-semibold">VITE_GOOGLE_CLIENT_ID</code> in{' '}
                <code className="font-mono">.env.local</code> or Vercel Environment Variables to
                enable Google Drive sign-in.
              </p>
            )}

            {progress.phase !== 'idle' && (
              <div
                className={`text-xs rounded-xl px-3 py-2 border ${
                  progress.phase === 'error'
                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                    : progress.phase === 'done'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-orange-50 border-orange-200 text-[#9a3412]'
                }`}
              >
                {progress.message}
              </div>
            )}

            {error && progress.phase !== 'error' && (
              <p className="text-xs text-rose-600">{error}</p>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onConnectAndSync}
                  disabled={isSyncing || !isConfigured}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#24211e] hover:bg-[#ea580c] text-white text-xs font-medium transition cursor-pointer disabled:opacity-50"
                >
                  {isSyncing ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  {isSyncing
                    ? 'Syncing…'
                    : isConnected
                      ? 'Sync Now'
                      : 'Connect Google Drive'}
                </button>

                {isConnected && (
                  <button
                    type="button"
                    onClick={onDisconnect}
                    disabled={isSyncing}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-rose-50 border border-[#e5dcd2] text-zinc-600 hover:text-rose-600 text-xs font-medium transition cursor-pointer"
                  >
                    <CloudOff className="w-3.5 h-3.5" /> Disconnect
                  </button>
                )}
              </div>

              {lastSyncedAt && (
                <span className="text-[11px] text-zinc-400">
                  Last sync: {new Date(lastSyncedAt).toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>

          {/* Section 2: Optional HD AI Scan (Gemini Flash Vision OCR) */}
          <div className="rounded-2xl border border-[#e5dcd2] bg-[#faf8f5] p-4 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#e5dcd2] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-[#ea580c]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#1c1917]">
                    HD AI Scan (Near-100% Formatted OCR)
                  </h3>
                  <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">
                    Reads tiny app logos, multi-column tables, colored banners, and Urdu text cleanly
                    in ~1.5s. Falls back automatically to offline OCR when off.
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={hdOcrEnabled}
                disabled={!hdReady && !hdOcrEnabled}
                onClick={() => onToggleHdOcr(!hdOcrEnabled)}
                className={`relative shrink-0 w-11 h-6 rounded-full transition cursor-pointer disabled:opacity-40 ${
                  hdOcrEnabled ? 'bg-[#ea580c]' : 'bg-zinc-300'
                }`}
                title="Auto-use HD AI Scan on new uploads"
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    hdOcrEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {hasEnvGeminiKey ? (
              <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                HD AI Scan is ready via environment config. You can toggle auto-scan above or click{' '}
                <strong>HD Scan</strong> on any screenshot in the viewer.
              </p>
            ) : (
              <div className="space-y-2">
                <label className="block text-[11px] font-medium text-zinc-600">
                  Optional free Google AI Studio API Key (stored only in your browser):
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="password"
                    value={customKey}
                    onChange={(e) => setCustomKey(e.target.value)}
                    placeholder="AIzaSy... (or set VITE_GEMINI_API_KEY in Vercel)"
                    className="flex-1 rounded-full bg-white border border-[#e5dcd2] px-3.5 py-1.5 text-xs text-[#1c1917] placeholder:text-zinc-400 focus:outline-none focus:border-[#ea580c]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveKey}
                    className="px-3.5 py-1.5 rounded-full bg-[#24211e] hover:bg-[#ea580c] text-white text-xs font-medium cursor-pointer transition"
                  >
                    {keySaved ? 'Saved!' : 'Save'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
