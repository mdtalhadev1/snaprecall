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
      className="fixed inset-0 z-50 bg-[#0F172A]/55 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[26px] bg-white border border-[#E2E8F0] shadow-2xl overflow-hidden text-[#0F172A]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-[#E2E8F0] bg-[#F7F9FC] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/favicon.png"
              alt="SnapRecall"
              className="w-10 h-10 rounded-xl object-contain bg-white border border-[#E2E8F0] p-1"
            />
            <div>
              <h3 className="font-serif-editorial text-2xl leading-none text-[#0F172A]">
                Install SnapRecall
              </h3>
              <p className="text-xs text-[#475569] mt-0.5">Same light UI • Web, iOS &amp; Android</p>
            </div>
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

        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-[#F1F5F9] border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setActiveTab('android')}
              className={`py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'android'
                  ? 'bg-[#0066FF] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Android &amp; Desktop
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ios')}
              className={`py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                activeTab === 'ios'
                  ? 'bg-[#0066FF] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> iPhone / iPad (iOS)
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {installSuccess ? (
            <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-5 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-[#059669] mx-auto" />
              <p className="font-semibold text-[#059669] text-sm">SnapRecall Installed!</p>
              <p className="text-xs text-[#475569]">
                Open SnapRecall directly from your home screen or app drawer.
              </p>
            </div>
          ) : activeTab === 'android' ? (
            <div className="space-y-3">
              <div className="rounded-2xl bg-[#F7F9FC] border border-[#E2E8F0] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    Instant App Install (Recommended)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0066FF]/12 text-[#0052CC] border border-[#0066FF]/25 font-semibold">
                    Auto-Updates
                  </span>
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Installs SnapRecall as a full-screen standalone app on your Android phone or
                  desktop — zero Play Store required.
                </p>
                {canNativeInstall ? (
                  <button
                    type="button"
                    onClick={() => void handleInstallClick()}
                    className="w-full py-2.5 px-4 rounded-full bg-[#0066FF] hover:bg-[#1A75FF] text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> Install SnapRecall Now
                  </button>
                ) : (
                  <div className="rounded-xl bg-white border border-[#E2E8F0] p-3 text-[11px] text-[#475569] leading-relaxed">
                    Open in <strong className="text-[#0F172A]">Chrome / Edge</strong> over HTTPS to
                    enable 1-tap install, or use the <strong className="text-[#0F172A]">.apk</strong>{' '}
                    option below.
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-[#F7F9FC] border border-[#E2E8F0] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#0F172A]">
                    Native Android Package (.apk)
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-[#475569] border border-[#E2E8F0]">
                    Android Only
                  </span>
                </div>
                <p className="text-xs text-[#475569]">
                  Download and install SnapRecall directly on your Android phone.
                </p>
                {apkDownloadUrl ? (
                  <a
                    href={apkDownloadUrl}
                    download
                    className="w-full py-2.5 px-4 rounded-full bg-[#0F172A] hover:bg-[#0066FF] text-white font-semibold text-xs flex items-center justify-center gap-2 transition"
                  >
                    <Download className="w-4 h-4" /> Download SnapRecall.apk
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full py-2.5 px-4 rounded-full bg-white border border-[#E2E8F0] text-[#94A3B8] font-semibold text-xs flex items-center justify-center gap-2 cursor-not-allowed"
                  >
                    <Download className="w-4 h-4" /> Android .apk Ready on GitHub Release
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#F7F9FC] border border-[#E2E8F0] p-4 space-y-3">
              <p className="text-xs text-[#475569] leading-relaxed">
                Install <strong className="text-[#0F172A]">SnapRecall</strong> on your iPhone in 2
                quick taps (full-screen app icon, works offline once models cache):
              </p>

              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E2E8F0]">
                  <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 shrink-0">
                    <Share className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-semibold text-[#0F172A]">Step 1: Tap Share</p>
                    <p className="text-[#475569] text-[11px]">
                      Tap the Share icon at the bottom of Safari.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E2E8F0]">
                  <div className="w-8 h-8 rounded-lg bg-[#0066FF]/12 border border-[#0066FF]/25 flex items-center justify-center text-[#0066FF] shrink-0">
                    <PlusSquare className="w-4 h-4" />
                  </div>
                  <div className="text-xs">
                    <p className="font-semibold text-[#0F172A]">Step 2: Add to Home Screen</p>
                    <p className="text-[#475569] text-[11px]">
                      Scroll down, tap <strong className="text-[#0F172A]">Add to Home Screen</strong>,
                      then tap <strong className="text-[#0F172A]">Add</strong>.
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
