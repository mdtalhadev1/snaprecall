import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Check,
  Clock,
  CopyCheck,
  Download,
  Home,
  Layers,
  Mic,
  MicOff,
  Search,
  Smartphone,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useVoiceSearch } from '../../hooks/useVoiceSearch';
import type { SearchMode } from '../../types/screenshot';
import { ScanModeSwitch } from '../layout/ScanModeSwitch';

gsap.registerPlugin(ScrollTrigger);

interface Landing3DProps {
  onLaunch: () => void;
  onLaunchWithQuery: (query: string, mode?: SearchMode) => void;
  onOpenInstall?: () => void;
  showInstallButton?: boolean;
  hdScanEnabled?: boolean;
  onChangeScanMode?: (hdEnabled: boolean) => void;
}

const HERO_MODE_MAP: Record<'Hybrid' | 'Visual' | 'OCR', SearchMode> = {
  Hybrid: 'hybrid',
  Visual: 'visual',
  OCR: 'text',
};

export default function Landing3D({
  onLaunch,
  onLaunchWithQuery,
  onOpenInstall,
  showInstallButton = false,
  hdScanEnabled = false,
  onChangeScanMode,
}: Landing3DProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroVisualRef = useRef<HTMLDivElement | null>(null);
  const rotateXToRef = useRef<((val: number) => void) | null>(null);
  const rotateYToRef = useRef<((val: number) => void) | null>(null);

  const [heroSearch, setHeroSearch] = useState('');
  const [heroMode, setHeroMode] = useState<'Hybrid' | 'Visual' | 'OCR'>('Hybrid');
  const mappedHeroMode = HERO_MODE_MAP[heroMode];

  const {
    isSupported: isHeroVoiceSupported,
    isListening: isHeroListening,
    toggleListening: toggleHeroVoice,
  } = useVoiceSearch({
    onTranscript: (spoken, isFinal) => {
      setHeroSearch(spoken);
      if (isFinal && spoken.trim()) {
        onLaunchWithQuery(spoken.trim(), HERO_MODE_MAP[heroMode]);
      }
    },
  });

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (heroVisualRef.current) {
        gsap.set(heroVisualRef.current, { transformPerspective: 1200 });
        rotateYToRef.current = gsap.quickTo(heroVisualRef.current, 'rotateY', {
          duration: 0.5,
          ease: 'power2.out',
        });
        rotateXToRef.current = gsap.quickTo(heroVisualRef.current, 'rotateX', {
          duration: 0.5,
          ease: 'power2.out',
        });
      }

      gsap.from('.avela-enter', {
        y: 20,
        opacity: 0,
        duration: 0.75,
        stagger: 0.07,
        ease: 'power3.out',
      });

      gsap.utils.toArray<HTMLElement>('.trust-reveal').forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => {
      rotateXToRef.current = null;
      rotateYToRef.current = null;
      ctx.revert();
    };
  }, []);

  const handleHeroTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rotateXToRef.current || !rotateYToRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rotateYToRef.current(nx * 8);
    rotateXToRef.current(-ny * 6);
  };

  const handleHeroTiltReset = () => {
    rotateYToRef.current?.(0);
    rotateXToRef.current?.(0);
  };

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-[#f4efe9] text-[#1c1917] selection:bg-orange-200/60 overflow-x-hidden"
    >
      {/* =====================================================================
          SECTION 1: AVELA COVE LUXURY HERO FRAME
      ===================================================================== */}
      <div className="p-3 sm:p-5 lg:p-6">
        <section
          className="relative max-w-[1380px] mx-auto rounded-[28px] sm:rounded-[34px] bg-white overflow-hidden border border-[#e7dfd5] shadow-[0_32px_90px_-30px_rgba(28,25,23,0.16)] min-h-[calc(100vh-2.5rem)] flex flex-col justify-between"
          onMouseMove={handleHeroTilt}
          onMouseLeave={handleHeroTiltReset}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_46%,_rgba(255,148,87,0.18)_0%,_rgba(255,232,216,0.22)_38%,_rgba(255,255,255,0.95)_74%)]" />

          {/* TOP FLOATING HEADER */}
          <header className="relative z-20 px-5 sm:px-8 pt-5 sm:pt-6 flex items-center justify-between gap-4">
            <a href="#" className="flex items-center gap-2.5 text-[19px] font-semibold tracking-tight">
              <img src="/favicon.svg" alt="SnapRecall" className="w-7 h-7 rounded-lg" />
              <span className="h-4 w-[1px] bg-zinc-300 hidden sm:inline-block" />
              <span className="font-serif-editorial text-[24px] tracking-normal text-[#1c1917]">
                SnapRecall
              </span>
            </a>

            <nav className="hidden md:flex items-center gap-1 p-1.5 rounded-full bg-[#f5f0ea]/85 backdrop-blur-md border border-[#e5dcd2]">
              <a
                href="#"
                className="px-4 py-1.5 rounded-full bg-[#24211e] text-white text-[12.5px] font-medium"
              >
                Overview
              </a>
              <a
                href="#how-it-works"
                className="px-4 py-1.5 rounded-full text-zinc-600 hover:text-[#1c1917] text-[12.5px] font-medium transition"
              >
                How It Works
              </a>
              <a
                href="#privacy"
                className="px-4 py-1.5 rounded-full text-zinc-600 hover:text-[#1c1917] text-[12.5px] font-medium transition"
              >
                Privacy
              </a>
              {showInstallButton && onOpenInstall && (
                <button
                  type="button"
                  onClick={onOpenInstall}
                  className="px-4 py-1.5 rounded-full text-zinc-600 hover:text-[#ea580c] text-[12.5px] font-medium transition cursor-pointer"
                >
                  Install
                </button>
              )}
            </nav>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onLaunch}
                title="Quick Search"
                className="w-10 h-10 rounded-full bg-[#f5f0ea] hover:bg-orange-50 border border-[#e5dcd2] flex items-center justify-center text-[#1c1917] transition cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onLaunch}
                className="inline-flex items-center gap-3 pl-5 pr-1.5 py-1.5 rounded-full bg-[#24211e] hover:bg-[#ea580c] text-white text-[13px] font-medium transition cursor-pointer shadow-sm"
              >
                <span>Open SnapRecall</span>
                <span className="w-7 h-7 rounded-full bg-white text-[#1c1917] flex items-center justify-center">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          </header>

          {/* MIDDLE HERO STAGE */}
          <div className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center px-5 sm:px-8 py-6 lg:py-2 gap-6">
            {/* Left Vertical Floating Icon Rail */}
            <div className="hidden xl:flex lg:col-span-1 justify-start">
              <div className="flex flex-col items-center gap-2 p-2 rounded-full bg-[#f5f0ea]/90 backdrop-blur-md border border-[#e5dcd2] shadow-xs">
                {[
                  {
                    icon: Home,
                    label: 'Overview',
                    active: true,
                    onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
                  },
                  { icon: Clock, label: 'Timeline', active: false, onClick: onLaunch },
                  {
                    icon: Layers,
                    label: 'How It Works',
                    active: false,
                    onClick: () =>
                      document
                        .getElementById('how-it-works')
                        ?.scrollIntoView({ behavior: 'smooth' }),
                  },
                  { icon: CopyCheck, label: 'Duplicates', active: false, onClick: onLaunch },
                  {
                    icon: Download,
                    label: 'Install App',
                    active: false,
                    onClick: () => onOpenInstall?.(),
                  },
                ].map((btn) => {
                  const Icon = btn.icon;
                  return (
                    <button
                      key={btn.label}
                      type="button"
                      title={btn.label}
                      onClick={btn.onClick}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer ${
                        btn.active
                          ? 'bg-[#24211e] text-white'
                          : 'text-zinc-500 hover:text-[#ea580c] hover:bg-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Editorial Headline Column */}
            <div className="lg:col-span-5 xl:col-span-5 space-y-5 text-left pl-0 sm:pl-2">
              <h1 className="avela-enter font-serif-editorial text-[52px] sm:text-[68px] xl:text-[74px] leading-[0.98] tracking-[-0.02em] text-[#1c1917]">
                Find any screenshot
                <br />
                <span className="italic text-[#c2410c]">in seconds.</span>
              </h1>

              <p className="avela-enter text-[15.5px] sm:text-[16.5px] text-zinc-600 max-w-md leading-relaxed">
                Stop scrolling through hundreds of screenshots. Just type or speak what you
                remember — a payment, a color, or a word — and find it right away.
              </p>

              <div className="avela-enter flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onLaunch}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#24211e] hover:bg-[#ea580c] text-white text-[13.5px] font-medium transition cursor-pointer"
                >
                  Start Searching <ArrowRight className="w-4 h-4" />
                </button>
                {showInstallButton && onOpenInstall && (
                  <button
                    type="button"
                    onClick={onOpenInstall}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#f5f0ea] hover:bg-orange-50 border border-[#e5dcd2] text-[#1c1917] text-[13.5px] font-medium transition cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4 text-[#ea580c]" /> Get the App
                  </button>
                )}
              </div>
            </div>

            {/* Right 4K Titanium iPhone 16 Pro Studio Visual */}
            <div className="avela-enter lg:col-span-7 xl:col-span-6 flex items-center justify-center">
              <div ref={heroVisualRef} className="w-full max-w-[640px] will-change-transform">
                <img
                  src="/hero-iphone.jpg"
                  alt="SnapRecall on Titanium iPhone 16 Pro showing instant screenshot search"
                  className="w-full h-auto select-none pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* BOTTOM 3-CARD FROSTED GLASS DOCK */}
          <div className="avela-enter relative z-20 px-4 sm:px-7 pb-5 sm:pb-7 pt-2 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            {/* Dock Card 1: Receipts */}
            <button
              type="button"
              onClick={() => onLaunchWithQuery('JazzCash payment 2500')}
              className="md:col-span-4 text-left rounded-[22px] bg-[#f7f3ee]/90 hover:bg-white backdrop-blur-md border border-[#e5dcd2] p-3 flex items-center gap-3.5 transition group cursor-pointer shadow-sm"
            >
              <img
                src="/cards/jazzcash.jpg"
                alt="Payment Receipt"
                className="w-24 h-20 rounded-2xl object-cover border border-zinc-200/80 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-serif-editorial text-[22px] leading-tight text-[#1c1917]">
                  Receipts
                </p>
                <p className="text-[12px] text-zinc-500 mt-0.5 truncate">
                  Find any payment slip fast
                </p>
              </div>
              <span className="w-8 h-8 rounded-full border border-[#d6ccc2] group-hover:bg-[#24211e] group-hover:text-white flex items-center justify-center shrink-0 transition">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            {/* Dock Card 2: Interactive Search + Voice Mic */}
            <div className="md:col-span-4 rounded-[22px] bg-[#f7f3ee]/95 backdrop-blur-md border border-[#e5dcd2] p-3.5 flex flex-col justify-between gap-2.5 shadow-sm">
              <div
                className={`flex items-center justify-between gap-2 bg-white rounded-xl border px-3 py-2 transition ${
                  isHeroListening ? 'border-[#ea580c] ring-2 ring-orange-500/20' : 'border-[#e5dcd2]'
                }`}
              >
                <Search className="w-3.5 h-3.5 text-[#ea580c] shrink-0" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onLaunchWithQuery(heroSearch, mappedHeroMode);
                  }}
                  placeholder={
                    isHeroListening ? 'Listening… speak now' : 'Type or speak what you remember...'
                  }
                  className="w-full text-[12.5px] font-medium text-[#1c1917] placeholder:text-zinc-400 focus:outline-none bg-transparent"
                />
                {isHeroVoiceSupported && (
                  <button
                    type="button"
                    onClick={toggleHeroVoice}
                    title={isHeroListening ? 'Stop listening' : 'Search by voice'}
                    className={`p-1 rounded-full shrink-0 transition cursor-pointer ${
                      isHeroListening
                        ? 'bg-[#ea580c] text-white animate-pulse'
                        : 'text-zinc-500 hover:text-[#ea580c] hover:bg-orange-50'
                    }`}
                    aria-label="Voice search"
                  >
                    {isHeroListening ? (
                      <MicOff className="w-3.5 h-3.5" />
                    ) : (
                      <Mic className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setHeroMode((m) =>
                      m === 'Hybrid' ? 'Visual' : m === 'Visual' ? 'OCR' : 'Hybrid'
                    )
                  }
                  className="shrink-0 text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-orange-50 text-[#ea580c] cursor-pointer"
                >
                  {heroMode === 'Hybrid' ? 'Smart' : heroMode === 'Visual' ? 'Visual' : 'Text'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => onLaunchWithQuery(heroSearch, mappedHeroMode)}
                className="w-full py-2.5 px-4 rounded-full bg-[#24211e] hover:bg-[#ea580c] text-white text-[12.5px] font-medium flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>Find Screenshot</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Dock Card 3: Saved Designs */}
            <button
              type="button"
              onClick={() => onLaunchWithQuery('Wo black dashboard design with green buttons')}
              className="md:col-span-4 text-left rounded-[22px] bg-[#f7f3ee]/90 hover:bg-white backdrop-blur-md border border-[#e5dcd2] p-3 flex items-center gap-3.5 transition group cursor-pointer shadow-sm"
            >
              <div className="w-24 h-20 rounded-2xl bg-[#090c12] p-2 flex flex-col justify-between shrink-0 border border-zinc-800">
                <span className="text-[7px] font-bold text-emerald-400">Analytics UI</span>
                <div className="h-9 flex items-end gap-1">
                  {[40, 75, 55, 95, 70, 100].map((h, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-t-xs bg-emerald-400"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-serif-editorial text-[22px] leading-tight text-[#1c1917]">
                  Saved Designs
                </p>
                <p className="text-[12px] text-zinc-500 mt-0.5 truncate">
                  Search by color or layout
                </p>
              </div>
              <span className="w-8 h-8 rounded-full border border-[#d6ccc2] group-hover:bg-[#24211e] group-hover:text-white flex items-center justify-center shrink-0 transition">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </section>
      </div>

      {/* =====================================================================
          SECTION 2: SIMPLE 3-STEP HOW IT WORKS WITH MATTE 3D CLAY ICONS
      ===================================================================== */}
      <section id="how-it-works" className="py-20 sm:py-24 px-5 sm:px-8 bg-white">
        <div className="max-w-6xl mx-auto space-y-14">
          <div className="trust-reveal text-center max-w-2xl mx-auto space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ea580c]">
              How It Works
            </p>
            <h2 className="font-serif-editorial text-4xl sm:text-[54px] leading-[1.04] text-[#1c1917]">
              Three easy steps to <span className="italic text-[#c2410c]">find anything.</span>
            </h2>
            <p className="text-zinc-500 text-[15.5px]">
              No folders to make, no files to rename. SnapRecall does the hard work for you.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                img: '/icons3d/devices-3d.png',
                title: 'Add your screenshots',
                desc: 'Pick screenshots from your phone or laptop. Everything stays on your device — nothing is ever uploaded.',
              },
              {
                step: '02',
                img: '/icons3d/search-3d.png',
                title: 'Type or speak naturally',
                desc: 'Search by a word, a payment amount, or even a color — in plain English or Roman Urdu.',
              },
              {
                step: '03',
                img: '/icons3d/folder-3d.png',
                title: 'Found & organized',
                desc: 'Get the exact screenshot right away, copy its text in one tap, and clean up extra duplicates.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="trust-reveal rounded-[28px] bg-[#faf8f5] border border-[#e7dfd5] hover:border-[#ea580c]/50 p-7 sm:p-8 flex flex-col items-center text-center space-y-5 transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(234,88,12,0.18)]"
              >
                <div className="w-32 h-32 rounded-3xl bg-white border border-[#efe7dd] flex items-center justify-center p-3 shadow-xs">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-contain select-none"
                  />
                </div>
                <div className="space-y-2">
                  <span className="text-[11px] font-bold tracking-[0.18em] text-[#ea580c]">
                    STEP {item.step}
                  </span>
                  <h3 className="font-serif-editorial text-[28px] leading-tight text-[#1c1917]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] text-zinc-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2B: TWO WAYS TO SCAN (OFFLINE VS HD TEXT SCAN — PLAIN ENGLISH)
      ===================================================================== */}
      <section className="py-16 sm:py-20 px-5 sm:px-8 bg-[#faf8f5] border-t border-[#e5dcd2]">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="trust-reveal text-center max-w-2xl mx-auto space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ea580c]">
              Two Ways To Scan
            </p>
            <h2 className="font-serif-editorial text-4xl sm:text-[50px] leading-[1.05] text-[#1c1917]">
              Private by default. <span className="italic text-[#c2410c]">HD when you need it.</span>
            </h2>
            <p className="text-zinc-500 text-[15px]">
              Pick your preferred scan mode right here — it applies automatically inside the app.
            </p>
            {onChangeScanMode && (
              <div className="pt-2 flex flex-col items-center gap-2">
                <ScanModeSwitch
                  hdEnabled={hdScanEnabled}
                  onChange={onChangeScanMode}
                  size="md"
                />
                <p className="text-xs font-medium text-zinc-500">
                  Currently selected:{' '}
                  <strong className={hdScanEnabled ? 'text-[#ea580c]' : 'text-[#1c1917]'}>
                    {hdScanEnabled
                      ? 'HD Text Scan (~2s, Urdu & tiny tables)'
                      : 'Offline Scan (100% private)'}
                  </strong>
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Offline Scan Card */}
            <div
              onClick={() => onChangeScanMode?.(false)}
              className={`trust-reveal rounded-[28px] bg-white p-7 sm:p-8 space-y-4 transition cursor-pointer ${
                !hdScanEnabled
                  ? 'border-2 border-[#24211e] shadow-[0_20px_50px_-28px_rgba(28,25,23,0.18)]'
                  : 'border border-[#e7dfd5] opacity-85 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif-editorial text-[30px] leading-tight text-[#1c1917]">
                  Offline Scan
                </h3>
                <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#f5f0ea] border border-[#e5dcd2] text-zinc-700">
                  Default • 100% Offline
                </span>
              </div>
              <p className="text-[14px] text-zinc-600 leading-relaxed">
                Runs completely on your phone or laptop with zero internet needed. Ideal for everyday screenshots.
              </p>
              <ul className="space-y-2 pt-1">
                {[
                  'Reads payment receipts, chats, notes, and code',
                  'Works with English and Roman Urdu',
                  'Never needs internet — 100% private on your device',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-[13.5px] text-[#1c1917]">
                    <span className="w-5 h-5 rounded-full bg-[#f5f0ea] border border-[#e5dcd2] text-[#24211e] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3" />
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* HD Text Scan Card */}
            <div
              onClick={() => onChangeScanMode?.(true)}
              className={`trust-reveal rounded-[28px] bg-white p-7 sm:p-8 space-y-4 transition cursor-pointer ${
                hdScanEnabled
                  ? 'border-2 border-[#ea580c] shadow-[0_20px_50px_-28px_rgba(234,88,12,0.28)]'
                  : 'border border-[#e7dfd5] opacity-85 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif-editorial text-[30px] leading-tight text-[#1c1917]">
                  HD Text Scan
                </h3>
                <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#c2410c]">
                  Optional • ~2 Seconds
                </span>
              </div>
              <p className="text-[14px] text-zinc-600 leading-relaxed">
                Even faster (~2 seconds) and reads everything cleanly when screenshots have tiny or complex text.
              </p>
              <ul className="space-y-2 pt-1">
                {[
                  'Reads tiny multi-column tables, app logos, and colored banners',
                  'Reads full Urdu script alongside English cleanly',
                  'One-tap switch — turn off anytime to stay 100% offline',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-[13.5px] text-[#1c1917]">
                    <span className="w-5 h-5 rounded-full bg-orange-50 border border-orange-200 text-[#ea580c] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3" />
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: TRUST & PRIVACY SHOWCASE WITH 3D CLAY PRIVACY ICON
      ===================================================================== */}
      <section id="privacy" className="py-20 sm:py-24 px-5 sm:px-8 bg-[#f4efe9] border-t border-[#e5dcd2]">
        <div className="max-w-5xl mx-auto">
          <div className="trust-reveal rounded-[32px] bg-white border border-[#e7dfd5] p-8 sm:p-12 shadow-[0_24px_70px_-30px_rgba(28,25,23,0.12)] grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Left 3D Privacy Visual */}
            <div className="md:col-span-5 flex items-center justify-center">
              <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-[28px] bg-[#faf8f5] border border-[#efe7dd] p-6 flex items-center justify-center">
                <img
                  src="/icons3d/privacy-3d.png"
                  alt="100% Private No-Login Protection"
                  className="w-full h-full object-contain select-none"
                />
              </div>
            </div>

            {/* Right Clear Human Trust Promises */}
            <div className="md:col-span-7 space-y-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ea580c]">
                Your Privacy Comes First
              </p>
              <h2 className="font-serif-editorial text-4xl sm:text-[48px] leading-[1.04] text-[#1c1917]">
                No account. No cloud.{' '}
                <span className="italic text-[#c2410c]">Completely yours.</span>
              </h2>
              <p className="text-[15px] text-zinc-600 leading-relaxed">
                Your payment receipts, private chats, and work screenshots are personal. SnapRecall
                never sends your photos to any server — everything runs right inside your own
                phone or laptop.
              </p>

              <ul className="space-y-2.5 pt-1">
                {[
                  'Not even we can see a single screenshot you add',
                  'No sign-up, no password — open and start searching in 1 second',
                  'Works completely offline once ready on your phone or laptop',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-[14px] text-[#1c1917]">
                    <span className="w-5 h-5 rounded-full bg-orange-50 border border-orange-200 text-[#ea580c] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: SIMPLE FINAL CTA + FOOTER
      ===================================================================== */}
      <section className="py-20 px-5 sm:px-8 bg-white text-center border-t border-[#e5dcd2]">
        <div className="trust-reveal max-w-xl mx-auto space-y-5">
          <h2 className="font-serif-editorial text-4xl sm:text-[56px] leading-[1.04] text-[#1c1917]">
            Never lose a <span className="italic text-[#c2410c]">screenshot again.</span>
          </h2>
          <p className="text-zinc-500 text-[15px]">
            Free to use, no account needed, and includes sample screenshots to try right away.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onLaunch}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#24211e] hover:bg-[#ea580c] text-white text-[14px] font-medium transition cursor-pointer"
            >
              Start Searching <ArrowRight className="w-4 h-4" />
            </button>
            {showInstallButton && onOpenInstall && (
              <button
                type="button"
                onClick={onOpenInstall}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#f5f0ea] hover:bg-orange-50 border border-[#e5dcd2] text-[#1c1917] text-[14px] font-medium transition cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#ea580c]" /> Get the App
              </button>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e5dcd2] py-8 px-5 sm:px-8 bg-[#f4efe9]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[12.5px] text-zinc-500">
          <span className="font-serif-editorial text-[18px] text-[#1c1917]">SnapRecall</span>
          <span>Google Photos for Screenshots • Private &amp; Instant Search</span>
        </div>
      </footer>
    </div>
  );
}
