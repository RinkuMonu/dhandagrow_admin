import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-[#081226] text-slate-900 dark:text-white flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-4 bg-white dark:bg-[#0b162c] p-8 rounded-2xl border border-slate-200 dark:border-white/10 shadow-xl dark:shadow-2xl">
        <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30">
          404 - Not Found
        </span>
        <h1 className="text-2xl font-bold tracking-tight">Page Not Found</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          The requested admin page or resource could not be found.
        </p>
        <div className="pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] transition"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

