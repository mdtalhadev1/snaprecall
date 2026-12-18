import { ScanText, ShieldCheck } from 'lucide-react';

interface ScanModeSwitchProps {
  hdEnabled: boolean;
  onChange: (hdEnabled: boolean) => void;
  size?: 'sm' | 'md';
}

/**
 * Tactile, prominent-boundary toggle switch:
 * - Left: Offline Scan (default, 100% private on-device)
 * - Center: Hardware-style sliding toggle knob
 * - Right: HD Scan (~2s, reads tiny tables, logos & Urdu script)
 */
export function ScanModeSwitch({ hdEnabled, onChange, size = 'sm' }: ScanModeSwitchProps) {
  const outerPad = size === 'md' ? 'px-3.5 py-2 gap-3 text-xs sm:text-[13px]' : 'px-3 py-1.5 gap-2.5 text-xs';

  return (
    <div
      role="group"
      aria-label="Choose screenshot scan mode"
      className={`inline-flex items-center rounded-full bg-white border-2 border-[#24211e]/25 shadow-[0_6px_18px_-8px_rgba(28,25,23,0.22)] ${outerPad}`}
    >
      {/* Left: Offline Scan */}
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`inline-flex items-center gap-1.5 font-semibold transition cursor-pointer ${
          !hdEnabled ? 'text-[#1c1917]' : 'text-zinc-400 hover:text-zinc-700'
        }`}
      >
        <ShieldCheck
          className={`w-4 h-4 ${!hdEnabled ? 'text-emerald-600' : 'text-zinc-400'}`}
        />
        <span>Offline Scan</span>
      </button>

      {/* Center: Tactile Sliding Switch Track */}
      <button
        type="button"
        role="switch"
        aria-checked={hdEnabled}
        aria-label={hdEnabled ? 'Switch to Offline Scan' : 'Switch to HD Scan'}
        onClick={() => onChange(!hdEnabled)}
        className={`relative inline-flex items-center w-12 h-6.5 rounded-full border-2 transition-colors duration-200 cursor-pointer shrink-0 ${
          hdEnabled
            ? 'bg-[#ea580c] border-[#c2410c]'
            : 'bg-[#24211e] border-[#1c1917]'
        }`}
      >
        <span
          className={`inline-block w-4.5 h-4.5 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
            hdEnabled ? 'translate-x-6' : 'translate-x-0.5'
          }`}
        />
      </button>

      {/* Right: HD Scan */}
      <button
        type="button"
        onClick={() => onChange(true)}
        className={`inline-flex items-center gap-1.5 font-semibold transition cursor-pointer ${
          hdEnabled ? 'text-[#ea580c]' : 'text-zinc-400 hover:text-[#ea580c]'
        }`}
      >
        <ScanText className={`w-4 h-4 ${hdEnabled ? 'text-[#ea580c]' : 'text-zinc-400'}`} />
        <span>HD Scan</span>
      </button>
    </div>
  );
}
