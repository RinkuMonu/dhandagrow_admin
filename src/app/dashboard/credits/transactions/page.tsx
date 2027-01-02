'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { PaginationBar } from '@/components/PaginationBar';
import {
  Coins,
  Search,
  CheckCircle2,
  X,
  Download,
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeft,
  ShieldCheck,
  Receipt,
  Zap
} from 'lucide-react';
import { CreditTransaction } from '@/lib/creditTransactions';

export default function CreditTransactionsPage() {
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [ledgerStats, setLedgerStats] = useState<{
    totalCount: number;
    totalAdded: number;
    totalConsumed: number;
    totalRevenue: number;
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  const [selectedTxnDetails, setSelectedTxnDetails] = useState<CreditTransaction | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, typeFilter, tierFilter]);

  const fetchCredits = useCallback(async () => {
    try {
      setLoading(true);
      const { cachedAdminFetch, prefetchAdminFetch } = await import('@/lib/adminFetch');
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(PAGE_SIZE),
      });
      if (typeFilter !== 'ALL') params.set('tx_type', typeFilter);
      if (tierFilter !== 'ALL') params.set('tier', tierFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);

      const data = await cachedAdminFetch<{
        transactions?: CreditTransaction[];
        total?: number;
        ledgerStats?: { totalCount: number; totalAdded: number; totalConsumed: number; totalRevenue: number };
      }>(`/api/admin/credits?${params.toString()}`, 30000);
      if (data && Array.isArray(data.transactions)) {
        setTransactions(data.transactions);
        const tot = typeof data.total === 'number' ? data.total : data.transactions.length;
        setTotalItems(tot);
        if (data.ledgerStats) setLedgerStats(data.ledgerStats);
        if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
          const nextParams = new URLSearchParams(params);
          nextParams.set('page', String(currentPage + 1));
          prefetchAdminFetch(`/api/admin/credits?${nextParams.toString()}`, 30000);
        }
      }
    } catch {
      // keep empty state
    } finally {
      setLoading(false);
    }
  }, [currentPage, typeFilter, tierFilter, debouncedSearch]);

  useEffect(() => {
    fetchCredits();
  }, [fetchCredits]);

  const filteredTransactions = transactions;

  const stats = useMemo(() => {
    if (ledgerStats) return ledgerStats;
    const totalAdded = transactions
      .filter((t) => t.credits > 0)
      .reduce((sum, t) => sum + t.credits, 0);
    const totalConsumed = transactions
      .filter((t) => t.credits < 0)
      .reduce((sum, t) => sum + Math.abs(t.credits), 0);
    const totalRevenue = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);
    return {
      totalCount: totalItems || transactions.length,
      totalAdded,
      totalConsumed,
      totalRevenue
    };
  }, [ledgerStats, transactions, totalItems]);

  const handleExportCSV = async () => {
    let exportRows = filteredTransactions;
    try {
      showToast('Preparing full credit ledger CSV...');
      const params = new URLSearchParams();
      if (typeFilter !== 'ALL') params.set('tx_type', typeFilter);
      if (tierFilter !== 'ALL') params.set('tier', tierFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);
      const qs = params.toString();
      const res = await fetch(`/api/admin/credits${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.transactions) && data.transactions.length > 0) {
          exportRows = data.transactions;
        }
      }
    } catch {
      // fallback to currently loaded rows
    }

    const headers = [
      'Transaction ID',
      'Merchant',
      'Email',
      'Business',
      'Tier',
      'Type',
      'Service',
      'Credits',
      'Amount (INR)',
      'Status',
      'Timestamp'
    ];
    const rows = exportRows.map((t) => [
      `"${t.id}"`,
      `"${t.merchantName.replace(/"/g, '""')}"`,
      `"${t.merchantEmail}"`,
      `"${t.businessName.replace(/"/g, '""')}"`,
      `"${t.businessTier}"`,
      `"${t.type}"`,
      `"${(t.serviceName || '').replace(/"/g, '""')}"`,
      t.credits,
      t.amount || 0,
      `"${t.status}"`,
      `"${t.timestamp}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `credit_transactions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${exportRows.length} credit transactions`);
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTransactions = transactions;

  return (
    <div className="space-y-5 sm:space-y-6 pb-12 w-full max-w-full min-w-0 overflow-x-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 px-4 py-3 rounded-xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-200 text-xs font-medium shadow-2xl flex items-center gap-2 backdrop-blur-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
            <Link href="/dashboard/credits" className="hover:text-purple-700 dark:hover:text-purple-300 transition flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>Credits Management</span>
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className="text-slate-900 dark:text-white font-medium">Credit Transactions</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight break-words">
            Credit Transactions Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete audit log of credit purchases, AI usages, refunds, and manual adjustments.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <Link
            href="/dashboard/credits"
            className="flex-1 sm:flex-initial justify-center px-3.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100/80 dark:bg-white/[0.04] hover:bg-slate-200/70 dark:hover:bg-white/[0.08] border border-slate-200/80 dark:border-white/10 transition flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Back to Overview</span>
          </Link>
          <button
            onClick={handleExportCSV}
            className="flex-1 sm:flex-initial justify-center px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#7d36fa] hover:bg-[#6c2ee0] border border-purple-500/40 shadow-lg shadow-purple-950/40 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#0c1329] border border-slate-200 dark:border-purple-500/30 shadow-[0_3px_14px_rgba(15,23,42,0.06)] dark:shadow-none p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>TOTAL TRANSACTIONS</span>
            <Receipt className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono">
            {stats.totalCount.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Recorded ledger entries</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0c1329] border border-slate-200 dark:border-emerald-500/30 shadow-[0_3px_14px_rgba(15,23,42,0.06)] dark:shadow-none p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>CREDITS ADDED</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono">
            +{stats.totalAdded.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Purchases, grants &amp; refunds</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0c1329] border border-slate-200 dark:border-cyan-500/30 shadow-[0_3px_14px_rgba(15,23,42,0.06)] dark:shadow-none p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>CREDITS CONSUMED</span>
            <ArrowDownRight className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-cyan-700 dark:text-cyan-300 font-mono">
            -{stats.totalConsumed.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">AI generations &amp; deductions</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0c1329] border border-slate-200 dark:border-amber-500/30 shadow-[0_3px_14px_rgba(15,23,42,0.06)] dark:shadow-none p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
            <span>TOP-UP REVENUE</span>
            <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 dark:text-white font-mono">
            ₹{stats.totalRevenue.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Direct credit pack sales</p>
        </div>
      </div>

      {/* Filters & Table Card */}
      <div className="rounded-2xl bg-white dark:bg-[#0c1329] border border-slate-200 dark:border-purple-500/25 p-4 sm:p-5 shadow-[0_6px_22px_rgba(15,23,42,0.07)] dark:shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-white/10">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, merchant, business, or service..."
              className="w-full bg-white dark:bg-[#080f22] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="flex-1 sm:flex-initial bg-white dark:bg-[#080f22] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Types</option>
              <option value="CREDITS_IN">Credits Added (+)</option>
              <option value="CREDITS_OUT">Credits Used (-)</option>
              <option value="Purchase">Purchase</option>
              <option value="Usage">Usage</option>
              <option value="AI Generation">AI Generation</option>
              <option value="Manual Grant">Manual Grant</option>
              <option value="Failed Job Refund">Failed Job Refund</option>
            </select>

            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="flex-1 sm:flex-initial bg-white dark:bg-[#080f22] border border-slate-200/80 dark:border-white/10 focus:border-purple-500 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Tiers</option>
              <option value="Starter">Starter</option>
              <option value="Pro">Pro</option>
              <option value="Growth">Growth</option>
              <option value="Enterprise">Enterprise</option>
            </select>
          </div>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-200/80 dark:divide-white/5 mt-3">
          {loading ? (
            <div className="py-10 text-center text-slate-500 dark:text-slate-400 text-xs">
              Loading credit transactions from SU_AI_Backend...
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="py-10 text-center text-slate-500 dark:text-slate-400 text-xs">
              No credit transactions found matching your filters.
            </div>
          ) : (
            paginatedTransactions.map((txn) => {
              const isAddition = txn.credits > 0;
              return (
                <div
                  key={txn.id}
                  onClick={() => setSelectedTxnDetails(txn)}
                  className="py-3.5 space-y-2 text-xs hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <img
                        src={txn.avatar}
                        alt={txn.merchantName}
                        className="w-8 h-8 rounded-full object-cover border border-purple-500/30 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-slate-900 dark:text-white font-semibold truncate">{txn.merchantName}</div>
                        <div className="text-slate-500 dark:text-slate-400 text-[11px] truncate">{txn.businessName}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className={`font-mono font-bold ${isAddition ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-300'}`}>
                        {isAddition ? `+${txn.credits.toLocaleString()}` : txn.credits.toLocaleString()} CR
                      </div>
                      {txn.amount ? (
                        <div className="text-[10.5px] font-mono text-slate-600 dark:text-slate-300">
                          ₹{txn.amount.toLocaleString('en-IN')}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="truncate max-w-[180px] text-slate-700 dark:text-slate-300">{txn.serviceName || txn.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                      isAddition
                        ? 'bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300'
                        : 'bg-blue-500/15 border border-blue-500/30 text-blue-700 dark:text-blue-300'
                    }`}>
                      {txn.type}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono text-purple-700 dark:text-purple-300 truncate max-w-[150px]">{txn.id}</span>
                    <span>{txn.timestamp}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Table (Desktop/Tablet >= md) */}
        <div className="hidden md:block overflow-x-auto lg:overflow-x-visible purple-scrollbar mt-4">
          <table className="w-full min-w-[740px] lg:min-w-0 lg:table-fixed text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-white/[0.02] text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[10px]">
                <th className="py-3 pl-3 pr-2 w-[104px] font-semibold whitespace-nowrap">Txn ID</th>
                <th className="py-3 px-2 font-semibold whitespace-nowrap">User &amp; Business</th>
                <th className="py-3 px-2 w-[104px] font-semibold whitespace-nowrap">Type</th>
                <th className="py-3 px-2 font-semibold whitespace-nowrap">Service</th>
                <th className="py-3 px-2 w-[64px] font-semibold whitespace-nowrap text-right">Credits</th>
                <th className="py-3 px-2 w-[64px] font-semibold whitespace-nowrap text-right">Amount</th>
                <th className="py-3 px-2 w-[96px] font-semibold whitespace-nowrap">Status</th>
                <th className="py-3 pl-2 pr-3 w-[126px] font-semibold whitespace-nowrap text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500 dark:text-slate-400 text-xs">
                    Loading credit transactions from SU_AI_Backend...
                  </td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500 dark:text-slate-400 text-xs">
                    No credit transactions found matching your filters.
                  </td>
                </tr>
              ) : (
                paginatedTransactions.map((txn) => {
                  const isAddition = txn.credits > 0;
                  return (
                    <tr
                      key={txn.id}
                      onClick={() => setSelectedTxnDetails(txn)}
                      className="hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                    >
                      <td className="py-3 pl-3 pr-2" title={txn.id}>
                        <span className="block truncate text-purple-700 dark:text-purple-300 font-mono text-[11px]">
                          {txn.id}
                        </span>
                      </td>
                      <td className="py-3 px-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={txn.avatar}
                            alt={txn.merchantName}
                            className="w-7 h-7 rounded-full object-cover border border-purple-500/30 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-slate-900 dark:text-white font-semibold text-xs truncate" title={txn.merchantName}>
                              {txn.merchantName}
                            </div>
                            <div className="text-slate-500 dark:text-slate-400 text-[11px] truncate" title={txn.businessName}>
                              {txn.businessName}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${
                            isAddition
                              ? 'bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300'
                              : 'bg-blue-500/15 border border-blue-500/30 text-blue-700 dark:text-blue-300'
                          }`}
                        >
                          {txn.type}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-slate-700 dark:text-slate-300 truncate" title={txn.serviceName || '—'}>
                        {txn.serviceName || '—'}
                      </td>
                      <td className="py-3 px-2 font-mono font-semibold text-right whitespace-nowrap">
                        <span className={isAddition ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-300'}>
                          {isAddition ? `+${txn.credits.toLocaleString()}` : txn.credits.toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-mono text-slate-900 dark:text-white text-right whitespace-nowrap">
                        {txn.amount ? `₹${txn.amount.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td className="py-3 px-2 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap ${
                            txn.status === 'Success' || txn.status === 'Completed'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                              : 'bg-blue-500/15 border border-blue-500/30 text-blue-700 dark:text-blue-300'
                          }`}
                        >
                          {txn.status}
                        </span>
                      </td>
                      <td className="py-3 pl-2 pr-3 text-right text-slate-500 dark:text-slate-400 text-[10.5px] whitespace-nowrap">
                        <span title={txn.timestamp} className="block truncate">{txn.timestamp}</span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 10-per-page Pagination Bar */}
        {!loading && (
          <PaginationBar
            currentPage={safePage}
            totalItems={totalItems}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
            itemLabel="transactions"
            variant="inline"
            className="border-slate-200/80 dark:border-white/[0.06] bg-slate-100/80 dark:bg-white/[0.01]"
          />
        )}
      </div>

      {/* Transaction Audit Detail Modal */}
      {selectedTxnDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-md"
          onClick={() => setSelectedTxnDetails(null)}
        >
          <div
            className="bg-white dark:bg-[#0B101D] max-w-lg w-full p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-purple-500/30 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b border-slate-200/80 dark:border-white/10">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white break-words leading-snug">
                  Credit Audit Record • {selectedTxnDetails.id}
                </h2>
              </div>
              <button
                onClick={() => setSelectedTxnDetails(null)}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-white/10 transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap justify-between gap-1.5 py-2 border-b border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Merchant</span>
                <span className="text-slate-900 dark:text-white break-words">{selectedTxnDetails.merchantName} ({selectedTxnDetails.businessName})</span>
              </div>
              <div className="flex flex-wrap justify-between gap-1.5 py-2 border-b border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Type</span>
                <span className="text-purple-700 dark:text-purple-300">{selectedTxnDetails.type}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-1.5 py-2 border-b border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Service / Description</span>
                <span className="text-slate-800 dark:text-slate-200 break-words">{selectedTxnDetails.serviceName || '—'}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-1.5 py-2 border-b border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Credits Delta</span>
                <span className={`font-mono font-bold ${selectedTxnDetails.credits > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                  {selectedTxnDetails.credits > 0 ? `+${selectedTxnDetails.credits.toLocaleString()}` : selectedTxnDetails.credits.toLocaleString()} CR
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-1.5 py-2 border-b border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Balance Transition</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {selectedTxnDetails.balanceBefore.toLocaleString()} → {selectedTxnDetails.balanceAfter.toLocaleString()} CR
                </span>
              </div>
              <div className="flex flex-wrap justify-between gap-1.5 py-2 border-b border-slate-200/80 dark:border-white/5">
                <span className="text-slate-500 dark:text-slate-400">Timestamp</span>
                <span className="text-slate-700 dark:text-slate-300">{selectedTxnDetails.timestamp}</span>
              </div>
              {selectedTxnDetails.adminActor && (
                <div className="flex justify-between py-2 border-b border-slate-200/80 dark:border-white/5">
                  <span className="text-slate-500 dark:text-slate-400">Actor</span>
                  <span className="text-purple-700 dark:text-purple-300">{selectedTxnDetails.adminActor}</span>
                </div>
              )}
              {selectedTxnDetails.reason && (
                <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1">Audit Note</div>
                  {selectedTxnDetails.reason}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedTxnDetails(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-purple-600 hover:bg-purple-500 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
