import {
  CheckCircle2,
  Download,
  PlusSquare,
  Share,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { DevicePlatform } from '../../hooks/usePwaInstall';

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
  platform: DevicePlatform;
  canNativeInstall: boolean;
  onTriggerNativeInstall: () => Promise<boolean>;
  apkDownloadUrl?: string;
}

const DEFAULT_APK_URL =
  'https://github.com/mdtalhadev1/snaprecall/releases/download/latest/SnapRecall.apk';

export function InstallAppModal({
  open,
  onClose,
  platform,
  canNativeInstall,
  onTriggerNativeInstall,
  apkDownloadUrl = DEFAULT_APK_URL,
}: InstallAppModalProps) {
  const [activeTab, setActiveTab] = useState<'android' | 'ios'>(
    platform === 'ios' ? 'ios' : 'android'
  );
  const [installSuccess, setInstallSuccess] = useState(false);

  if (!open) return null;

  const handleInstallClick = async () => {
    const accepted = await onTriggerNativeInstall();
    if (accepted) setInstallSuccess(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1c1917]/65 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[28px] bg-white border border-[#e5dcd2] shadow-2xl overflow-hidden text-[#1c1917]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[#e5dcd2] bg-[#faf8f5] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/favicon.svg" alt="SnapRecall" className="w-10 h-10 rounded-xl" />
            <div>
              <h3 className="font-serif-editorial text-2xl leading-none text-[#1c1917]">
                Install SnapRecall
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">100% On-Device • Works Offline</p>
            </div>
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

        {/* Platform Tabs */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#f5f0ea] border border-[#e5dcd2]">
            <button
              type="button"
              onClick={() => setActiveTab('android')}
              className={`py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'android'
                  ? 'bg-[#24211e] text-white'
                  : 'text-zinc-600 hover:text-[#1c1917]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Android &amp; Desktop
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ios')}
              className={`py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'ios'
                  ? 'bg-[#24211e] text-white'
                  : 'text-zinc-600 hover:text-[#1c1917]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> iPhone / iPad (iOS)
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {installSuccess ? (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <p className="font-semibold text-emerald-800 text-sm">SnapRecall Installed!</p>
              <p className="text-xs text-zinc-600">
                Open SnapRecall directly from your home screen or app drawer.
              </p>
            </div>
          ) : activeTab === 'android' ? (
            <div className="space-y-3">
              <div className="rounded-2xl bg-[#faf8f5] border border-[#e5dcd2] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1c1917]">
                    Instant App Install (Recommended)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-50 text-[#c2410c] border border-orange-200 font-semibold">
                    Auto-Updates
                  </span>
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Installs SnapRecall as a full-screen standalone app on your Android phone or
                  desktop — zero Play Store required.
                </p>
                {canNativeInstall ? (
                  <button
                    type="button"
                    onClick={() => void handleInstallClick()}
                    className="w-full py-2.5 px-4 rounded-full bg-[#ea580c] hover:bg-[#c2410c] text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Install SnapRecall Now
                  </button>
                ) : (
                  <div className="rounded-xl bg-white border border-[#e5dcd2] p-3 text-[11px] text-zinc-600 leading-relaxed">
                    Open in <strong className="text-[#1c1917]">Chrome / Edge</strong> over HTTPS to
                    enable 1-tap install, or use the <strong className="text-[#1c1917]">.apk</strong>{' '}
                    option below.
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-[#faf8f5] border border-[#e5dcd2] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1c1917]">
                    Native Android Package (.apk)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-zinc-600 border border-[#e5dcd2]">
                    Android Only
                  </span>
                </div>
                <p className="text-xs text-zinc-500">
                  Download and install SnapRecall directly on your Android phone.
                </p>
                {apkDownloadUrl ? (
                  <a
                    href={apkDownloadUrl}
                    download
                    className="w-full py-2.5 px-4 rounded-full bg-[#24211e] hover:bg-[#ea580c] text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
                  >
                    <Download className="w-4 h-4 text-orange-400" /> Download SnapRecall.apk
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2.5 px-4 rounded-full bg-white border border-[#e5dcd2] text-zinc-400 font-semibold text-xs flex items-center justify-center gap-2 cursor-not-allowed"
                  >
                    <Download className="w-4 h-4" /> Android .apk Ready on GitHub Release
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#faf8f5] border border-[#e5dcd2] p-4 space-y-3">
              <p className="text-xs text-zinc-600 leading-relaxed">
                Install <strong className="text-[#1c1917]">SnapRecall</strong> on your iPhone in 2
                quick taps (full-screen app icon, works offline, auto-updates):
              </p>

              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#e5dcd2]">
                  <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shrink-0">
                    <Share className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-semibold text-[#1c1917]">Step 1: Tap Share</p>
                    <p className="text-zinc-500 text-[11px]">
                      Tap the Share icon at the bottom of Safari.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#e5dcd2]">
                  <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center text-[#ea580c] shrink-0">
                    <PlusSquare className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-semibold text-[#1c1917]">Step 2: Add to Home Screen</p>
                    <p className="text-zinc-500 text-[11px]">
                      Scroll down, tap <strong>Add to Home Screen</strong>, then tap{' '}
                      <strong>Add</strong>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
