import { useState } from 'react';
import { Sparkles, Search, Layers, CopyCheck, Clock } from 'lucide-react';

type ViewMode = 'landing' | 'timeline' | 'collections' | 'duplicates';

export default function App() {
  const [view, setView] = useState<ViewMode>('landing');

  if (view === 'landing') {
    return (
      <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Track 1: Mount lazy Three.js 3D Landing Canvas here (unmounts when entering app) */}
        <div className="max-w-2xl text-center space-y-6 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            100% On-Device CLIP + OCR — Zero Cloud Uploads
          </div>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            Snap<span className="text-emerald-400">Recall</span>
          </h1>
          <p className="text-zinc-400 text-base sm:text-lg">
            Google Photos for Screenshots. Search by visual layout, colors, or exact text —{' '}
            <span className="text-zinc-200">&ldquo;black dashboard with green buttons&rdquo;</span>,{' '}
            <span className="text-zinc-200">&ldquo;JazzCash payment 2500&rdquo;</span>, or{' '}
            <span className="text-zinc-200">&ldquo;JavaScript wala error&rdquo;</span>.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setView('timeline')}
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold transition cursor-pointer"
            >
              Launch SnapRecall →
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="border-b border-zinc-800 px-4 py-3 flex items-center justify-between gap-4">
        <button
          onClick={() => setView('landing')}
          className="font-bold text-lg tracking-tight cursor-pointer"
        >
          Snap<span className="text-emerald-400">Recall</span>
        </button>

        <div className="flex-1 max-w-xl relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder='Try "black dashboard with green buttons" or "JazzCash payment 2500"...'
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>

        <nav className="hidden sm:flex items-center gap-2 text-sm">
          <button
            onClick={() => setView('timeline')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer ${
              view === 'timeline' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" /> Timeline
          </button>
          <button
            onClick={() => setView('collections')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer ${
              view === 'collections' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" /> Collections
          </button>
          <button
            onClick={() => setView('duplicates')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer ${
              view === 'duplicates' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <CopyCheck className="w-4 h-4" /> Duplicates
          </button>
        </nav>
      </header>

      <main className="flex-1 p-6 max-w-6xl w-full mx-auto">
        <div className="rounded-2xl border border-dashed border-zinc-800 p-10 text-center text-zinc-400">
          <p className="text-base font-medium text-zinc-200 mb-1">
            Starter Workspace Ready ({view})
          </p>
          <p className="text-sm">
            See <code className="text-emerald-400">TEAM_GUIDE.md</code> to claim your track and start building!
          </p>
        </div>
      </main>
    </div>
  );
}
