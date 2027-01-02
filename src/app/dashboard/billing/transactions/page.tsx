'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { PaginationBar } from '@/components/PaginationBar';
import { cachedAdminFetch, peekAdminSnapshot, prefetchAdminFetch } from '@/lib/adminFetch';
import {
  CreditCard,
  IndianRupee,
  Search,
  Filter,
  CheckCircle2,
  X,
  RotateCcw,
  AlertCircle,
  Download,
  Calendar,
  Home,
  Receipt,
  FileText,
  Settings,
  ChevronRight,
  ShieldCheck,
  Zap,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

export interface CashfreeTransaction {
  id: string;
  orderId: string;
  cfPaymentId: string;
  timestamp: string;
  merchantName: string;
  merchantEmail: string;
  businessName: string;
  businessTier: 'Starter' | 'Growth' | 'Enterprise';
  avatar: string;
  planOrItem: string;
  amount: number;
  gatewayFee: number;
  netPayout: number;
  paymentMethod: 'UPI' | 'Card' | 'Netbanking' | 'AutoPay Debit';
  methodDetail: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING' | 'REFUNDED';
  bankRefNumber?: string;
  invoiceNumber: string;
}

const ALL_TRANSACTIONS: CashfreeTransaction[] = [
  {
    id: 'TXN-CF-9041',
    orderId: 'ORD-DG-2026-9041',
    cfPaymentId: 'cf_pay_91823901',
    timestamp: '17 Nov 2026, 10:30 AM',
    merchantName: 'Rahul Sharma',
    merchantEmail: 'rahul.s@sharmasarees.in',
    businessName: 'Sharma Sarees Hub',
    businessTier: 'Growth',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Pro Plan Monthly Subscription',
    amount: 2999,
    gatewayFee: 53.98,
    netPayout: 2945.02,
    paymentMethod: 'UPI',
    methodDetail: 'Google Pay UPI Intent (okhdfcbank)',
    status: 'SUCCESS',
    bankRefNumber: 'UPI/2026/9182391028',
    invoiceNumber: 'INV-2026-0941'
  },
  {
    id: 'TXN-CF-9040',
    orderId: 'ORD-DG-2026-9040',
    cfPaymentId: 'cf_pay_91823880',
    timestamp: '17 Nov 2026, 09:15 AM',
    merchantName: 'Priya Verma',
    merchantEmail: 'priya@vermacrafts.com',
    businessName: 'Verma Handcrafts',
    businessTier: 'Starter',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Basic Plan Monthly Subscription',
    amount: 799,
    gatewayFee: 14.38,
    netPayout: 784.62,
    paymentMethod: 'UPI',
    methodDetail: 'PhonePe UPI QR',
    status: 'SUCCESS',
    bankRefNumber: 'UPI/2026/9182391012',
    invoiceNumber: 'INV-2026-0940'
  },
  {
    id: 'TXN-CF-9039',
    orderId: 'ORD-DG-2026-9039',
    cfPaymentId: 'cf_pay_91823742',
    timestamp: '17 Nov 2026, 08:45 AM',
    merchantName: 'Aman Singh',
    merchantEmail: 'aman@singhorganics.in',
    businessName: 'Singh Organics',
    businessTier: 'Enterprise',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Business Plan Quarterly',
    amount: 4999,
    gatewayFee: 89.98,
    netPayout: 4909.02,
    paymentMethod: 'Netbanking',
    methodDetail: 'HDFC Corporate NetBanking',
    status: 'PENDING',
    bankRefNumber: 'INB/HDFC/912839',
    invoiceNumber: 'INV-2026-0939'
  },
  {
    id: 'TXN-CF-9038',
    orderId: 'ORD-DG-2026-9038',
    cfPaymentId: 'cf_pay_91823610',
    timestamp: '16 Nov 2026, 06:20 PM',
    merchantName: 'Sneha Patel',
    merchantEmail: 'sneha@pateljewels.com',
    businessName: 'Patel Jewelers',
    businessTier: 'Growth',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Pro Plan Monthly Subscription',
    amount: 2999,
    gatewayFee: 53.98,
    netPayout: 2945.02,
    paymentMethod: 'AutoPay Debit',
    methodDetail: 'ICICI Bank e-Mandate Auto-Debit',
    status: 'SUCCESS',
    bankRefNumber: 'ACH/ICICI/891230',
    invoiceNumber: 'INV-2026-0938'
  },
  {
    id: 'TXN-CF-9037',
    orderId: 'ORD-DG-2026-9037',
    cfPaymentId: 'cf_pay_91823502',
    timestamp: '16 Nov 2026, 03:10 PM',
    merchantName: 'Vikram Roy',
    merchantEmail: 'vikram@roysilks.in',
    businessName: 'Roy Silks Emporium',
    businessTier: 'Enterprise',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Enterprise Plan Annual',
    amount: 9999,
    gatewayFee: 179.98,
    netPayout: 9819.02,
    paymentMethod: 'Card',
    methodDetail: 'Visa Business Platinum **** 4129',
    status: 'SUCCESS',
    bankRefNumber: 'PG/VISA/912093',
    invoiceNumber: 'INV-2026-0937'
  },
  {
    id: 'TXN-CF-9036',
    orderId: 'ORD-DG-2026-9036',
    cfPaymentId: 'cf_pay_91823419',
    timestamp: '16 Nov 2026, 11:05 AM',
    merchantName: 'Sunita Rao',
    merchantEmail: 'sunita@mumbaizayka.com',
    businessName: 'Mumbai Zayka Co.',
    businessTier: 'Starter',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
    planOrItem: 'Basic Plan Monthly',
    amount: 799,
    gatewayFee: 0,
    netPayout: 0,
    paymentMethod: 'UPI',
    methodDetail: 'Paytm UPI QR',
    status: 'FAILED',
    bankRefNumber: 'N/A',
    invoiceNumber: 'INV-FAILED-0936'
  }
];

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<CashfreeTransaction[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [methodFilter, setMethodFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  const [selectedTxnDetails, setSelectedTxnDetails] = useState<CashfreeTransaction | null>(null);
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
  }, [statusFilter, methodFilter, debouncedSearch]);

  const fetchTransactions = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(currentPage),
      limit: String(PAGE_SIZE),
    });
    if (statusFilter !== 'All') params.set('status', statusFilter);
    if (methodFilter !== 'All') params.set('method', methodFilter);
    if (debouncedSearch) params.set('search', debouncedSearch);

    const url = `/api/admin/billing/transactions?${params.toString()}`;
    const snap = peekAdminSnapshot<{ transactions?: CashfreeTransaction[]; total?: number }>(url, 5 * 60 * 1000);
    if (snap && Array.isArray(snap.transactions)) {
      setTransactions(snap.transactions);
      setTotalItems(typeof snap.total === 'number' ? snap.total : snap.transactions.length);
      setLoading(false);
    } else {
      setLoading(true);
    }

    try {
      const data = await cachedAdminFetch<{ transactions?: CashfreeTransaction[]; total?: number }>(
        url,
        30000
      );
      if (data && Array.isArray(data.transactions)) {
        setTransactions(data.transactions);
        const tot = typeof data.total === 'number' ? data.total : data.transactions.length;
        setTotalItems(tot);
        if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
          const nextParams = new URLSearchParams(params);
          nextParams.set('page', String(currentPage + 1));
          prefetchAdminFetch(`/api/admin/billing/transactions?${nextParams.toString()}`, 30000);
        }
      }
    } catch {
      // keep empty state on network error
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, methodFilter, debouncedSearch]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleExportCSV = async () => {
    let exportRows = filtered.length > 0 ? filtered : transactions;
    try {
      showToast('Preparing full CSV export...');
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (methodFilter !== 'All') params.set('method', methodFilter);
      if (debouncedSearch) params.set('search', debouncedSearch);
      const qs = params.toString();
      const res = await fetch(`/api/admin/billing/transactions${qs ? `?${qs}` : ''}`, { cache: 'no-store' });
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
      'Order ID',
      'Cashfree Payment ID',
      'Date & Time',
      'Merchant Name',
      'Merchant Email',
      'Business Name',
      'Business Tier',
      'Plan / Item',
      'Amount (INR)',
      'Gateway Fee (INR)',
      'Net Payout (INR)',
      'Payment Method',
      'Method Detail',
      'Status',
      'Bank Ref Number',
      'Invoice Number'
    ];

    const rows = exportRows.map(t => [
      `"${t.orderId}"`,
      `"${t.cfPaymentId}"`,
      `"${t.timestamp}"`,
      `"${t.merchantName.replace(/"/g, '""')}"`,
      `"${t.merchantEmail}"`,
      `"${t.businessName.replace(/"/g, '""')}"`,
      `"${t.businessTier}"`,
      `"${t.planOrItem.replace(/"/g, '""')}"`,
      t.amount,
      t.gatewayFee,
      t.netPayout,
      `"${t.paymentMethod}"`,
      `"${t.methodDetail.replace(/"/g, '""')}"`,
      `"${t.status}"`,
      `"${t.bankRefNumber || 'N/A'}"`,
      `"${t.invoiceNumber}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `DhandaGrow_Transactions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${exportRows.length} transactions as CSV`);
  };

  const filtered = transactions;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTransactions = transactions;

  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100 pt-2 sm:pt-3 lg:pt-3 px-1 sm:px-3 lg:px-4 pb-14 font-normal space-y-4 sm:space-y-5 min-w-0">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl bg-white dark:bg-[#081226] border border-purple-500/80 shadow-[0_0_25px_rgba(125,54,250,0.4)] text-slate-900 dark:text-white text-xs font-normal animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb Navigation Bar */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-normal">
        <Link href="/dashboard/billing" className="hover:text-purple-700 dark:hover:text-purple-300 transition">Payment &amp; Billing</Link>
        <span>›</span>
        <span className="text-slate-900 dark:text-white font-medium">Transactions</span>
      </div>

      {/* Header Banner */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-purple-50/80 via-white to-slate-50 dark:from-[#200f49] dark:via-[#1a0f3d] dark:to-[#081226] border border-slate-200 dark:border-purple-500/35 p-4 sm:p-6 shadow-[0_4px_18px_rgba(15,23,42,0.06)] dark:shadow-[0_0_35px_rgba(125,54,250,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] sm:text-xs bg-purple-500/15 border border-purple-500/30 text-purple-700 dark:text-purple-300 mb-2 font-normal max-w-full">
            <Receipt className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            <span className="font-normal truncate">Cashfree Payment Gateway Integration</span>
          </div>
          <h1
            className="text-xl sm:text-3xl text-slate-900 dark:text-white font-bold tracking-wide break-words"
          >
            Payment Transactions Ledger
          </h1>
          <p className="text-xs text-slate-700 dark:text-slate-300 mt-1 font-normal">
            Real-time status of UPI Intent, NetBanking, Debit/Credit Cards and AutoPay debits.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          style={{ background: SIGNATURE_GRADIENT }}
          className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl text-white text-xs font-semibold shadow-lg shadow-purple-600/30 flex items-center gap-2 cursor-pointer shrink-0 hover:opacity-95 transition-opacity"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span className="font-normal">Export All Transactions</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="bg-white dark:bg-[#0c152b] border border-purple-500/30 p-3.5 sm:p-4 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-[0_0_20px_rgba(125,54,250,0.1)]">
        {/* Search */}
        <div className="relative flex-1 md:max-w-md min-w-0">
          <Search className="w-4 h-4 text-purple-600 dark:text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order ID, CF ID, customer, business..."
            className="w-full pl-10 pr-9 py-2 rounded-xl bg-white dark:bg-[#081226] border border-purple-500/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-normal focus:outline-none focus:border-purple-400"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dropdown Filters */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <div className="flex-1 sm:flex-initial flex items-center gap-2 bg-white dark:bg-[#081226] border border-purple-500/40 rounded-xl px-3 py-2 text-xs min-w-[140px]">
            <span className="text-purple-600 dark:text-purple-400 font-normal shrink-0">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-transparent text-slate-900 dark:text-white text-xs font-normal focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-white dark:bg-[#081226]">All Statuses</option>
              <option value="SUCCESS" className="bg-white dark:bg-[#081226]">Success</option>
              <option value="PENDING" className="bg-white dark:bg-[#081226]">Pending</option>
              <option value="FAILED" className="bg-white dark:bg-[#081226]">Failed</option>
            </select>
          </div>

          <div className="flex-1 sm:flex-initial flex items-center gap-2 bg-white dark:bg-[#081226] border border-purple-500/40 rounded-xl px-3 py-2 text-xs min-w-[140px]">
            <span className="text-purple-600 dark:text-purple-400 font-normal shrink-0">Method:</span>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="w-full bg-transparent text-slate-900 dark:text-white text-xs font-normal focus:outline-none cursor-pointer"
            >
              <option value="All" className="bg-white dark:bg-[#081226]">All Methods</option>
              <option value="UPI" className="bg-white dark:bg-[#081226]">UPI</option>
              <option value="Card" className="bg-white dark:bg-[#081226]">Card</option>
              <option value="AutoPay Debit" className="bg-white dark:bg-[#081226]">AutoPay Debit</option>
              <option value="Netbanking" className="bg-white dark:bg-[#081226]">NetBanking</option>
            </select>
          </div>
        </div>
      </div>

      {/* Transactions List / Table */}
      <div className="bg-white dark:bg-[#0c152b] rounded-2xl border border-purple-500/30 overflow-hidden shadow-[0_0_25px_rgba(125,54,250,0.12)] min-w-0">
        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-200/80 dark:divide-purple-500/10">
          {loading ? (
            <div className="py-10 px-4 text-center text-slate-500 dark:text-slate-400 text-xs">
              Loading transactions from SU_AI_Backend...
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 px-4 text-center text-slate-500 dark:text-slate-400 text-xs">
              No matching transactions found.
            </div>
          ) : paginatedTransactions.map((txn) => {
            const isSuccess = txn.status === 'SUCCESS';
            const isPending = txn.status === 'PENDING';
            return (
              <div
                key={txn.id}
                onClick={() => setSelectedTxnDetails(txn)}
                className="p-4 space-y-2.5 text-xs hover:bg-purple-500/[0.04] transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-purple-500/15 dark:bg-purple-900/40 relative shrink-0 border border-purple-500/30">
                      <Image src={txn.avatar} alt={txn.merchantName} fill sizes="32px" className="object-cover" unoptimized />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-slate-900 dark:text-white font-semibold truncate">{txn.merchantName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{txn.businessName}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-bold text-slate-900 dark:text-white">₹{txn.amount.toLocaleString('en-IN')}</div>
                    <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-semibold inline-block mt-0.5 ${
                      isSuccess ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30' : isPending ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                    }`}>
                      {txn.status}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono text-purple-700 dark:text-purple-300 truncate max-w-[180px]">{txn.orderId}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30 font-medium">
                    {txn.paymentMethod}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="truncate max-w-[200px]">{txn.planOrItem}</span>
                  <span className="text-[10px]">{txn.timestamp}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden md:block overflow-x-auto lg:overflow-x-visible purple-scrollbar">
          <table className="w-full min-w-[840px] lg:min-w-0 lg:table-fixed text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-purple-500/20 bg-slate-50/90 dark:bg-[#081024] text-slate-600 dark:text-slate-400 uppercase text-[11px] tracking-wider font-semibold">
                <th className="py-3 pl-4 pr-2 w-[158px] font-semibold whitespace-nowrap">Order &amp; CF Ref</th>
                <th className="py-3 px-2.5 font-semibold whitespace-nowrap">Merchant &amp; Business</th>
                <th className="py-3 px-2.5 w-[185px] font-semibold whitespace-nowrap">Plan / Item</th>
                <th className="py-3 px-2 w-[92px] font-semibold whitespace-nowrap">Method</th>
                <th className="py-3 px-2 w-[82px] font-semibold whitespace-nowrap">Amount</th>
                <th className="py-3 px-2 w-[92px] font-semibold whitespace-nowrap">Status</th>
                <th className="py-3 pl-2 pr-4 w-[82px] font-semibold text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-purple-500/10">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 dark:text-slate-400 font-normal">
                    Loading transactions from SU_AI_Backend...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 dark:text-slate-400 font-normal">
                    No matching transactions found.
                  </td>
                </tr>
              ) : paginatedTransactions.map((txn) => {
                const isSuccess = txn.status === 'SUCCESS';
                const isPending = txn.status === 'PENDING';
                return (
                  <tr key={txn.id} className="hover:bg-purple-500/[0.04] transition-colors cursor-pointer" onClick={() => setSelectedTxnDetails(txn)}>
                    <td className="py-3.5 pl-4 pr-2 font-mono text-purple-700 dark:text-purple-300 font-medium">
                      <span title={txn.orderId} className="block truncate">{txn.orderId}</span>
                      <span title={txn.timestamp} className="block text-[10.5px] text-slate-500 font-sans font-normal truncate">{txn.timestamp}</span>
                    </td>
                    <td className="py-3.5 px-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-full overflow-hidden bg-purple-500/15 dark:bg-purple-900/40 relative shrink-0 border border-purple-500/30">
                          <Image src={txn.avatar} alt={txn.merchantName} fill sizes="28px" className="object-cover" unoptimized />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span title={txn.merchantName} className="text-slate-900 dark:text-white font-semibold block leading-tight truncate">{txn.merchantName}</span>
                          <span title={txn.businessName} className="text-[10px] text-slate-500 dark:text-slate-400 font-normal block truncate">{txn.businessName}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-2.5 text-slate-700 dark:text-slate-300 font-medium">
                      <span title={txn.planOrItem} className="block leading-snug whitespace-normal break-words">{txn.planOrItem}</span>
                    </td>
                    <td className="py-3.5 px-2 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30 font-medium inline-block max-w-full truncate">
                        {txn.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3.5 px-2 font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      ₹{txn.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-2 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold inline-block ${
                        isSuccess ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30' : isPending ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30' : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
                      }`}>
                        {txn.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-2 pr-4 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTxnDetails(txn);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-700 dark:text-purple-300 text-[11px] transition-all font-medium cursor-pointer"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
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

      {/* Inspect Modal */}
      {selectedTxnDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-50 dark:bg-[#0b1528] border border-purple-500/35 rounded-2xl sm:rounded-3xl w-full max-w-md p-4 sm:p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-200/80 dark:border-white/10">
              <h2 className="text-sm sm:text-base text-slate-900 dark:text-white font-medium flex items-start sm:items-center gap-2 min-w-0">
                <Receipt className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5 sm:mt-0" />
                <span className="break-words leading-snug">Transaction Audit • {selectedTxnDetails.orderId}</span>
              </h2>
              <button onClick={() => setSelectedTxnDetails(null)} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-slate-500">Order ID:</span>
                <span className="font-mono text-purple-700 dark:text-purple-300 break-all">{selectedTxnDetails.orderId}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-slate-500">Cashfree Payment ID:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200 break-all">{selectedTxnDetails.cfPaymentId}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-slate-500">Customer:</span>
                <span className="text-slate-900 dark:text-white break-all">{selectedTxnDetails.merchantName} ({selectedTxnDetails.merchantEmail})</span>
              </div>
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-slate-500">Plan:</span>
                <span className="text-slate-800 dark:text-slate-200">{selectedTxnDetails.planOrItem}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-slate-500">Amount:</span>
                <span className="text-slate-900 dark:text-white font-bold font-mono">₹{selectedTxnDetails.amount.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-1.5">
                <span className="text-slate-500">Net Payout:</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-mono">₹{selectedTxnDetails.netPayout.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex justify-end pt-5">
              <button
                onClick={() => setSelectedTxnDetails(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-100/80 dark:bg-white/10 hover:bg-slate-100/80 dark:hover:bg-white/20 text-slate-900 dark:text-white text-xs"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
