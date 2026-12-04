'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import {
  Headphones,
  Search,
  Filter,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  Sparkles,
  User,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  Send,
  MessageSquare,
  FileText,
  DollarSign,
  AlertCircle,
  ExternalLink,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  X,
  Building2,
  Phone,
  Mail,
  Check,
  History,
  Tag,
  ArrowRight,
  HelpCircle,
  Lock,
  Trash2,
  Eye,
  CheckCheck,
  Bot
} from 'lucide-react';

const SIGNATURE_GRADIENT = 'linear-gradient(90deg, #fc9a5d 0%, #f0449b 33%, #be32ff 66%, #7d36fa 100%)';

export interface InternalNote {
  id: string;
  author: string;
  authorRole: string;
  text: string;
  timestamp: string;
}

export interface ResolutionEvent {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  details: string;
  type: 'creation' | 'assignment' | 'note' | 'status_change' | 'refund' | 'reply';
}

export interface RefundDetails {
  amount: number;
  currency: string;
  transactionId: string;
  gateway: string;
  originalDate: string;
  status: 'Pending Approval' | 'Approved' | 'Rejected' | 'Processed';
  reason: string;
  approvedBy?: string;
}

export interface TicketMessageItem {
  id: string;
  sender: 'user' | 'agent';
  senderName: string;
  text: string;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
  deliveredAt?: string;
  readAt?: string;
  imageUrl?: string;
  imageName?: string;
}

export interface SupportTicket {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAvatar: string;
  businessName: string;
  businessTier: 'Enterprise' | 'Pro' | 'Growth' | 'Starter';
  category: 'Payment & Billing' | 'AI Generation Issue' | 'Refund Request' | 'Storefront & Domain' | 'General Complaint';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Pending Merchant' | 'Resolved' | 'Closed';
  subject: string;
  description: string;
  assignedTo: {
    name: string;
    role: string;
    avatar: string;
  } | null;
  refund?: RefundDetails;
  messages?: TicketMessageItem[];
  internalNotes: InternalNote[];
  resolutionHistory: ResolutionEvent[];
  slaDeadline: string;
  isSlaBreached: boolean;
  createdAt: string;
  lastActivity: string;
}

const SUPPORT_STAFF = [
  { name: 'Deepak Yadav', role: 'Lead Support Engineer', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80' },
  { name: 'Kratika Sharma', role: 'Billing & Ops Lead', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80' },
  { name: 'Vaishnavi Gupta', role: 'AI Model Specialist', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80' },
  { name: 'Amit Verma', role: 'Customer Success Manager', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80' },
];

const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-8901',
    customerName: 'Radhakishan Damani',
    customerEmail: 'support@dmartindia.com',
    customerPhone: '+91 98201 12345',
    customerAvatar: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100&auto=format&fit=crop&q=80',
    businessName: 'Dmart.Com',
    businessTier: 'Enterprise',
    category: 'Refund Request',
    priority: 'Critical',
    status: 'Open',
    subject: 'Double deduction on annual Pro subscription renewal via Razorpay',
    description: 'During our automatic annual enterprise subscription renewal, our corporate card was debited twice (₹19,999 x 2). Razorpay Txn: pay_Ox9821hskL92. Kindly refund the duplicate charge immediately back to the source account.',
    assignedTo: {
      name: 'Kratika Sharma',
      role: 'Billing & Ops Lead',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    },
    refund: {
      amount: 19999,
      currency: 'INR',
      transactionId: 'pay_Ox9821hskL92',
      gateway: 'Razorpay UPI/Card',
      originalDate: 'Today, 09:15 AM',
      status: 'Pending Approval',
      reason: 'Duplicate billing charge on automated renewal callback',
    },
    internalNotes: [
      {
        id: 'note-1',
        author: 'Kratika Sharma',
        authorRole: 'Billing & Ops Lead',
        text: 'Checked Razorpay dashboard. Double webhook was triggered due to gateway timeout. Second charge of ₹19,999 is verified duplicate and safe to refund.',
        timestamp: '10 mins ago',
      },
    ],
    resolutionHistory: [
      {
        id: 'hist-1',
        action: 'Ticket Created',
        actor: 'Radhakishan Damani',
        timestamp: 'Today, 09:30 AM',
        details: 'Merchant submitted urgent refund complaint via portal.',
        type: 'creation',
      },
      {
        id: 'hist-2',
        action: 'Assigned to Kratika Sharma',
        actor: 'Auto Dispatcher',
        timestamp: 'Today, 09:31 AM',
        details: 'Routing rule [Category: Refund Request] -> Assigned to Billing Lead.',
        type: 'assignment',
      },
      {
        id: 'hist-3',
        action: 'Staff Note Added',
        actor: 'Kratika Sharma',
        timestamp: 'Today, 09:45 AM',
        details: 'Verified duplicate charge on Razorpay portal.',
        type: 'note',
      },
    ],
    slaDeadline: 'In 45 mins',
    isSlaBreached: false,
    createdAt: 'Today, 09:30 AM',
    lastActivity: '10 mins ago',
  },
  {
    id: 'TKT-8902',
    customerName: 'Rajesh Patel',
    customerEmail: 'rajesh@surattextileshub.in',
    customerPhone: '+91 98250 88991',
    customerAvatar: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=100&auto=format&fit=crop&q=80',
    businessName: 'Surat Textiles Hub',
    businessTier: 'Pro',
    category: 'AI Generation Issue',
    priority: 'High',
    status: 'In Progress',
    subject: 'AI Model Photoshoot face distorted & saree zari pattern blurred',
    description: 'We uploaded 15 high-res bridal lehenga designs for the AI Studio model shoot. 8 out of 15 generated images have facial blur and the zari embroidery is smudged. 250 AI photoshoot credits were consumed.',
    assignedTo: {
      name: 'Vaishnavi Gupta',
      role: 'AI Model Specialist',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
    },
    internalNotes: [
      {
        id: 'note-2',
        author: 'Vaishnavi Gupta',
        authorRole: 'AI Model Specialist',
        text: 'The input images were 72dpi. Prompt calibration for intricate zari textures needs SDXL high-denoise pass. Re-running the generation queue with 4K upscaler and crediting 250 AI tokens back to merchant wallet.',
        timestamp: '25 mins ago',
      },
    ],
    resolutionHistory: [
      {
        id: 'hist-201',
        action: 'Ticket Created',
        actor: 'Rajesh Patel',
        timestamp: 'Yesterday, 06:15 PM',
        details: 'Merchant reported blurry outputs in AI Photoshoot Studio.',
        type: 'creation',
      },
      {
        id: 'hist-202',
        action: 'Status updated to In Progress',
        actor: 'Vaishnavi Gupta',
        timestamp: 'Today, 08:30 AM',
        details: 'AI Specialist picked up ticket for prompt calibration.',
        type: 'status_change',
      },
    ],
    slaDeadline: 'In 2 hours',
    isSlaBreached: false,
    createdAt: 'Yesterday, 06:15 PM',
    lastActivity: '25 mins ago',
  },
  {
    id: 'TKT-8903',
    customerName: 'Vikram Mehta',
    customerEmail: 'vikram@pxorafashion.com',
    customerPhone: '+91 98110 55432',
    customerAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    businessName: 'PXORA Jewels',
    businessTier: 'Enterprise',
    category: 'Storefront & Domain',
    priority: 'Critical',
    status: 'Open',
    subject: 'Custom domain SSL certificate handshake timeout on pxorafashion.com',
    description: 'Our custom domain pxorafashion.com shows "SSL_ERROR_HANDSHAKE_FAILURE" for users on mobile chrome. Cloudflare CNAME record has been updated 24 hours ago. Customers are abandoning carts!',
    assignedTo: {
      name: 'Deepak Yadav',
      role: 'Lead Support Engineer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    },
    internalNotes: [
      {
        id: 'note-3',
        author: 'Deepak Yadav',
        authorRole: 'Lead Support Engineer',
        text: 'Checking Let\'s Encrypt auto-renewal hook on AWS ALB. CAA records on GoDaddy DNS need verification. Sending manual Let\'s Encrypt challenge now.',
        timestamp: '5 mins ago',
      },
    ],
    resolutionHistory: [
      {
        id: 'hist-301',
        action: 'Ticket Created',
        actor: 'Vikram Mehta',
        timestamp: 'Today, 08:10 AM',
        details: 'Merchant submitted critical storefront access failure.',
        type: 'creation',
      },
      {
        id: 'hist-302',
        action: 'Assigned to Deepak Yadav',
        actor: 'Deepak Yadav',
        timestamp: 'Today, 08:20 AM',
        details: 'Self-assigned to investigate SSL cert validation.',
        type: 'assignment',
      },
    ],
    slaDeadline: 'BREACHED (30m)',
    isSlaBreached: true,
    createdAt: 'Today, 08:10 AM',
    lastActivity: '5 mins ago',
  },
  {
    id: 'TKT-8904',
    customerName: 'Suresh Agrawal',
    customerEmail: 'order@royalsweetsonline.com',
    customerPhone: '+91 97123 44556',
    customerAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&auto=format&fit=crop&q=80',
    businessName: 'Royal Sweets & Pure Ghee Mithai',
    businessTier: 'Growth',
    category: 'Refund Request',
    priority: 'High',
    status: 'In Progress',
    subject: 'Refund request for cancelled corporate festival sweet hampers',
    description: 'Client cancelled bulk festive order due to delayed logistics delivery window. Order ID #ORD-9844 was charged ₹12,500. Client demands full reversal to original bank account.',
    assignedTo: {
      name: 'Kratika Sharma',
      role: 'Billing & Ops Lead',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    },
    refund: {
      amount: 12500,
      currency: 'INR',
      transactionId: 'pay_Py7719qwZk10',
      gateway: 'HDFC NetBanking',
      originalDate: '15 Nov 2026',
      status: 'Pending Approval',
      reason: 'Corporate hamper shipment cancelled before dispatch',
    },
    internalNotes: [
      {
        id: 'note-4',
        author: 'Kratika Sharma',
        authorRole: 'Billing & Ops Lead',
        text: 'Confirmed with warehouse team that package was never dispatched. Eligible for full ₹12,500 refund minus gateway fee waived.',
        timestamp: '1 hour ago',
      },
    ],
    resolutionHistory: [
      {
        id: 'hist-401',
        action: 'Ticket Created',
        actor: 'Suresh Agrawal',
        timestamp: '15 Nov 2026, 04:30 PM',
        details: 'Refund request initiated with bank transfer receipts.',
        type: 'creation',
      },
    ],
    slaDeadline: 'In 3 hours',
    isSlaBreached: false,
    createdAt: '15 Nov 2026',
    lastActivity: '1 hour ago',
  },
  {
    id: 'TKT-8905',
    customerName: 'Neha Gupta',
    customerEmail: 'neha@urbanstep.com',
    customerPhone: '+91 99887 66554',
    customerAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    businessName: 'Urban Step Footwear',
    businessTier: 'Pro',
    category: 'Payment & Billing',
    priority: 'Medium',
    status: 'Pending Merchant',
    subject: 'Missing GST Tax Invoice with GSTIN for November subscription payment',
    description: 'We require input tax credit (ITC) for our ₹4,999 Pro plan payment. The auto-generated receipt does not mention our company GSTIN: 27AABCU9603R1ZM. Please re-issue signed tax invoice.',
    assignedTo: {
      name: 'Amit Verma',
      role: 'Customer Success Manager',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    },
    internalNotes: [
      {
        id: 'note-5',
        author: 'Amit Verma',
        authorRole: 'Customer Success Manager',
        text: 'Generated updated B2B invoice with GSTIN. Emailed PDF copy to accounts@urbanstep.com and awaiting their confirmation.',
        timestamp: '3 hours ago',
      },
    ],
    resolutionHistory: [
      {
        id: 'hist-501',
        action: 'Ticket Created',
        actor: 'Neha Gupta',
        timestamp: '14 Nov 2026',
        details: 'GST invoice request filed.',
        type: 'creation',
      },
      {
        id: 'hist-502',
        action: 'Replied to Merchant',
        actor: 'Amit Verma',
        timestamp: 'Today, 08:00 AM',
        details: 'Sent updated GST tax invoice. Waiting for merchant reply.',
        type: 'reply',
      },
    ],
    slaDeadline: 'In 6 hours',
    isSlaBreached: false,
    createdAt: '14 Nov 2026',
    lastActivity: '3 hours ago',
  },
  {
    id: 'TKT-8906',
    customerName: 'Amit Sharma',
    customerEmail: 'amit@modernlivinginteriors.in',
    customerPhone: '+91 98765 11223',
    customerAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    businessName: 'Modern Living Teak Furnishings',
    businessTier: 'Starter',
    category: 'General Complaint',
    priority: 'Low',
    status: 'Resolved',
    subject: 'Delayed WhatsApp notification webhook on new customer inquiries',
    description: 'New leads coming through our storefront contact form take up to 25 minutes to trigger the WhatsApp business notification on our manager\'s phone.',
    assignedTo: {
      name: 'Deepak Yadav',
      role: 'Lead Support Engineer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    },
    internalNotes: [
      {
        id: 'note-6',
        author: 'Deepak Yadav',
        authorRole: 'Lead Support Engineer',
        text: 'Identified bottleneck in WhatsApp Cloud API rate-limiting queue. Switched client to high-priority webhook route. Latency reduced to 1.2s.',
        timestamp: 'Yesterday',
      },
    ],
    resolutionHistory: [
      {
        id: 'hist-601',
        action: 'Ticket Created',
        actor: 'Amit Sharma',
        timestamp: '13 Nov 2026',
        details: 'WhatsApp notification lag reported.',
        type: 'creation',
      },
      {
        id: 'hist-602',
        action: 'Ticket Marked Resolved',
        actor: 'Deepak Yadav',
        timestamp: 'Yesterday, 05:40 PM',
        details: 'Verified webhook speed benchmark under 2 seconds.',
        type: 'status_change',
      },
    ],
    slaDeadline: 'Completed',
    isSlaBreached: false,
    createdAt: '13 Nov 2026',
    lastActivity: 'Yesterday',
  },
  {
    id: 'TKT-8907',
    customerName: 'Gaurav Khandelwal',
    customerEmail: 'gaurav@jaipurpottery.org',
    customerPhone: '+91 94140 33221',
    customerAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
    businessName: 'Jaipur Heritage Blue Pottery',
    businessTier: 'Growth',
    category: 'Refund Request',
    priority: 'High',
    status: 'Open',
    subject: 'Refund request for unused AI Video Ad Generation Package (₹5,951)',
    description: 'We purchased the 10-pack AI Video Ad bundle, but we found the templates did not suit traditional pottery ceramic firing videos. We have not consumed any video credits. Requesting full refund.',
    assignedTo: null,
    refund: {
      amount: 5951,
      currency: 'INR',
      transactionId: 'pay_Qz1198plTk44',
      gateway: 'Paytm UPI',
      originalDate: 'Today, 07:45 AM',
      status: 'Pending Approval',
      reason: '100% unused video ad package within 24-hr trial window',
    },
    internalNotes: [],
    resolutionHistory: [
      {
        id: 'hist-701',
        action: 'Ticket Created',
        actor: 'Gaurav Khandelwal',
        timestamp: 'Today, 07:50 AM',
        details: 'Refund request logged for unused video pack.',
        type: 'creation',
      },
    ],
    slaDeadline: 'In 1.5 hours',
    isSlaBreached: false,
    createdAt: 'Today, 07:50 AM',
    lastActivity: '2 hours ago',
  }
];

export default function SupportManagementPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  const formatSupportDate = (iso?: string) => {
    if (!iso) return 'Just now';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const mapBackendTicket = (t: any): SupportTicket => ({
    id: t.ticketNumber || t.id,
    customerName: t.customerName || 'Customer',
    customerEmail: t.customerEmail || '',
    customerPhone: t.customerPhone || '',
    customerAvatar: t.customerAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    businessName: t.businessName || 'DhandaGrow Merchant',
    businessTier: (t.businessTier as SupportTicket['businessTier']) || 'Starter',
    category: (t.category as SupportTicket['category']) || 'General Complaint',
    priority: (t.priority as SupportTicket['priority']) || 'Medium',
    status: (t.status as SupportTicket['status']) || 'Open',
    subject: t.subject || '',
    description: t.description || '',
    assignedTo: t.assignedTo || null,
    refund: t.refund || undefined,
    messages: Array.isArray(t.messages)
      ? t.messages.map((m: any) => ({
          id: m.id,
          sender: m.sender === 'agent' ? 'agent' : 'user',
          senderName: m.senderName || (m.sender === 'agent' ? 'Support Ops' : 'Customer'),
          text: m.text || '',
          timestamp: formatSupportDate(m.timestamp),
          status: m.status || 'sent',
          deliveredAt: m.deliveredAt,
          readAt: m.readAt,
          imageUrl: m.imageUrl || undefined,
          imageName: m.imageName || undefined,
        }))
      : [],
    internalNotes: Array.isArray(t.internalNotes)
      ? t.internalNotes.map((n: any) => ({ ...n, timestamp: formatSupportDate(n.timestamp) }))
      : [],
    resolutionHistory: Array.isArray(t.resolutionHistory)
      ? t.resolutionHistory.map((h: any) => ({ ...h, timestamp: formatSupportDate(h.timestamp) }))
      : [],
    slaDeadline: formatSupportDate(t.slaDeadline),
    isSlaBreached: Boolean(t.isSlaBreached),
    createdAt: formatSupportDate(t.createdAt),
    lastActivity: formatSupportDate(t.lastActivity),
  });

  const fetchAdminTickets = async () => {
    try {
      const res = await fetch('/api/admin/support', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const mapped = Array.isArray(data.tickets) ? data.tickets.map(mapBackendTicket) : [];
      setTickets(mapped);
      setSelectedTicket((prev) => (prev ? mapped.find((m: SupportTicket) => m.id === prev.id) || prev : null));
    } catch (err) {
      console.error('Failed to fetch support tickets:', err);
    }
  };

  useEffect(() => {
    fetchAdminTickets();
    const interval = setInterval(fetchAdminTickets, 8000);
    return () => clearInterval(interval);
  }, []);
  const [activeTab, setActiveTab] = useState<'All' | 'Refund Requests' | 'Payment & Billing' | 'AI Generation' | 'Storefront' | 'Complaints'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [agentFilter, setAgentFilter] = useState<string>('All');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Category Tabs Horizontal Scrolling & Middle Sliding Bar
  const categoryTabsRef = useRef<HTMLDivElement>(null);
  const [canScrollTabs, setCanScrollTabs] = useState(false);
  const [tabsScrollRatio, setTabsScrollRatio] = useState(0);

  const handleTabsScroll = () => {
    if (!categoryTabsRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = categoryTabsRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 1) {
      setCanScrollTabs(true);
      setTabsScrollRatio(Math.min(1, Math.max(0, scrollLeft / maxScroll)));
    } else {
      setCanScrollTabs(false);
      setTabsScrollRatio(0);
    }
  };

  useEffect(() => {
    handleTabsScroll();
    window.addEventListener('resize', handleTabsScroll);
    return () => window.removeEventListener('resize', handleTabsScroll);
  }, [tickets]);

  const slideTabsLeft = () => {
    if (categoryTabsRef.current) {
      categoryTabsRef.current.scrollBy({ left: -220, behavior: 'smooth' });
    }
  };

  const slideTabsRight = () => {
    if (categoryTabsRef.current) {
      categoryTabsRef.current.scrollBy({ left: 220, behavior: 'smooth' });
    }
  };

  // Modals & Active Selections
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [activeDrawerTab, setActiveDrawerTab] = useState<'conversation' | 'notes' | 'history'>('conversation');
  const [newStaffNote, setNewStaffNote] = useState('');
  const [merchantReplyText, setMerchantReplyText] = useState('');
  const [previewImage, setPreviewImage] = useState<{ url: string; name?: string } | null>(null);
  const lastAdminReadRef = useRef<string>('');

  useEffect(() => {
    if (!isDetailDrawerOpen || activeDrawerTab !== 'conversation' || !selectedTicket) return;
    const unreadUserMsgs = (selectedTicket.messages || []).filter(
      (m) => m.sender === 'user' && m.status !== 'read'
    );
    if (unreadUserMsgs.length === 0) return;

    const readKey = `${selectedTicket.id}:${unreadUserMsgs.map((m) => m.id).join(',')}`;
    if (lastAdminReadRef.current === readKey) return;
    lastAdminReadRef.current = readKey;

    fetch('/api/admin/support', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'read', ticketId: selectedTicket.id }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.id) {
          const updated = mapBackendTicket(data);
          setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
          setSelectedTicket((prev) => (prev?.id === updated.id ? updated : prev));
        }
      })
      .catch(() => {});
  }, [isDetailDrawerOpen, activeDrawerTab, selectedTicket]);
  
  // Refund Process Modal
  const [refundTicketToProcess, setRefundTicketToProcess] = useState<SupportTicket | null>(null);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);

  // New Ticket Creation Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTicketBusiness, setNewTicketBusiness] = useState('');
  const [newTicketCustomer, setNewTicketCustomer] = useState('');
  const [newTicketEmail, setNewTicketEmail] = useState('');
  const [newTicketPhone, setNewTicketPhone] = useState('');
  const [newTicketCategory, setNewTicketCategory] = useState<SupportTicket['category']>('Payment & Billing');
  const [newTicketPriority, setNewTicketPriority] = useState<SupportTicket['priority']>('High');
  const [newTicketSubject, setNewTicketSubject] = useState('');
  const [newTicketDesc, setNewTicketDesc] = useState('');
  const [newTicketRefundAmount, setNewTicketRefundAmount] = useState('');
  const [newTicketAssignedAgent, setNewTicketAssignedAgent] = useState('');

  // Quick Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // KPIs
  const totalActive = useMemo(() => tickets.filter(t => t.status !== 'Closed' && t.status !== 'Resolved').length, [tickets]);
  const criticalCount = useMemo(() => tickets.filter(t => (t.priority === 'Critical' || t.priority === 'High') && t.status !== 'Closed').length, [tickets]);
  const pendingRefunds = useMemo(() => tickets.filter(t => t.refund && t.refund.status === 'Pending Approval'), [tickets]);
  const pendingRefundTotal = useMemo(() => pendingRefunds.reduce((sum, t) => sum + (t.refund?.amount || 0), 0), [pendingRefunds]);
  const resolvedCount = useMemo(() => tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length, [tickets]);

  // Filtered Tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      // Tab filter
      if (activeTab === 'Refund Requests' && ticket.category !== 'Refund Request') return false;
      if (activeTab === 'Payment & Billing' && ticket.category !== 'Payment & Billing') return false;
      if (activeTab === 'AI Generation' && ticket.category !== 'AI Generation Issue') return false;
      if (activeTab === 'Storefront' && ticket.category !== 'Storefront & Domain') return false;
      if (activeTab === 'Complaints' && ticket.category !== 'General Complaint') return false;

      // Dropdown filters
      if (priorityFilter !== 'All' && ticket.priority !== priorityFilter) return false;
      if (statusFilter !== 'All' && ticket.status !== statusFilter) return false;
      if (agentFilter !== 'All') {
        if (agentFilter === 'Unassigned' && ticket.assignedTo !== null) return false;
        if (agentFilter !== 'Unassigned' && ticket.assignedTo?.name !== agentFilter) return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesId = ticket.id.toLowerCase().includes(q);
        const matchesName = ticket.customerName.toLowerCase().includes(q);
        const matchesBiz = ticket.businessName.toLowerCase().includes(q);
        const matchesSubj = ticket.subject.toLowerCase().includes(q);
        const matchesEmail = ticket.customerEmail.toLowerCase().includes(q);
        const matchesDesc = ticket.description.toLowerCase().includes(q);
        if (!matchesId && !matchesName && !matchesBiz && !matchesSubj && !matchesEmail && !matchesDesc) {
          return false;
        }
      }

      return true;
    });
  }, [tickets, activeTab, priorityFilter, statusFilter, agentFilter, searchQuery]);

  // Action: Add Internal Staff Note
  const handleAddInternalNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !newStaffNote.trim()) return;

    try {
      const res = await fetch('/api/admin/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'note',
          ticketId: selectedTicket.id,
          text: newStaffNote.trim(),
        }),
      });
      if (!res.ok) return;
      const updated = mapBackendTicket(await res.json());
      setTickets(prev => prev.map(t => t.id === updated.id ? updated : t));
      setSelectedTicket(updated);
      setNewStaffNote('');
      showToast(`Staff note recorded on ${updated.id}.`);
    } catch (err) {
      console.error('Failed to add staff note:', err);
    }
  };

  // Action: Reply to Merchant
  const handleSendMerchantReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !merchantReplyText.trim()) return;

    try {
      const res = await fetch('/api/admin/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reply',
          ticketId: selectedTicket.id,
          text: merchantReplyText.trim(),
          status: 'Pending Merchant',
        }),
      });
      if (!res.ok) return;
      const updated = mapBackendTicket(await res.json());
      setTickets(prev => prev.map(t => t.id === updated.id ? updated : t));
      setSelectedTicket(updated);
      setMerchantReplyText('');
      showToast(`Reply sent on ${updated.id} and saved to database.`);
    } catch (err) {
      console.error('Failed to send reply:', err);
    }
  };

  // Action: Change Status
  const handleUpdateStatus = async (ticketId: string, newStatus: SupportTicket['status']) => {
    try {
      const res = await fetch('/api/admin/support', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, status: newStatus }),
      });
      if (!res.ok) return;
      const updated = mapBackendTicket(await res.json());
      setTickets(prev => prev.map(t => t.id === ticketId ? updated : t));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket(updated);
      }
      showToast(`Ticket ${ticketId} status updated to "${newStatus}".`);
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  // Action: Assign Staff Agent
  const handleAssignAgent = async (ticketId: string, staffName: string) => {
    const staffMember = SUPPORT_STAFF.find(s => s.name === staffName) || null;
    try {
      const res = await fetch('/api/admin/support', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId,
          assignedTo: staffMember ? { name: staffMember.name, role: staffMember.role, avatar: staffMember.avatar } : null,
        }),
      });
      if (!res.ok) return;
      const updated = mapBackendTicket(await res.json());
      setTickets(prev => prev.map(t => t.id === ticketId ? updated : t));
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket(updated);
      }
      showToast(`Assigned ${ticketId} to ${staffName || 'Unassigned'}.`);
    } catch (err) {
      console.error('Failed to assign agent:', err);
    }
  };

  // Action: Process Refund (Approve / Reject)
  const handleProcessRefund = async (action: 'Approve' | 'Reject') => {
    if (!refundTicketToProcess || !refundTicketToProcess.refund) return;
    const isApproved = action === 'Approve';
    const newRefundStatus = isApproved ? 'Approved' : 'Rejected';

    try {
      const res = await fetch('/api/admin/support', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'refund',
          ticketId: refundTicketToProcess.id,
          status: newRefundStatus,
          note: isApproved
            ? `Refund of ₹${refundTicketToProcess.refund.amount.toLocaleString()} approved via admin panel.`
            : 'Refund request declined following review.',
        }),
      });
      if (!res.ok) return;
      const updated = mapBackendTicket(await res.json());
      setTickets(prev => prev.map(t => t.id === updated.id ? updated : t));
      if (selectedTicket?.id === updated.id) {
        setSelectedTicket(updated);
      }
      setIsRefundModalOpen(false);
      setRefundTicketToProcess(null);
      showToast(isApproved
        ? `✅ Refund of ₹${updated.refund?.amount.toLocaleString()} approved for ${updated.id}!`
        : `❌ Refund request rejected for ${updated.id}.`
      );
    } catch (err) {
      console.error('Failed to process refund:', err);
    }
  };

  // Action: Create New Ticket
  const handleCreateNewTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketSubject.trim() || !newTicketCustomer.trim() || !newTicketBusiness.trim()) return;

    const assignedStaff = SUPPORT_STAFF.find(s => s.name === newTicketAssignedAgent) || null;
    const isRefund = newTicketCategory === 'Refund Request';
    const refundAmt = parseFloat(newTicketRefundAmount) || 0;

    try {
      const res = await fetch('/api/admin/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: newTicketSubject.trim(),
          description: newTicketDesc.trim() || 'No description provided.',
          category: newTicketCategory,
          priority: newTicketPriority,
          businessName: newTicketBusiness.trim(),
          customerPhone: newTicketPhone.trim() || undefined,
          refund: isRefund && refundAmt > 0 ? {
            amount: refundAmt,
            currency: 'INR',
            transactionId: `pay_${Math.random().toString(36).substring(2, 12)}`,
            gateway: 'Razorpay UPI/Netbanking',
            reason: newTicketSubject.trim(),
          } : undefined,
        }),
      });
      if (!res.ok) return;
      let created = await res.json();
      if (assignedStaff && created?.ticketNumber) {
        const assignRes = await fetch('/api/admin/support', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ticketId: created.ticketNumber,
            assignedTo: { name: assignedStaff.name, role: assignedStaff.role, avatar: assignedStaff.avatar },
          }),
        });
        if (assignRes.ok) created = await assignRes.json();
      }
      const newTicket = mapBackendTicket(created);
      setTickets(prev => [newTicket, ...prev]);
      setIsCreateModalOpen(false);
      setNewTicketBusiness('');
      setNewTicketCustomer('');
      setNewTicketEmail('');
      setNewTicketPhone('');
      setNewTicketSubject('');
      setNewTicketDesc('');
      setNewTicketRefundAmount('');
      setNewTicketAssignedAgent('');
      showToast(`🎉 Ticket ${newTicket.id} successfully created!`);
    } catch (err) {
      console.error('Failed to create ticket:', err);
    }
  };

  // Action: Delete / Archive Ticket
  const handleDeleteTicket = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/support?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) return;
      setTickets(prev => prev.filter(t => t.id !== id));
      if (selectedTicket?.id === id) {
        setSelectedTicket(null);
        setIsDetailDrawerOpen(false);
      }
      showToast(`Ticket ${id} archived and removed.`);
    } catch (err) {
      console.error('Failed to delete ticket:', err);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 font-roboto">
      {/* Fullscreen Image Lightbox */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setPreviewImage(null)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewImage.url}
            alt={previewImage.name || 'Full size screenshot'}
            onClick={(e) => e.stopPropagation()}
            className="max-w-[95vw] max-h-[85vh] object-contain rounded-xl shadow-2xl border border-white/10"
          />
          {previewImage.name && (
            <p className="mt-3 text-xs text-slate-300">{previewImage.name}</p>
          )}
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0f1d3a] border border-purple-500/50 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span style={{ fontWeight: 300 }} className="font-light">{toastMessage}</span>
        </div>
      )}

      {/* Header Banner - Strict font-light (fontWeight: 300) per user specification */}
      <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-purple-950/40 via-[#0e172e] to-[#081226] border border-purple-500/30 px-6 sm:px-8 py-4 sm:py-5 shadow-[0_0_30px_rgba(125,54,250,0.15)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <span style={{ fontWeight: 300 }} className="text-slate-400 font-light !font-light">
                Customer Operations
              </span>
              <span className="text-slate-600">›</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] bg-purple-500/15 border border-purple-500/30 text-purple-300">
                <Headphones className="w-3 h-3 text-purple-400" />
                <span style={{ fontWeight: 300 }} className="font-light !font-light">HELP DESK & RESOLUTION HUB</span>
              </span>
            </div>
            
            <h1 
              style={{ fontWeight: 300 }} 
              className="text-2xl sm:text-3xl text-white font-light !font-light tracking-wide flex items-center gap-3"
            >
              Support & Customer Management
            </h1>
            
            <p 
              style={{ fontWeight: 300 }} 
              className="text-xs sm:text-sm text-slate-300 font-light !font-light max-w-2xl leading-relaxed"
            >
              Manage merchant complaints, AI generation bugs, payment & billing disputes, refund approvals, internal notes, and full resolution audit history in one centralized hub.
            </p>
          </div>

          {/* Action Button with 4-Color Gradient from Image 4 */}
          <div className="flex items-center gap-3 sm:self-center shrink-0">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              style={{ 
                background: SIGNATURE_GRADIENT,
                fontWeight: 300
              }}
              className="px-7 py-3.5 rounded-2xl text-white text-sm font-light !font-light hover:brightness-110 shadow-xl shadow-purple-500/30 flex items-center justify-center gap-2.5 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span style={{ fontWeight: 300 }} className="font-light !font-light">Create / Log Ticket</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards: Horizontally Expanded & Sleek Compact Height */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 w-full">
        {/* Card 1: Active Tickets */}
        <div className="rounded-2xl bg-[#0b1528] border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.12)] px-4 sm:px-4.5 py-2.5 sm:py-3 flex flex-col justify-between relative overflow-hidden transition hover:border-purple-500/60">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              ACTIVE TICKETS
            </span>
            <div className="w-7 h-7 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
              <Headphones className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span style={{ fontWeight: 300 }} className="text-xl sm:text-2xl text-white font-light !font-light">
              {totalActive}
            </span>
            <span className="text-[11px] text-purple-300 bg-purple-500/15 border border-purple-500/30 px-2 py-0.5 rounded-full whitespace-nowrap font-light">
              Open &amp; Queued
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
            <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="text-emerald-400 font-light" style={{ fontWeight: 300 }}>98.4% SLA adherence</span>
          </p>
        </div>

        {/* Card 2: Critical Escalations */}
        <div className="rounded-2xl bg-[#0b1528] border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.12)] px-4 sm:px-4.5 py-2.5 sm:py-3 flex flex-col justify-between relative overflow-hidden transition hover:border-purple-500/60">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              CRITICAL &amp; AI ISSUES
            </span>
            <div className="w-7 h-7 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
              <AlertCircle className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span style={{ fontWeight: 300 }} className="text-xl sm:text-2xl text-white font-light !font-light">
              {criticalCount}
            </span>
            <span className="text-[11px] text-rose-300 bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded-full whitespace-nowrap font-light">
              Escalated
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
            <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="text-amber-400 font-light" style={{ fontWeight: 300 }}>Requires Priority Action</span>
          </p>
        </div>

        {/* Card 3: Pending Refunds */}
        <div className="rounded-2xl bg-[#0b1528] border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.12)] px-4 sm:px-4.5 py-2.5 sm:py-3 flex flex-col justify-between relative overflow-hidden transition hover:border-purple-500/60">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              REFUND REQUESTS
            </span>
            <div className="w-7 h-7 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span style={{ fontWeight: 300 }} className="text-xl sm:text-2xl text-white font-light !font-light">
              ₹{pendingRefundTotal.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full whitespace-nowrap font-light">
              In Review
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
            <CreditCard className="w-3 h-3 text-amber-400 shrink-0" />
            <span className="text-amber-300 font-light" style={{ fontWeight: 300 }}>{pendingRefunds.length} awaiting approval</span>
          </p>
        </div>

        {/* Card 4: Avg Resolution Speed */}
        <div className="rounded-2xl bg-[#0b1528] border border-purple-500/40 shadow-[0_0_16px_rgba(125,54,250,0.12)] px-4 sm:px-4.5 py-2.5 sm:py-3 flex flex-col justify-between relative overflow-hidden transition hover:border-purple-500/60">
          <div className="flex items-center justify-between gap-2">
            <span style={{ fontWeight: 300 }} className="text-xs uppercase tracking-wider text-slate-300 font-light !font-light whitespace-nowrap">
              AVG. RESOLUTION SPEED
            </span>
            <div className="w-7 h-7 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span style={{ fontWeight: 300 }} className="text-xl sm:text-2xl text-white font-light !font-light">
              1.8 hrs
            </span>
            <span className="text-[11px] text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full whitespace-nowrap font-light">
              Target &lt; 4h
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400 flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis">
            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="text-emerald-400 font-light" style={{ fontWeight: 300 }}>{resolvedCount} tickets resolved</span>
          </p>
        </div>
      </div>

      {/* Control Bar: Filter Pills & Search with Sliding Bar, Dark Blue Buttons (#081226) & Purple Shade Borders */}
      <div className="bg-[#081226] p-5 sm:p-6 rounded-2xl border border-purple-500/40 space-y-4 shadow-[0_0_20px_rgba(125,54,250,0.15)]">
        {/* Category Tabs with enhanced spacing & smooth horizontal scroll */}
        <div 
          ref={categoryTabsRef}
          onScroll={handleTabsScroll}
          className="flex items-center gap-3 sm:gap-4 overflow-x-auto scroll-smooth scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden py-1"
        >
          {[
            { key: 'All', label: 'All Tickets', count: tickets.length },
            { key: 'Refund Requests', label: 'Refund Requests', count: tickets.filter(t => t.category === 'Refund Request').length },
            { key: 'Payment & Billing', label: 'Payment & Billing', count: tickets.filter(t => t.category === 'Payment & Billing').length },
            { key: 'AI Generation', label: 'AI & Photoshoot Bugs', count: tickets.filter(t => t.category === 'AI Generation Issue').length },
            { key: 'Storefront', label: 'Storefront & Domains', count: tickets.filter(t => t.category === 'Storefront & Domain').length },
            { key: 'Complaints', label: 'General Complaints', count: tickets.filter(t => t.category === 'General Complaint').length },
          ].map(tab => {
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                style={{
                  backgroundColor: '#081226',
                  fontWeight: 300
                }}
                className={`cursor-pointer shrink-0 px-4.5 py-2 rounded-xl text-xs font-light !font-light transition-all flex items-center gap-2.5 ${
                  isSelected
                    ? 'text-white border-2 border-purple-500 shadow-[0_0_16px_rgba(125,54,250,0.45)] ring-1 ring-purple-400/40'
                    : 'text-slate-300 hover:text-white border border-purple-500/40 hover:border-purple-500/70 shadow-[0_0_10px_rgba(125,54,250,0.12)] hover:bg-[#0c1a36]'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                  isSelected 
                    ? 'bg-purple-500/30 text-purple-200 border border-purple-400/50 font-medium' 
                    : 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                }`}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Middle Sliding Bar (Scroll / Slide bar with arrows matching Image 2/4/8) */}
        <div className="flex items-center gap-2 px-1 w-full select-none py-1">
          <button
            type="button"
            onClick={slideTabsLeft}
            title="Slide left"
            aria-label="Slide Left"
            className="w-4 h-4 flex items-center justify-center text-purple-400/70 hover:text-purple-300 transition-colors shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          
          <div
            className="flex-1 h-2 rounded-full bg-[#040915] border border-purple-500/30 relative cursor-pointer overflow-hidden"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              if (categoryTabsRef.current) {
                const maxScroll = categoryTabsRef.current.scrollWidth - categoryTabsRef.current.clientWidth;
                categoryTabsRef.current.scrollTo({ left: clickRatio * maxScroll, behavior: 'smooth' });
              }
            }}
          >
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{
                width: canScrollTabs ? `${Math.max(25, (categoryTabsRef.current ? categoryTabsRef.current.clientWidth / categoryTabsRef.current.scrollWidth : 0.4) * 100)}%` : '100%',
                marginLeft: canScrollTabs ? `${tabsScrollRatio * (100 - Math.max(25, (categoryTabsRef.current ? categoryTabsRef.current.clientWidth / categoryTabsRef.current.scrollWidth : 0.4) * 100))}%` : '0%',
                background: 'linear-gradient(90deg, #7d36fa 0%, #be32ff 50%, #7d36fa 100%)',
                boxShadow: '0 0 10px rgba(125,54,250,0.6)',
              }}
            />
          </div>

          <button
            type="button"
            onClick={slideTabsRight}
            title="Slide right"
            aria-label="Slide Right"
            className="w-4 h-4 flex items-center justify-center text-purple-400/70 hover:text-purple-300 transition-colors shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Search & Select Filters with enhanced spacing & purple shade borders */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search by Ticket ID, customer, business, subject..."
              style={{ fontWeight: 300 }}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#081226] border border-purple-500/40 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-blue-500/80 shadow-[0_0_10px_rgba(125,54,250,0.1)] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Dropdown Filters with Spacing and Purple Shade Border */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Priority Filter */}
            <div className="flex items-center gap-2 bg-[#081226] border border-purple-500/40 hover:border-purple-500/60 rounded-xl px-3.5 py-2 text-xs text-slate-300 shadow-[0_0_10px_rgba(125,54,250,0.1)] transition-colors">
              <span style={{ fontWeight: 300 }} className="text-purple-400 font-light">Priority:</span>
              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
                style={{ fontWeight: 300 }}
                className="bg-transparent text-white font-light !font-light text-xs focus:outline-none cursor-pointer"
              >
                <option value="All" className="bg-[#081226]">All Priorities</option>
                <option value="Critical" className="bg-[#081226]">Critical</option>
                <option value="High" className="bg-[#081226]">High</option>
                <option value="Medium" className="bg-[#081226]">Medium</option>
                <option value="Low" className="bg-[#081226]">Low</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2 bg-[#081226] border border-purple-500/40 hover:border-purple-500/60 rounded-xl px-3.5 py-2 text-xs text-slate-300 shadow-[0_0_10px_rgba(125,54,250,0.1)] transition-colors">
              <span style={{ fontWeight: 300 }} className="text-purple-400 font-light">Status:</span>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                style={{ fontWeight: 300 }}
                className="bg-transparent text-white font-light !font-light text-xs focus:outline-none cursor-pointer"
              >
                <option value="All" className="bg-[#081226]">All Statuses</option>
                <option value="Open" className="bg-[#081226]">Open</option>
                <option value="In Progress" className="bg-[#081226]">In Progress</option>
                <option value="Pending Merchant" className="bg-[#081226]">Pending Merchant</option>
                <option value="Resolved" className="bg-[#081226]">Resolved</option>
                <option value="Closed" className="bg-[#081226]">Closed</option>
              </select>
            </div>

            {/* Assigned Staff Filter */}
            <div className="flex items-center gap-2 bg-[#081226] border border-purple-500/40 hover:border-purple-500/60 rounded-xl px-3.5 py-2 text-xs text-slate-300 shadow-[0_0_10px_rgba(125,54,250,0.1)] transition-colors">
              <span style={{ fontWeight: 300 }} className="text-purple-400 font-light">Assigned:</span>
              <select
                value={agentFilter}
                onChange={e => setAgentFilter(e.target.value)}
                style={{ fontWeight: 300 }}
                className="bg-transparent text-white font-light !font-light text-xs focus:outline-none cursor-pointer"
              >
                <option value="All" className="bg-[#081226]">All Agents</option>
                {SUPPORT_STAFF.map(s => (
                  <option key={s.name} value={s.name} className="bg-[#081226]">{s.name}</option>
                ))}
                <option value="Unassigned" className="bg-[#081226]">Unassigned</option>
              </select>
            </div>

            {/* Reset Filter Button */}
            {(priorityFilter !== 'All' || statusFilter !== 'All' || agentFilter !== 'All' || searchQuery !== '') && (
              <button
                onClick={() => {
                  setPriorityFilter('All');
                  setStatusFilter('All');
                  setAgentFilter('All');
                  setSearchQuery('');
                }}
                style={{ fontWeight: 300 }}
                className="cursor-pointer text-xs text-purple-400 hover:text-purple-300 px-2 py-1 font-light !font-light underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tickets Table with #081226 Background from Image 2 */}
      <div className="bg-[#081226] rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto purple-scrollbar">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-[#081226] text-slate-400 uppercase tracking-wider text-[11px]">
                <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light !font-light">Ticket &amp; Merchant</th>
                <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light !font-light">Category &amp; Subject</th>
                <th style={{ fontWeight: 300 }} className="py-3.5 px-3 font-light !font-light">Priority &amp; SLA</th>
                <th style={{ fontWeight: 300 }} className="py-3.5 px-3 font-light !font-light">Refund / Value</th>
                <th style={{ fontWeight: 300 }} className="py-3.5 px-3 font-light !font-light">Status</th>
                <th style={{ fontWeight: 300 }} className="py-3.5 px-3 font-light !font-light">Assigned Agent</th>
                <th style={{ fontWeight: 300 }} className="py-3.5 px-4 font-light !font-light text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 font-light !font-light">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <HelpCircle className="w-8 h-8 text-slate-600" />
                      <span style={{ fontWeight: 300 }} className="text-sm">No support tickets found matching current filters.</span>
                      <button
                        onClick={() => {
                          setActiveTab('All');
                          setPriorityFilter('All');
                          setStatusFilter('All');
                          setAgentFilter('All');
                          setSearchQuery('');
                        }}
                        style={{ fontWeight: 300 }}
                        className="cursor-pointer text-xs text-purple-400 hover:text-purple-300 underline font-light"
                      >
                        Clear all filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTickets.map(ticket => {
                  const isRefund = ticket.category === 'Refund Request';
                  return (
                    <tr
                      key={ticket.id}
                      className="hover:bg-purple-900/10 transition-colors group"
                    >
                      {/* Column 1: Ticket ID & Customer */}
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span 
                              style={{ fontWeight: 300 }}
                              className="font-mono text-purple-300 font-light !font-light text-xs bg-purple-500/15 px-2 py-0.5 rounded border border-purple-500/30"
                            >
                              {ticket.id}
                            </span>
                            <span className="text-[10px] text-slate-400 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                              {ticket.businessTier}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 pt-0.5">
                            <div className="w-6 h-6 rounded-full overflow-hidden relative shrink-0 border border-purple-500/30">
                              <Image
                                src={ticket.customerAvatar}
                                alt={ticket.customerName}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p style={{ fontWeight: 300 }} className="text-white text-xs truncate font-light !font-light">
                                {ticket.businessName}
                              </p>
                              <p style={{ fontWeight: 300 }} className="text-slate-400 text-[11px] truncate font-light !font-light">
                                {ticket.customerName}
                              </p>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Column 2: Category & Subject */}
                      <td className="py-3 px-4 max-w-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border ${
                              ticket.category === 'Refund Request'
                                ? 'bg-pink-500/15 border-pink-500/30 text-pink-300'
                                : ticket.category === 'AI Generation Issue'
                                ? 'bg-purple-500/15 border-purple-500/30 text-purple-300'
                                : ticket.category === 'Payment & Billing'
                                ? 'bg-violet-500/15 border-violet-500/30 text-violet-300'
                                : ticket.category === 'Storefront & Domain'
                                ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300'
                                : 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                            }`}>
                              {ticket.category === 'Refund Request' && <CreditCard className="w-2.5 h-2.5" />}
                              {ticket.category === 'AI Generation Issue' && <Sparkles className="w-2.5 h-2.5" />}
                              {ticket.category === 'Payment & Billing' && <DollarSign className="w-2.5 h-2.5" />}
                              {ticket.category === 'Storefront & Domain' && <ExternalLink className="w-2.5 h-2.5" />}
                              <span style={{ fontWeight: 300 }} className="font-light">{ticket.category}</span>
                            </span>
                            <span className="text-[10px] text-slate-500 font-light">{ticket.createdAt}</span>
                          </div>
                          
                          <p 
                            style={{ fontWeight: 300 }} 
                            className="text-white text-xs font-light !font-light line-clamp-1 group-hover:text-purple-200 transition-colors"
                          >
                            {ticket.subject}
                          </p>

                          <p style={{ fontWeight: 300 }} className="text-slate-400 text-[11px] font-light !font-light line-clamp-1">
                            {ticket.description}
                          </p>
                        </div>
                      </td>

                      {/* Column 3: Priority & SLA */}
                      <td className="py-3 px-3">
                        <div className="space-y-1">
                          <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border ${
                            ticket.priority === 'Critical'
                              ? 'bg-rose-500/20 border-rose-500/40 text-rose-300 animate-pulse'
                              : ticket.priority === 'High'
                              ? 'bg-purple-500/20 border-purple-500/30 text-purple-300'
                              : ticket.priority === 'Medium'
                              ? 'bg-blue-500/15 border-blue-500/30 text-blue-300'
                              : 'bg-slate-700/40 border-slate-600/40 text-slate-300'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              ticket.priority === 'Critical' ? 'bg-rose-400' :
                              ticket.priority === 'High' ? 'bg-purple-400' :
                              ticket.priority === 'Medium' ? 'bg-blue-400' : 'bg-slate-400'
                            }`} />
                            <span style={{ fontWeight: 300 }} className="font-light">{ticket.priority}</span>
                          </span>

                          <div className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-500" />
                            <span style={{ fontWeight: 300 }} className={`font-light ${ticket.isSlaBreached ? 'text-rose-400 font-medium' : ''}`}>
                              {ticket.slaDeadline}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Column 4: Refund Amount / Details */}
                      <td className="py-3 px-3">
                        {isRefund && ticket.refund ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-1">
                              <span style={{ fontWeight: 300 }} className="text-white text-xs font-light !font-light">
                                ₹{ticket.refund.amount.toLocaleString('en-IN')}
                              </span>
                              <span className={`text-[9px] px-1.5 py-0.2 rounded border ${
                                ticket.refund.status === 'Approved'
                                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                                  : ticket.refund.status === 'Rejected'
                                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                                  : 'bg-purple-500/20 border-purple-500/40 text-purple-300'
                              }`}>
                                {ticket.refund.status}
                              </span>
                            </div>
                            <p style={{ fontWeight: 300 }} className="text-[10px] text-slate-400 truncate max-w-[130px] font-mono font-light">
                              {ticket.refund.transactionId}
                            </p>
                          </div>
                        ) : (
                          <span style={{ fontWeight: 300 }} className="text-slate-500 text-[11px] font-light">
                            Standard Issue
                          </span>
                        )}
                      </td>

                      {/* Column 5: Status */}
                      <td className="py-3 px-3">
                        <div className="relative inline-flex items-center">
                          <span className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full pointer-events-none ${
                            ticket.status === 'Open' ? 'bg-purple-400 animate-pulse' :
                            ticket.status === 'In Progress' ? 'bg-cyan-400 animate-pulse' :
                            ticket.status === 'Pending Merchant' ? 'bg-amber-400' :
                            ticket.status === 'Resolved' ? 'bg-emerald-400' : 'bg-slate-500'
                          }`} />
                          <select
                            value={ticket.status}
                            onChange={(e) => handleUpdateStatus(ticket.id, e.target.value as any)}
                            style={{ fontWeight: 300 }}
                            className={`appearance-none cursor-pointer pl-6 pr-6 py-1 rounded-full text-[11px] font-light !font-light border focus:outline-none transition-all ${
                              ticket.status === 'Open'
                                ? 'bg-purple-500/15 border-purple-500/40 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.15)]'
                                : ticket.status === 'In Progress'
                                ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.15)]'
                                : ticket.status === 'Pending Merchant'
                                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                                : ticket.status === 'Resolved'
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.15)]'
                                : 'bg-slate-800/80 border-slate-700/50 text-slate-400'
                            }`}
                          >
                            <option value="Open" className="bg-[#0b162c] text-purple-300">Open</option>
                            <option value="In Progress" className="bg-[#0b162c] text-cyan-300">In Progress</option>
                            <option value="Pending Merchant" className="bg-[#0b162c] text-amber-300">Pending Merchant</option>
                            <option value="Resolved" className="bg-[#0b162c] text-emerald-400">Resolved</option>
                            <option value="Closed" className="bg-[#0b162c] text-slate-400">Closed</option>
                          </select>
                          <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </td>

                      {/* Column 6: Assigned Agent */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          {ticket.assignedTo ? (
                            <>
                              <div className="w-5 h-5 rounded-full overflow-hidden relative shrink-0 border border-purple-400/40">
                                <Image
                                  src={ticket.assignedTo.avatar}
                                  alt={ticket.assignedTo.name}
                                  fill
                                  unoptimized
                                  className="object-cover"
                                />
                              </div>
                              <select
                                value={ticket.assignedTo.name}
                                onChange={(e) => handleAssignAgent(ticket.id, e.target.value)}
                                style={{ fontWeight: 300 }}
                                className="bg-transparent text-slate-200 text-[11px] font-light !font-light focus:outline-none cursor-pointer max-w-[110px] truncate"
                              >
                                {SUPPORT_STAFF.map(s => (
                                  <option key={s.name} value={s.name} className="bg-[#0b162c]">
                                    {s.name}
                                  </option>
                                ))}
                                <option value="" className="bg-[#0b162c]">Unassign</option>
                              </select>
                            </>
                          ) : (
                            <select
                              value=""
                              onChange={(e) => handleAssignAgent(ticket.id, e.target.value)}
                              style={{ fontWeight: 300 }}
                              className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[10px] rounded px-1.5 py-0.5 font-light !font-light focus:outline-none cursor-pointer"
                            >
                              <option value="" className="bg-[#0b162c]">+ Assign Agent</option>
                              {SUPPORT_STAFF.map(s => (
                                <option key={s.name} value={s.name} className="bg-[#0b162c]">
                                  {s.name}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </td>

                      {/* Column 7: Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick Process Refund Button */}
                          {isRefund && ticket.refund && ticket.refund.status === 'Pending Approval' && (
                            <button
                              onClick={() => {
                                setRefundTicketToProcess(ticket);
                                setIsRefundModalOpen(true);
                              }}
                              style={{ fontWeight: 300 }}
                              title="Process Refund Request"
                              className="cursor-pointer px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-[11px] font-light !font-light transition-all flex items-center gap-1 shadow-sm"
                            >
                              <CreditCard className="w-3 h-3" />
                              <span>Refund</span>
                            </button>
                          )}

                          {/* View Details / Drawer Button */}
                          <button
                            onClick={() => {
                              setSelectedTicket(ticket);
                              setIsDetailDrawerOpen(true);
                              setActiveDrawerTab('conversation');
                            }}
                            style={{ fontWeight: 300 }}
                            className="cursor-pointer px-2.5 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-200 text-[11px] font-light !font-light transition-all flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Details</span>
                          </button>

                          {/* Delete Ticket Button */}
                          <button
                            onClick={() => handleDeleteTicket(ticket.id)}
                            title="Delete / Archive Ticket"
                            className="cursor-pointer p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: Ticket Details, Internal Notes & Resolution History Drawer */}
      {isDetailDrawerOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/30 rounded-2xl sm:rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-white/10 flex items-start justify-between gap-4 bg-gradient-to-r from-purple-950/30 to-transparent">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-purple-300 text-xs bg-purple-500/20 px-2.5 py-0.5 rounded-full border border-purple-500/40">
                    {selectedTicket.id}
                  </span>
                  <span className="text-xs text-slate-300 font-light bg-white/5 px-2 py-0.5 rounded-full">
                    {selectedTicket.businessTier} Tier
                  </span>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full border ${
                    selectedTicket.status === 'Open' ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.2)]' :
                    selectedTicket.status === 'In Progress' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' :
                    selectedTicket.status === 'Pending Merchant' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                    selectedTicket.status === 'Resolved' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' :
                    'bg-slate-700/40 text-slate-400 border-slate-600/40'
                  }`}>
                    {selectedTicket.status}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${
                    selectedTicket.priority === 'Critical' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40' :
                    selectedTicket.priority === 'High' ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' :
                    'bg-slate-500/20 text-slate-300 border-slate-500/30'
                  }`}>
                    {selectedTicket.priority} Priority
                  </span>
                  <span className="text-xs text-slate-400 font-light flex items-center gap-1">
                    <Clock className="w-3 h-3" /> SLA: {selectedTicket.slaDeadline}
                  </span>
                </div>

                <h2 style={{ fontWeight: 300 }} className="text-lg sm:text-xl text-white font-light !font-light truncate">
                  {selectedTicket.subject}
                </h2>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1 text-slate-300 font-light">
                    <Building2 className="w-3.5 h-3.5 text-purple-400" />
                    {selectedTicket.businessName}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-light">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {selectedTicket.customerName}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-light">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {selectedTicket.customerEmail}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-light">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {selectedTicket.customerPhone}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setIsDetailDrawerOpen(false)}
                className="cursor-pointer p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Subnav Tabs */}
            <div className="px-6 border-b border-white/10 bg-[#081226] flex items-center gap-4 text-xs">
              <button
                onClick={() => setActiveDrawerTab('conversation')}
                style={{ fontWeight: 300 }}
                className={`py-3 font-light !font-light border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeDrawerTab === 'conversation'
                    ? 'border-purple-500 text-purple-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Issue &amp; Reply</span>
              </button>

              <button
                onClick={() => setActiveDrawerTab('notes')}
                style={{ fontWeight: 300 }}
                className={`py-3 font-light !font-light border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeDrawerTab === 'notes'
                    ? 'border-purple-500 text-purple-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Internal Notes ({selectedTicket.internalNotes.length})</span>
              </button>

              <button
                onClick={() => setActiveDrawerTab('history')}
                style={{ fontWeight: 300 }}
                className={`py-3 font-light !font-light border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeDrawerTab === 'history'
                    ? 'border-purple-500 text-purple-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Resolution History ({selectedTicket.resolutionHistory.length})</span>
              </button>
            </div>

            {/* Modal Body with Purple Scrollbar */}
            <div className="p-6 overflow-y-auto purple-scrollbar flex-1 space-y-6">
              {/* TAB 1: Issue & Reply */}
              {activeDrawerTab === 'conversation' && (
                <div className="space-y-6">
                  {/* Original Customer Message Box */}
                  <div className="bg-[#081226] border border-white/10 p-4 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-400">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span style={{ fontWeight: 300 }} className="text-white font-light">{selectedTicket.customerName} (Merchant)</span>
                      </span>
                      <span style={{ fontWeight: 300 }} className="font-light">{selectedTicket.createdAt}</span>
                    </div>
                    <p style={{ fontWeight: 300 }} className="text-slate-200 text-xs sm:text-sm font-light !font-light leading-relaxed whitespace-pre-wrap">
                      {selectedTicket.description}
                    </p>

                    {/* Refund Badge inside box if applicable */}
                    {selectedTicket.refund && (
                      <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span style={{ fontWeight: 300 }} className="text-xs text-amber-300 font-light block">
                            Attached Refund Request: ₹{selectedTicket.refund.amount.toLocaleString()} ({selectedTicket.refund.status})
                          </span>
                          <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-400 font-light">
                            Gateway: {selectedTicket.refund.gateway} • Txn ID: {selectedTicket.refund.transactionId}
                          </span>
                        </div>
                        {selectedTicket.refund.status === 'Pending Approval' && (
                          <button
                            onClick={() => {
                              setRefundTicketToProcess(selectedTicket);
                              setIsRefundModalOpen(true);
                            }}
                            style={{ fontWeight: 300 }}
                            className="cursor-pointer px-3 py-1.5 rounded-lg bg-amber-500 text-black text-xs font-light hover:bg-amber-400 transition-colors"
                          >
                            Review Refund
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Conversation Messages Thread */}
                  {selectedTicket.messages && selectedTicket.messages.length > 0 && (
                    <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                      {selectedTicket.messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-3 rounded-xl border text-xs sm:text-sm ${
                            msg.sender === 'agent'
                              ? 'bg-purple-500/10 border-purple-500/30 ml-6'
                              : 'bg-[#081226] border-white/10 mr-6'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                            <span className="text-white font-light">{msg.senderName}</span>
                            <span className="flex items-center gap-1.5">
                              <span>{msg.timestamp}</span>
                              {msg.sender === 'agent' && (
                                <span
                                  className="inline-flex items-center gap-0.5 text-[10px]"
                                  title={
                                    msg.status === 'read'
                                      ? 'Read by customer'
                                      : msg.status === 'delivered'
                                        ? 'Delivered to customer'
                                        : 'Sent'
                                  }
                                >
                                  {msg.status === 'read' ? (
                                    <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
                                  ) : msg.status === 'delivered' ? (
                                    <CheckCheck className="w-3.5 h-3.5 text-slate-400" />
                                  ) : (
                                    <Check className="w-3.5 h-3.5 text-slate-500" />
                                  )}
                                </span>
                              )}
                            </span>
                          </div>
                          <p className="text-slate-200 font-light whitespace-pre-wrap">{msg.text}</p>
                          {msg.imageUrl && (
                            <div className="mt-2">
                              <button
                                type="button"
                                onClick={() => setPreviewImage({ url: msg.imageUrl!, name: msg.imageName })}
                                className="inline-block cursor-pointer text-left"
                              >
                                <img
                                  src={msg.imageUrl}
                                  alt={msg.imageName || 'Attached screenshot'}
                                  className="max-h-56 rounded-lg border border-white/10 object-contain bg-black/30 hover:opacity-90 transition-opacity"
                                />
                              </button>
                              {msg.imageName && (
                                <p className="text-[11px] text-slate-400 mt-1">{msg.imageName}</p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Form to Merchant */}
                  <form onSubmit={handleSendMerchantReply} className="space-y-3">
                    <label style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light flex items-center gap-2">
                      <Send className="w-3.5 h-3.5 text-purple-400" />
                      <span>Send Official Reply / Resolution Update to Merchant:</span>
                    </label>
                    <textarea
                      value={merchantReplyText}
                      onChange={e => setMerchantReplyText(e.target.value)}
                      rows={3}
                      placeholder="Type official reply to merchant... (Dispatches instant Email & WhatsApp notification)"
                      style={{ fontWeight: 300 }}
                      className="w-full p-3 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors"
                    />
                    <div className="flex items-center justify-between">
                      <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-500 font-light">
                        Automatically changes status to &apos;Pending Merchant&apos;
                      </span>
                      <button
                        type="submit"
                        disabled={!merchantReplyText.trim()}
                        style={{ 
                          background: SIGNATURE_GRADIENT,
                          fontWeight: 300
                        }}
                        className="cursor-pointer px-4 py-2 rounded-xl text-white text-xs font-light !font-light flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Merchant Reply</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* TAB 2: Internal Staff Notes */}
              {activeDrawerTab === 'notes' && (
                <div className="space-y-6">
                  {/* Append Note Form */}
                  <form onSubmit={handleAddInternalNote} className="space-y-3 bg-[#081226] p-4 rounded-2xl border border-purple-500/20">
                    <div className="flex items-center justify-between text-xs text-purple-300">
                      <span className="flex items-center gap-1.5 font-light">
                        <Lock className="w-3.5 h-3.5 text-purple-400" />
                        <span style={{ fontWeight: 300 }}>Internal Staff Note (Confidential • Invisible to Merchant)</span>
                      </span>
                    </div>
                    <textarea
                      value={newStaffNote}
                      onChange={e => setNewStaffNote(e.target.value)}
                      rows={2}
                      placeholder="Add investigation findings, gateway logs, or coordination notes for colleagues..."
                      style={{ fontWeight: 300 }}
                      className="w-full p-3 rounded-xl bg-[#0b162c] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={!newStaffNote.trim()}
                        style={{ fontWeight: 300 }}
                        className="cursor-pointer px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-light !font-light disabled:opacity-50"
                      >
                        Add Staff Note
                      </button>
                    </div>
                  </form>

                  {/* List of Internal Notes */}
                  <div className="space-y-3">
                    {selectedTicket.internalNotes.length === 0 ? (
                      <div className="p-8 text-center text-slate-500 text-xs font-light">
                        No internal staff notes recorded yet for this ticket.
                      </div>
                    ) : (
                      selectedTicket.internalNotes.map(note => (
                        <div key={note.id} className="p-4 rounded-xl bg-[#081226] border border-white/5 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span style={{ fontWeight: 300 }} className="text-purple-300 font-light flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5" />
                              {note.author} <span className="text-slate-500">({note.authorRole})</span>
                            </span>
                            <span style={{ fontWeight: 300 }} className="text-slate-500 text-[11px] font-light">
                              {note.timestamp}
                            </span>
                          </div>
                          <p style={{ fontWeight: 300 }} className="text-slate-300 text-xs font-light !font-light leading-relaxed">
                            {note.text}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: Resolution History & Audit Log */}
              {activeDrawerTab === 'history' && (
                <div className="space-y-4">
                  <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-purple-500/30">
                    {selectedTicket.resolutionHistory.map((hist, idx) => (
                      <div key={hist.id || idx} className="relative group">
                        {/* Timeline Pin */}
                        <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-[#081226] border-2 border-purple-500 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                        </div>
                        <div className="bg-[#081226] p-3.5 rounded-xl border border-white/5 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span style={{ fontWeight: 300 }} className="text-white font-light flex items-center gap-1.5">
                              {hist.action}
                            </span>
                            <span style={{ fontWeight: 300 }} className="text-slate-500 text-[11px] font-light">
                              {hist.timestamp}
                            </span>
                          </div>
                          <p style={{ fontWeight: 300 }} className="text-slate-400 text-xs font-light !font-light">
                            {hist.details}
                          </p>
                          <div className="text-[10px] text-purple-400/80 font-light pt-0.5">
                            By: {hist.actor}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer Controls: Quick Actions */}
            <div className="p-4 sm:p-5 border-t border-white/10 bg-[#081226] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Assignee:</span>
                <select
                  value={selectedTicket.assignedTo?.name || ''}
                  onChange={e => handleAssignAgent(selectedTicket.id, e.target.value)}
                  style={{ fontWeight: 300 }}
                  className="bg-[#0b162c] border border-white/10 text-white rounded-lg px-2.5 py-1.5 font-light !font-light text-xs focus:outline-none"
                >
                  <option value="">Unassigned</option>
                  {SUPPORT_STAFF.map(s => (
                    <option key={s.name} value={s.name}>{s.name} ({s.role})</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleUpdateStatus(selectedTicket.id, 'In Progress')}
                  style={{ fontWeight: 300 }}
                  className="cursor-pointer px-3 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 border border-purple-500/30 font-light"
                >
                  Mark In Progress
                </button>

                <button
                  onClick={() => handleUpdateStatus(selectedTicket.id, 'Resolved')}
                  style={{ fontWeight: 300 }}
                  className="cursor-pointer px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/30 font-light flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark Resolved</span>
                </button>

                <button
                  onClick={() => setIsDetailDrawerOpen(false)}
                  style={{ fontWeight: 300 }}
                  className="cursor-pointer px-4 py-1.5 rounded-xl bg-white/10 text-white hover:bg-white/20 font-light"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Process Refund Request Modal */}
      {isRefundModalOpen && refundTicketToProcess && refundTicketToProcess.refund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-amber-500/40 rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-[0_0_50px_rgba(245,158,11,0.2)]">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 style={{ fontWeight: 300 }} className="text-lg text-white font-light !font-light">
                    Process Merchant Refund
                  </h3>
                  <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                    Ticket: {refundTicketToProcess.id} • {refundTicketToProcess.businessName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsRefundModalOpen(false);
                  setRefundTicketToProcess(null);
                }}
                className="cursor-pointer p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Refund Details Summary Card */}
            <div className="p-4 rounded-2xl bg-[#081226] border border-white/10 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-white/5">
                <span style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">Refund Amount:</span>
                <span style={{ fontWeight: 300 }} className="text-xl text-amber-300 font-light !font-light">
                  ₹{refundTicketToProcess.refund.amount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Gateway Reference:</span>
                <span style={{ fontWeight: 300 }} className="text-slate-200 font-mono font-light">
                  {refundTicketToProcess.refund.transactionId}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Payment Method:</span>
                <span style={{ fontWeight: 300 }} className="text-slate-200 font-light">
                  {refundTicketToProcess.refund.gateway}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span style={{ fontWeight: 300 }} className="text-slate-400 font-light">Customer / Merchant:</span>
                <span style={{ fontWeight: 300 }} className="text-slate-200 font-light">
                  {refundTicketToProcess.customerName}
                </span>
              </div>
              <div className="pt-2 border-t border-white/5">
                <span style={{ fontWeight: 300 }} className="text-[11px] text-slate-500 font-light block">Reason:</span>
                <p style={{ fontWeight: 300 }} className="text-xs text-slate-300 font-light italic">
                  &quot;{refundTicketToProcess.refund.reason}&quot;
                </p>
              </div>
            </div>

            {/* Gateway Reversal Notice */}
            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
              <span style={{ fontWeight: 300 }} className="font-light">
                Approving this refund will immediately reverse the amount via Razorpay API and notify the merchant via SMS &amp; Email.
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => handleProcessRefund('Reject')}
                style={{ fontWeight: 300 }}
                className="cursor-pointer px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-light !font-light transition-colors"
              >
                Reject Request
              </button>
              <button
                onClick={() => handleProcessRefund('Approve')}
                style={{ 
                  background: 'linear-gradient(90deg, #10b981 0%, #059669 100%)',
                  fontWeight: 300
                }}
                className="cursor-pointer px-5 py-2.5 rounded-xl text-white text-xs font-light !font-light shadow-lg shadow-emerald-500/20 hover:opacity-95 transition-all flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Approve &amp; Trigger Gateway Refund</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Create / Log New Ticket Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-[#0b1528] border border-purple-500/30 rounded-3xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Headphones className="w-4 h-4" />
                </div>
                <div>
                  <h3 style={{ fontWeight: 300 }} className="text-lg text-white font-light !font-light">
                    Create / Log Support Ticket
                  </h3>
                  <p style={{ fontWeight: 300 }} className="text-xs text-slate-400 font-light">
                    Log merchant complaints, AI issues, payment errors, or refund cases
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="cursor-pointer p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleCreateNewTicket} className="p-6 overflow-y-auto purple-scrollbar space-y-5 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {/* Business Name */}
                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Business / Store Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTicketBusiness}
                    onChange={e => setNewTicketBusiness(e.target.value)}
                    placeholder="e.g. Surat Sarees Emporium"
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>

                {/* Customer Contact Name */}
                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Customer / Merchant Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTicketCustomer}
                    onChange={e => setNewTicketCustomer(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {/* Email */}
                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newTicketEmail}
                    onChange={e => setNewTicketEmail(e.target.value)}
                    placeholder="merchant@example.com"
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={newTicketPhone}
                    onChange={e => setNewTicketPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {/* Category */}
                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Category *
                  </label>
                  <select
                    value={newTicketCategory}
                    onChange={e => setNewTicketCategory(e.target.value as any)}
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light !font-light focus:outline-none cursor-pointer"
                  >
                    <option value="Payment & Billing">Payment &amp; Billing</option>
                    <option value="Refund Request">Refund Request</option>
                    <option value="AI Generation Issue">AI Generation Issue</option>
                    <option value="Storefront & Domain">Storefront &amp; Domain</option>
                    <option value="General Complaint">General Complaint</option>
                  </select>
                </div>

                {/* Priority */}
                <div className="space-y-2">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                    Priority Level *
                  </label>
                  <select
                    value={newTicketPriority}
                    onChange={e => setNewTicketPriority(e.target.value as any)}
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light !font-light focus:outline-none cursor-pointer"
                  >
                    <option value="Critical">Critical (Immediate Escalation)</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              {/* If Refund Request: Refund Amount Input */}
              {newTicketCategory === 'Refund Request' && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2 animate-in fade-in">
                  <label style={{ fontWeight: 300 }} className="block text-xs text-amber-300 font-light flex items-center gap-1.5 mb-1.5">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Refund Amount Claimed (₹ INR) *</span>
                  </label>
                  <input
                    type="number"
                    value={newTicketRefundAmount}
                    onChange={e => setNewTicketRefundAmount(e.target.value)}
                    placeholder="e.g. 4999"
                    style={{ fontWeight: 300 }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              )}

              {/* Subject */}
              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                  Ticket Subject / Summary *
                </label>
                <input
                  type="text"
                  required
                  value={newTicketSubject}
                  onChange={e => setNewTicketSubject(e.target.value)}
                  placeholder="e.g. Double payment deduction on UPI renewal"
                  style={{ fontWeight: 300 }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              {/* Detailed Description */}
              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                  Detailed Issue Description
                </label>
                <textarea
                  rows={3}
                  value={newTicketDesc}
                  onChange={e => setNewTicketDesc(e.target.value)}
                  placeholder="Provide transaction IDs, error codes, prompt strings or customer concerns..."
                  style={{ fontWeight: 300 }}
                  className="w-full p-3.5 rounded-xl bg-[#081226] border border-white/10 text-white placeholder-slate-500 text-xs font-light !font-light focus:outline-none focus:border-purple-500 transition-colors leading-relaxed"
                />
              </div>

              {/* Assign Agent */}
              <div className="space-y-2">
                <label style={{ fontWeight: 300 }} className="block text-xs text-slate-300 font-light mb-1.5">
                  Assign Staff Specialist
                </label>
                <select
                  value={newTicketAssignedAgent}
                  onChange={e => setNewTicketAssignedAgent(e.target.value)}
                  style={{ fontWeight: 300 }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#081226] border border-white/10 text-white text-xs font-light !font-light focus:outline-none cursor-pointer"
                >
                  <option value="">Leave Unassigned (Queue for Dispatch)</option>
                  {SUPPORT_STAFF.map(s => (
                    <option key={s.name} value={s.name}>{s.name} — {s.role}</option>
                  ))}
                </select>
              </div>

              {/* Submit / Cancel */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  style={{ fontWeight: 300 }}
                  className="cursor-pointer px-4 py-2 rounded-xl bg-white/10 text-white hover:bg-white/20 text-xs font-light"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ 
                    background: SIGNATURE_GRADIENT,
                    fontWeight: 300
                  }}
                  className="cursor-pointer px-5 py-2 rounded-xl text-white text-xs font-light !font-light shadow-lg shadow-purple-500/20 hover:opacity-95 flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Ticket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
