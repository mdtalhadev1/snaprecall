import { ScanText, ShieldCheck } from 'lucide-react';

interface ScanModeSwitchProps {
  hdEnabled: boolean;
  onChange: (hdEnabled: boolean) => void;
  size?: 'sm' | 'md';
}

/**
 * Clean, prominent segmented toggle:
 * - Left: Offline Scan (default, 100% private on-device)
 * - Right: HD Scan (~2s, reads tiny tables, logos & Urdu script)
 */
export function ScanModeSwitch({ hdEnabled, onChange, size = 'sm' }: ScanModeSwitchProps) {
  const pad = size === 'md' ? 'px-4 py-2 text-xs sm:text-[13px]' : 'px-3.5 py-1.5 text-xs';

  return (
    <div
      role="group"
      aria-label="Choose screenshot scan mode"
      className="inline-flex items-center p-1 rounded-full bg-[#f5f0ea] border border-[#e5dcd2] shadow-2xs"
    >
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition cursor-pointer ${pad} ${
          !hdEnabled
            ? 'bg-[#24211e] text-white shadow-xs'
            : 'text-zinc-600 hover:text-[#1c1917]'
        }`}
      >
        <ShieldCheck className={`w-3.5 h-3.5 ${!hdEnabled ? 'text-emerald-400' : 'text-zinc-500'}`} />
        <span>Offline Scan</span>
      </button>

      <button
        type="button"
        onClick={() => onChange(true)}
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition cursor-pointer ${pad} ${
          hdEnabled
            ? 'bg-[#ea580c] text-white shadow-xs'
            : 'text-zinc-600 hover:text-[#ea580c]'
        }`}
      >
        <ScanText className={`w-3.5 h-3.5 ${hdEnabled ? 'text-white' : 'text-[#ea580c]'}`} />
        <span>HD Scan</span>
      </button>
    </div>
  );
}
