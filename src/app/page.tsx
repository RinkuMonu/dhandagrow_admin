import Link from 'next/link';

export default function RootPage() {
  return (
    <div className="min-h-screen bg-[#081226] text-white flex items-center justify-center p-4">
      <div className="text-center space-y-4 max-w-sm w-full bg-[#0b162c] p-6 rounded-2xl border border-white/10 shadow-xl">
        <div className="w-10 h-10 rounded-full bg-purple-500/20 text-purple-400 mx-auto flex items-center justify-center font-bold">
          DG
        </div>
        <h1 className="text-lg font-semibold text-white">DhandaGrow Admin Suite</h1>
        <p className="text-xs text-slate-400">
          Enterprise Command Center connected to SU AI Backend.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center w-full px-4 py-2.5 rounded-xl bg-[#7d36fa] hover:bg-[#6c2ee0] text-white text-xs font-semibold transition"
        >
          Enter Dashboard &rarr;
        </Link>
      </div>
    </div>
  );
}
