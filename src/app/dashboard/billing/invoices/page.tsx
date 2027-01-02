'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { PaginationBar } from '@/components/PaginationBar';
import { cachedAdminFetch, peekAdminSnapshot, prefetchAdminFetch } from '@/lib/adminFetch';
import {
  FileText,
  Download,
  IndianRupee,
  CheckCircle2,
  Search,
  Filter,
  ShieldCheck,
  Receipt,
  Calendar
} from 'lucide-react';

interface InvoiceItem {
  id: string;
  invoiceNo: string;
  merchantName: string;
  businessName: string;
  plan: string;
  taxableAmount: number;
  gstAmount: number;
  totalAmount: number;
  date: string;
  status: 'PAID' | 'REFUNDED';
}

const INVOICE_LIST: InvoiceItem[] = [
  {
    id: 'INV-1',
    invoiceNo: 'INV-2026-0941',
    merchantName: 'Rahul Sharma',
    businessName: 'Sharma Sarees Hub',
    plan: 'Pro Plan Monthly',
    taxableAmount: 2541.53,
    gstAmount: 457.47,
    totalAmount: 2999,
    date: '17 Nov 2026',
    status: 'PAID'
  },
  {
    id: 'INV-2',
    invoiceNo: 'INV-2026-0940',
    merchantName: 'Priya Verma',
    businessName: 'Verma Handcrafts',
    plan: 'Basic Plan Monthly',
    taxableAmount: 677.12,
    gstAmount: 121.88,
    totalAmount: 799,
    date: '17 Nov 2026',
    status: 'PAID'
  },
  {
    id: 'INV-3',
    invoiceNo: 'INV-2026-0938',
    merchantName: 'Sneha Patel',
    businessName: 'Patel Jewelers',
    plan: 'Pro Plan Monthly',
    taxableAmount: 2541.53,
    gstAmount: 457.47,
    totalAmount: 2999,
    date: '16 Nov 2026',
    status: 'PAID'
  },
  {
    id: 'INV-4',
    invoiceNo: 'INV-2026-0937',
    merchantName: 'Vikram Roy',
    businessName: 'Roy Silks Emporium',
    plan: 'Enterprise Plan Annual',
    taxableAmount: 8473.73,
    gstAmount: 1525.27,
    totalAmount: 9999,
    date: '16 Nov 2026',
    status: 'PAID'
  }
];

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  const [loading, setLoading] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchInvoices = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(currentPage),
      limit: String(PAGE_SIZE),
    });
    const url = `/api/admin/billing/invoices?${params.toString()}`;
    const snap = peekAdminSnapshot<{ invoices?: InvoiceItem[]; total?: number }>(url, 5 * 60 * 1000);
    if (snap && Array.isArray(snap.invoices)) {
      setInvoices(snap.invoices);
      setTotalItems(typeof snap.total === 'number' ? snap.total : snap.invoices.length);
      setLoading(false);
    } else {
      setLoading(true);
    }

    try {
      const data = await cachedAdminFetch<{ invoices?: InvoiceItem[]; total?: number }>(
        url,
        30000
      );
      if (data && Array.isArray(data.invoices)) {
        setInvoices(data.invoices);
        const tot = typeof data.total === 'number' ? data.total : data.invoices.length;
        setTotalItems(tot);
        if (currentPage < Math.ceil(tot / PAGE_SIZE)) {
          prefetchAdminFetch(`/api/admin/billing/invoices?page=${currentPage + 1}&limit=${PAGE_SIZE}`, 30000);
        }
      }
    } catch {
      // keep empty state on network error
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const escapePdfText = (text: string) =>
    text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

  const buildInvoicePdfBlob = (inv: InvoiceItem): Blob => {
    const cgst = (inv.gstAmount / 2).toFixed(2);
    const sgst = (inv.gstAmount / 2).toFixed(2);

    const lines: Array<{ text: string; size: number; bold?: boolean; y: number }> = [
      { text: 'DHANDAGROW', size: 20, bold: true, y: 760 },
      { text: 'TAX INVOICE (18% GST)', size: 12, bold: true, y: 740 },
      { text: `Invoice No: ${inv.invoiceNo}`, size: 11, bold: true, y: 705 },
      { text: `Invoice Date: ${inv.date}`, size: 11, y: 688 },
      { text: `Payment Status: ${inv.status}`, size: 11, y: 671 },
      { text: '--------------------------------------------------------------------', size: 10, y: 650 },
      { text: 'Billed To:', size: 11, bold: true, y: 630 },
      { text: `Merchant Name: ${inv.merchantName}`, size: 11, y: 613 },
      { text: `Business Name: ${inv.businessName}`, size: 11, y: 596 },
      { text: '--------------------------------------------------------------------', size: 10, y: 575 },
      { text: 'Description & Tax Breakdown:', size: 11, bold: true, y: 555 },
      { text: `Plan: ${inv.plan}`, size: 11, y: 535 },
      { text: `Taxable Amount: Rs. ${inv.taxableAmount.toFixed(2)}`, size: 11, y: 515 },
      { text: `CGST (9%): Rs. ${cgst}`, size: 11, y: 498 },
      { text: `SGST (9%): Rs. ${sgst}`, size: 11, y: 481 },
      { text: `Total GST (18%): Rs. ${inv.gstAmount.toFixed(2)}`, size: 11, y: 464 },
      { text: '--------------------------------------------------------------------', size: 10, y: 444 },
      { text: `Grand Total: Rs. ${inv.totalAmount.toFixed(2)}`, size: 14, bold: true, y: 422 },
      { text: '--------------------------------------------------------------------', size: 10, y: 402 },
      { text: 'This is a computer-generated GST invoice for B2B Input Tax Credit.', size: 9, y: 375 }
    ];

    const streamOps = lines
      .map((l) => {
        const font = l.bold ? '/F2' : '/F1';
        return `BT ${font} ${l.size} Tf 50 ${l.y} Td (${escapePdfText(l.text)}) Tj ET`;
      })
      .join('\n');

    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
      `4 0 obj\n<< /Length ${streamOps.length} >>\nstream\n${streamOps}\nendstream\nendobj\n`,
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n'
    ];

    let pdf = '%PDF-1.4\n';
    const offsets: number[] = [0];
    for (const obj of objects) {
      offsets.push(pdf.length);
      pdf += obj;
    }

    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    return new Blob([pdf], { type: 'application/pdf' });
  };

  const handleDownloadInvoicePDF = (inv: InvoiceItem) => {
    const blob = buildInvoicePdfBlob(inv);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${inv.invoiceNo}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Downloaded invoice ${inv.invoiceNo}.pdf`);
  };

  const handleExportGSTR1CSV = async () => {
    let exportInvoices = invoices;
    try {
      showToast('Preparing full GSTR-1 CSV export...');
      const res = await fetch('/api/admin/billing/invoices', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.invoices) && data.invoices.length > 0) {
          exportInvoices = data.invoices;
        }
      }
    } catch {
      // fallback to currently loaded invoices
    }

    const headers = [
      'GSTIN / UIN',
      'Invoice Number',
      'Invoice Date',
      'Invoice Value (INR)',
      'Place Of Supply',
      'Reverse Charge',
      'Invoice Type',
      'Rate (%)',
      'Taxable Value (INR)',
      'Integrated Tax (IGST)',
      'Central Tax (CGST)',
      'State Tax (SGST)',
      'Merchant Name',
      'Business Name',
      'Plan'
    ];

    const rows = exportInvoices.map(inv => {
      const cgst = inv.gstAmount / 2;
      const sgst = inv.gstAmount / 2;
      return [
        '"24AAACD1234F1Z8"',
        `"${inv.invoiceNo}"`,
        `"${inv.date}"`,
        inv.totalAmount,
        '"24-Gujarat"',
        '"N"',
        '"Regular"',
        18,
        inv.taxableAmount,
        0,
        cgst,
        sgst,
        `"${inv.merchantName.replace(/"/g, '""')}"`,
        `"${inv.businessName.replace(/"/g, '""')}"`,
        `"${inv.plan}"`
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `GSTR1_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded GSTR-1 CSV for ${exportInvoices.length} invoices`);
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedInvoices = invoices;

  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100 pt-2 sm:pt-3 lg:pt-3 px-1 sm:px-3 lg:px-4 pb-14 font-normal space-y-4 sm:space-y-5 min-w-0">
      
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex items-center gap-3 px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl bg-white dark:bg-[#081226] border border-purple-500/80 shadow-[0_0_25px_rgba(125,54,250,0.4)] text-slate-900 dark:text-white text-xs font-medium animate-in slide-in-from-bottom duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="break-words">{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/dashboard/billing" className="hover:text-purple-700 dark:hover:text-purple-300 transition">Payment &amp; Billing</Link>
        <span>›</span>
        <span className="text-slate-900 dark:text-white font-medium">Invoices &amp; Receipts</span>
      </div>

      {/* GST Compliance Header Card */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-purple-50/80 via-white to-slate-50 dark:from-[#200f49] dark:via-[#1a0f3d] dark:to-[#081226] border border-slate-200 dark:border-purple-500/35 p-4 sm:p-6 shadow-[0_4px_18px_rgba(15,23,42,0.06)] dark:shadow-[0_0_35px_rgba(125,54,250,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/15 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
              GSTIN: 24AAACD1234F1Z8
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/15 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30">
              SAC Code: 998314
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl text-slate-900 dark:text-white font-bold tracking-tight break-words">Tax Invoices &amp; Receipts</h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-normal">
            Automated Indian 18% GST invoices (9% CGST + 9% SGST / 18% IGST) with B2B Input Tax Credit.
          </p>
        </div>

        <button
          onClick={handleExportGSTR1CSV}
          className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg shadow-purple-500/25 dark:shadow-purple-600/30 flex items-center gap-2 cursor-pointer shrink-0 transition-all hover:scale-[1.02]"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Export GSTR-1 CSV</span>
        </button>
      </div>

      {/* Invoices List / Table */}
      <div className="bg-white dark:bg-[#0c152b] rounded-2xl border border-slate-200 dark:border-purple-500/30 overflow-hidden shadow-[0_6px_22px_rgba(15,23,42,0.07)] dark:shadow-[0_0_25px_rgba(125,54,250,0.12)] min-w-0">
        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-200/80 dark:divide-purple-500/10">
          {loading ? (
            <div className="py-10 px-4 text-center text-slate-500 dark:text-slate-400 text-xs">
              Loading GST invoices from SU_AI_Backend...
            </div>
          ) : invoices.length === 0 ? (
            <div className="py-10 px-4 text-center text-slate-500 dark:text-slate-400 text-xs">
              No invoices found.
            </div>
          ) : paginatedInvoices.map((inv) => (
            <div key={inv.id} className="p-4 space-y-2.5 text-xs">
              <div className="flex items-start justify-between gap-2 min-w-0">
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-purple-700 dark:text-purple-300 block truncate">
                    {inv.invoiceNo}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">{inv.date}</span>
                </div>
                <span className="font-mono font-bold text-sm text-slate-900 dark:text-white shrink-0">
                  ₹{inv.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="min-w-0">
                <div className="text-slate-900 dark:text-white font-semibold truncate">{inv.merchantName}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{inv.businessName}</div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="text-[11px] text-slate-600 dark:text-slate-300 min-w-0">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{inv.plan}</span>
                  <span className="block text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    Taxable ₹{inv.taxableAmount.toLocaleString('en-IN')} + GST ₹{inv.gstAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <button
                  onClick={() => handleDownloadInvoicePDF(inv)}
                  className="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100/80 dark:bg-purple-500/15 dark:hover:bg-purple-500/25 border border-purple-200/80 dark:border-purple-500/30 text-purple-700 dark:text-purple-300 font-semibold text-[11px] transition-all inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto lg:overflow-x-visible purple-scrollbar">
          <table className="w-full min-w-[860px] lg:min-w-0 lg:table-fixed text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-purple-500/20 bg-slate-50/90 dark:bg-[#081024] text-slate-600 dark:text-slate-400 uppercase text-[10px] sm:text-[11px] tracking-wider">
                <th className="py-3.5 pl-4 pr-2.5 w-[150px] font-semibold whitespace-nowrap">Invoice &amp; Date</th>
                <th className="py-3.5 px-2.5 font-semibold whitespace-nowrap">Billed Merchant</th>
                <th className="py-3.5 px-2.5 w-[200px] font-semibold whitespace-nowrap">Plan</th>
                <th className="py-3.5 px-2.5 w-[92px] font-semibold whitespace-nowrap text-right">Taxable</th>
                <th className="py-3.5 px-2.5 w-[88px] font-semibold whitespace-nowrap text-right">GST (18%)</th>
                <th className="py-3.5 px-2.5 w-[98px] font-semibold whitespace-nowrap text-right">Total Paid</th>
                <th className="py-3.5 pl-3 pr-4 w-[124px] font-semibold whitespace-nowrap text-center">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-purple-500/10">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 dark:text-slate-400 font-normal">
                    Loading GST invoices from SU_AI_Backend...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500 dark:text-slate-400 font-normal">
                    No invoices found.
                  </td>
                </tr>
              ) : paginatedInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-purple-500/[0.04] transition-colors">
                  <td className="py-3.5 pl-4 pr-2.5 whitespace-nowrap">
                    <span title={inv.invoiceNo} className="font-mono font-semibold text-purple-700 dark:text-purple-300 block truncate">
                      {inv.invoiceNo}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-sans mt-0.5">{inv.date}</span>
                  </td>
                  <td className="py-3.5 px-2.5">
                    <span className="text-slate-900 dark:text-white font-semibold block truncate" title={inv.merchantName}>{inv.merchantName}</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate mt-0.5" title={inv.businessName}>{inv.businessName}</span>
                  </td>
                  <td className="py-3.5 px-2.5 text-slate-700 dark:text-slate-300 font-medium">
                    <span className="block leading-snug whitespace-normal break-words" title={inv.plan}>{inv.plan}</span>
                  </td>
                  <td className="py-3.5 px-2.5 font-mono text-slate-800 dark:text-slate-200 text-right whitespace-nowrap">
                    ₹{inv.taxableAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-2.5 font-mono font-medium text-purple-700 dark:text-purple-300 text-right whitespace-nowrap">
                    ₹{inv.gstAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-2.5 font-mono font-bold text-slate-900 dark:text-white text-right whitespace-nowrap">
                    ₹{inv.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 pl-3 pr-4 text-center whitespace-nowrap">
                    <button
                      onClick={() => handleDownloadInvoicePDF(inv)}
                      className="px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100/80 dark:bg-purple-500/15 dark:hover:bg-purple-500/25 border border-purple-200/80 dark:border-purple-500/30 text-purple-700 dark:text-purple-300 font-semibold text-[11px] transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </td>
                </tr>
              ))}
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
            itemLabel="invoices"
            variant="inline"
            className="border-slate-200/80 dark:border-white/[0.06] bg-slate-100/80 dark:bg-white/[0.01]"
          />
        )}
      </div>

    </div>
  );
}
