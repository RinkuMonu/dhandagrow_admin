'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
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
  ArrowDownRight,
  ShieldCheck,
  RefreshCw,
  Send,
  Layers,
  Check,
  ChevronDown,
  X,
  RotateCcw,
  Flame,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lock,
  Building2,
  Mail,
  Phone,
  FileText,
  MessageSquare,
  History,
  Tag,
  ArrowRight,
  Trash2,
  Eye,
  CheckCheck,
  Bot,
  MoreVertical,
  Star,
  Calendar,
  Home,
  Store,
  Paperclip,
  Link2,
  List,
  Code2,
  Zap,
} from 'lucide-react';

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

export interface SupportTicket {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAvatar: string;
  businessName?: string;
  businessTier?: 'Enterprise' | 'Pro' | 'Growth' | 'Starter';
  category: 'Payment & Billing' | 'AI Integration' | 'Inquiry' | 'AI Tools' | 'Feature Request' | 'Refund' | 'Account' | 'Storefront & Domain' | 'General Complaint' | 'Refund Request' | 'AI Generation Issue';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Pending Merchant' | 'Resolved' | 'Closed';
  subject: string;
  subjectDetail?: string;
  description: string;
  assignedTo: {
    name: string;
    role: string;
    avatar: string;
  } | null;
  refund?: RefundDetails;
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

const PRESET_CUSTOMERS = [
  {
    storeName: 'Royal Silks Store',
    customerName: 'Ramesh Patel',
    email: 'merchant@domain.com',
    phone: '+91 98000 00000',
  },
  {
    storeName: 'Sharma Sarees Hub',
    customerName: 'Priya Sharma',
    email: 'priya@email.com',
    phone: '+91 98201 12345',
  },
  {
    storeName: 'Mehta Electronics',
    customerName: 'Nakul Mehta',
    email: 'nakul@email.com',
    phone: '+91 98250 88991',
  },
  {
    storeName: 'Khan Boutiques',
    customerName: 'Aisha Khan',
    email: 'aisha@email.com',
    phone: '+91 99887 66554',
  },
  {
    storeName: 'Kumar Traders',
    customerName: 'Amit Kumar',
    email: 'amit@email.com',
    phone: '+91 98110 55432',
  },
  {
    storeName: 'Verma Handcrafts',
    customerName: 'Sneha Verma',
    email: 'sneha@email.com',
    phone: '+91 98765 44321',
  },
  {
    storeName: 'Gupta Organics',
    customerName: 'Neha Gupta',
    email: 'neha@email.com',
    phone: '+91 99887 66554',
  },
];

const CATEGORY_OPTIONS: SupportTicket['category'][] = [
  'Payment & Billing',
  'AI Integration',
  'Inquiry',
  'AI Tools',
  'Feature Request',
  'Refund Request',
  'Account',
  'Storefront & Domain',
  'General Complaint',
];

const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: 'TKT-8952',
    customerName: 'Priya Sharma',
    customerEmail: 'priya@email.com',
    customerPhone: '+91 98201 12345',
    customerAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    businessName: 'Sharma Sarees Hub',
    businessTier: 'Pro',
    category: 'Payment & Billing',
    priority: 'High',
    status: 'Open',
    subject: 'Payment Failure: My payment is stuck',
    description: 'My payment is not being processed via Cashfree UPI Intent. Amount deducted but subscription inactive.',
    assignedTo: {
      name: 'Kratika Sharma',
      role: 'Billing & Ops Lead',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    },
    internalNotes: [
      {
        id: 'n-1',
        author: 'Kratika Sharma',
        authorRole: 'Billing Lead',
        text: 'Checking Cashfree webhook callback status for payment retry.',
        timestamp: '15 mins ago',
      },
    ],
    resolutionHistory: [
      {
        id: 'h-1',
        action: 'Ticket Created',
        actor: 'Priya Sharma',
        timestamp: '17 Nov 2026, 10:45 AM',
        details: 'Merchant submitted payment dispute ticket.',
        type: 'creation',
      },
    ],
    slaDeadline: 'In 30 mins',
    isSlaBreached: false,
    createdAt: '17 Nov 2026, 10:45 AM',
    lastActivity: '15 mins ago',
  },
  {
    id: 'TKT-8951',
    customerName: 'Nakul Mehta',
    customerEmail: 'nakul@email.com',
    customerPhone: '+91 98250 88991',
    customerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    businessName: 'Mehta Electronics',
    businessTier: 'Growth',
    category: 'AI Integration',
    priority: 'Medium',
    status: 'In Progress',
    subject: 'AI Tool not working properly',
    description: 'I am not able to generate reels with high resolution on festival promotional templates.',
    assignedTo: {
      name: 'Vaishnavi Gupta',
      role: 'AI Model Specialist',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
    },
    internalNotes: [],
    resolutionHistory: [
      {
        id: 'h-2',
        action: 'Ticket Created',
        actor: 'Nakul Mehta',
        timestamp: '17 Nov 2026, 09:30 AM',
        details: 'AI video generation queue issue reported.',
        type: 'creation',
      },
    ],
    slaDeadline: 'In 2 hours',
    isSlaBreached: false,
    createdAt: '17 Nov 2026, 09:30 AM',
    lastActivity: '30 mins ago',
  },
  {
    id: 'TKT-8950',
    customerName: 'Aisha Khan',
    customerEmail: 'aisha@email.com',
    customerPhone: '+91 99887 66554',
    customerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    businessName: 'Khan Boutiques',
    businessTier: 'Pro',
    category: 'Inquiry',
    priority: 'Low',
    status: 'Open',
    subject: 'Inquiry about pricing',
    description: 'Looking for volume pricing and custom enterprise plans for festival campaigns.',
    assignedTo: {
      name: 'Amit Verma',
      role: 'Customer Success Manager',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    },
    internalNotes: [],
    resolutionHistory: [
      {
        id: 'h-3',
        action: 'Ticket Created',
        actor: 'Aisha Khan',
        timestamp: '16 Nov 2026, 04:15 PM',
        details: 'Pricing inquiry logged.',
        type: 'creation',
      },
    ],
    slaDeadline: 'In 4 hours',
    isSlaBreached: false,
    createdAt: '16 Nov 2026, 04:15 PM',
    lastActivity: 'Yesterday',
  },
  {
    id: 'TKT-8949',
    customerName: 'Amit Kumar',
    customerEmail: 'amit@email.com',
    customerPhone: '+91 98110 55432',
    customerAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    businessName: 'Kumar Traders',
    businessTier: 'Enterprise',
    category: 'Refund',
    priority: 'Medium',
    status: 'Open',
    subject: 'Refund request',
    description: 'I want to request a refund for failed credit deduction on photoshoot package.',
    assignedTo: null,
    refund: {
      amount: 4999,
      currency: 'INR',
      transactionId: 'pay_Ox88192kL',
      gateway: 'Cashfree UPI',
      originalDate: '16 Nov 2026',
      status: 'Pending Approval',
      reason: 'Package cancellation within trial period',
    },
    internalNotes: [],
    resolutionHistory: [
      {
        id: 'h-4',
        action: 'Ticket Created',
        actor: 'Amit Kumar',
        timestamp: '16 Nov 2026, 04:30 PM',
        details: 'Refund ticket filed.',
        type: 'creation',
      },
    ],
    slaDeadline: 'In 1.5 hours',
    isSlaBreached: false,
    createdAt: '16 Nov 2026, 04:30 PM',
    lastActivity: 'Yesterday',
  },
  {
    id: 'TKT-8948',
    customerName: 'Sneha Verma',
    customerEmail: 'sneha@email.com',
    customerPhone: '+91 98765 44321',
    customerAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
    businessName: 'Verma Handcrafts',
    businessTier: 'Starter',
    category: 'Account',
    priority: 'Low',
    status: 'In Progress',
    subject: 'Account issue',
    description: 'I am unable to login to my admin sub-account with team manager permissions.',
    assignedTo: {
      name: 'Deepak Yadav',
      role: 'Lead Support Engineer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    },
    internalNotes: [],
    resolutionHistory: [
      {
        id: 'h-5',
        action: 'Ticket Created',
        actor: 'Sneha Verma',
        timestamp: '15 Nov 2026, 01:25 PM',
        details: 'Sub-account credentials auth mismatch.',
        type: 'creation',
      },
    ],
    slaDeadline: 'In 4 hours',
    isSlaBreached: false,
    createdAt: '15 Nov 2026, 01:25 PM',
    lastActivity: '2 days ago',
  },
  {
    id: 'TKT-8947',
    customerName: 'Neha Gupta',
    customerEmail: 'neha@email.com',
    customerPhone: '+91 99887 66554',
    customerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    businessName: 'Gupta Organics',
    businessTier: 'Pro',
    category: 'Feature Request',
    priority: 'Low',
    status: 'Resolved',
    subject: 'Feature request',
    subjectDetail: 'Diwali promotional templates',
    description: 'Please add more templates for festival promotions and Diwali seasonal offers.',
    assignedTo: {
      name: 'Amit Verma',
      role: 'Customer Success Manager',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    },
    internalNotes: [],
    resolutionHistory: [
      {
        id: 'h-6',
        action: 'Ticket Created',
        actor: 'Neha Gupta',
        timestamp: '15 Nov 2026, 11:15 AM',
        details: 'Feature suggestion logged for design templates.',
        type: 'creation',
      },
    ],
    slaDeadline: 'Completed',
    isSlaBreached: false,
    createdAt: '15 Nov 2026, 11:15 AM',
    lastActivity: '3 days ago',
  },
];

export default function SupportManagementPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [activeStatusTab, setActiveStatusTab] = useState<'All' | 'Open' | 'In Progress' | 'Resolved' | 'Closed'>('All');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals & Active Selections
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);
  const [activeDrawerTab, setActiveDrawerTab] = useState<'conversation' | 'notes' | 'history'>('conversation');
  const [newStaffNote, setNewStaffNote] = useState('');
  const [merchantReplyText, setMerchantReplyText] = useState('');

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
  const [customerLookupQuery, setCustomerLookupQuery] = useState('');
  const [isLookupDropdownOpen, setIsLookupDropdownOpen] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isStaffDropdownOpen, setIsStaffDropdownOpen] = useState(false);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleCloseCreateModal = () => {
    setIsCreateModalOpen(false);
    setCustomerLookupQuery('');
    setIsLookupDropdownOpen(false);
    setIsCategoryDropdownOpen(false);
    setIsStaffDropdownOpen(false);
    setAttachedFileName(null);
  };

  const handleSelectLookupCustomer = (c: typeof PRESET_CUSTOMERS[0]) => {
    setNewTicketBusiness(c.storeName);
    setNewTicketCustomer(c.customerName);
    setNewTicketEmail(c.email);
    setNewTicketPhone(c.phone);
    setCustomerLookupQuery(c.storeName);
    setIsLookupDropdownOpen(false);
  };

  const filteredLookupCustomers = useMemo(() => {
    if (!customerLookupQuery.trim()) return PRESET_CUSTOMERS.slice(0, 4);
    const q = customerLookupQuery.toLowerCase();
    return PRESET_CUSTOMERS.filter(
      (c) =>
        c.storeName.toLowerCase().includes(q) ||
        c.customerName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
    );
  }, [customerLookupQuery]);

  const handleFormatText = (format: 'bold' | 'italic' | 'link' | 'list' | 'code') => {
    switch (format) {
      case 'bold':
        setNewTicketDesc((prev) => (prev ? `${prev} **bold text**` : '**bold text**'));
        break;
      case 'italic':
        setNewTicketDesc((prev) => (prev ? `${prev} *italic text*` : '*italic text*'));
        break;
      case 'link':
        setNewTicketDesc((prev) => (prev ? `${prev} [link](https://...)` : '[link](https://...)'));
        break;
      case 'list':
        setNewTicketDesc((prev) => (prev ? `${prev}\n• ` : '• '));
        break;
      case 'code':
        setNewTicketDesc((prev) => (prev ? `${prev} \`code\`` : '`code`'));
        break;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFileName(e.target.files[0].name);
    }
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setAttachedFileName(e.dataTransfer.files[0].name);
    }
  };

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
      setTabsScrollRatio(Math.max(0, Math.min(1, scrollLeft / maxScroll)));
    } else {
      setCanScrollTabs(false);
      setTabsScrollRatio(0);
    }
  };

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

  const handleDeleteTicket = (ticketId: string) => {
    setTickets((prev) => prev.filter((t) => t.id !== ticketId));
    showToast(`Ticket ${ticketId} deleted.`);
  };

  // Quick Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Metric counts matching Image 2
  const totalTicketsMetric = 245;
  const resolvedTicketsMetric = 218;
  const pendingTicketsMetric = 27;
  const avgResponseTimeMetric = '2.4 hrs';

  // Tab counts
  const countAll = 245;
  const countOpen = 27;
  const countInProgress = 42;
  const countResolved = 218;
  const countClosed = 32;

  // Filtered Tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      // Status tab filter
      if (activeStatusTab !== 'All' && ticket.status !== activeStatusTab) {
        return false;
      }

      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesId = ticket.id.toLowerCase().includes(q);
        const matchesName = ticket.customerName.toLowerCase().includes(q);
        const matchesEmail = ticket.customerEmail ? ticket.customerEmail.toLowerCase().includes(q) : false;
        const matchesBiz = ticket.businessName ? ticket.businessName.toLowerCase().includes(q) : false;
        const matchesSubj = ticket.subject.toLowerCase().includes(q);
        const matchesCat = ticket.category.toLowerCase().includes(q);
        const matchesDesc = ticket.description.toLowerCase().includes(q);
        if (!matchesId && !matchesName && !matchesEmail && !matchesBiz && !matchesSubj && !matchesCat && !matchesDesc) {
          return false;
        }
      }

      return true;
    });
  }, [tickets, activeStatusTab, searchQuery]);

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize));
  const paginatedTickets = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTickets.slice(start, start + pageSize);
  }, [filteredTickets, currentPage]);

  // Action: Add Internal Staff Note
  const handleAddInternalNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !newStaffNote.trim()) return;

    const noteItem: InternalNote = {
      id: `note-${Date.now()}`,
      author: 'Admin (You)',
      authorRole: 'Senior Support Admin',
      text: newStaffNote.trim(),
      timestamp: 'Just now',
    };

    const historyEvent: ResolutionEvent = {
      id: `hist-${Date.now()}`,
      action: 'Staff Note Added',
      actor: 'Admin (You)',
      timestamp: 'Just now',
      details: newStaffNote.trim(),
      type: 'note',
    };

    const updated: SupportTicket = {
      ...selectedTicket,
      internalNotes: [noteItem, ...selectedTicket.internalNotes],
      resolutionHistory: [historyEvent, ...selectedTicket.resolutionHistory],
      lastActivity: 'Just now',
    };

    setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setSelectedTicket(updated);
    setNewStaffNote('');
    showToast('Confidential internal note added.');
  };

  // Action: Send Official Merchant Reply
  const handleSendMerchantReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !merchantReplyText.trim()) return;

    const historyEvent: ResolutionEvent = {
      id: `hist-${Date.now()}`,
      action: 'Merchant Reply Dispatched',
      actor: 'Admin (You)',
      timestamp: 'Just now',
      details: merchantReplyText.trim(),
      type: 'reply',
    };

    const updated: SupportTicket = {
      ...selectedTicket,
      status: 'Pending Merchant',
      resolutionHistory: [historyEvent, ...selectedTicket.resolutionHistory],
      lastActivity: 'Just now',
    };

    setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setSelectedTicket(updated);
    setMerchantReplyText('');
    showToast('Reply dispatched to merchant via Email and WhatsApp.');
  };

  // Action: Update Ticket Status
  const handleUpdateStatus = (ticketId: string, newStatus: SupportTicket['status']) => {
    const target = tickets.find((t) => t.id === ticketId);
    if (!target) return;

    const historyEvent: ResolutionEvent = {
      id: `hist-${Date.now()}`,
      action: `Status changed to ${newStatus}`,
      actor: 'Admin (You)',
      timestamp: 'Just now',
      details: `Status updated from ${target.status} to ${newStatus}.`,
      type: 'status_change',
    };

    const updated = {
      ...target,
      status: newStatus,
      resolutionHistory: [historyEvent, ...target.resolutionHistory],
      lastActivity: 'Just now',
    };

    setTickets((prev) => prev.map((t) => (t.id === ticketId ? updated : t)));
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }
    showToast(`Ticket ${ticketId} status updated to ${newStatus}.`);
  };

  // Action: Assign Staff
  const handleAssignStaff = (ticketId: string, staffName: string) => {
    const target = tickets.find((t) => t.id === ticketId);
    if (!target) return;

    const staffMember = SUPPORT_STAFF.find((s) => s.name === staffName);

    const historyEvent: ResolutionEvent = {
      id: `hist-${Date.now()}`,
      action: staffMember ? `Assigned to ${staffMember.name}` : 'Unassigned',
      actor: 'Admin (You)',
      timestamp: 'Just now',
      details: staffMember
        ? `Transferred responsibility to ${staffMember.name} (${staffMember.role}).`
        : 'Removed assigned staff.',
      type: 'assignment',
    };

    const updated = {
      ...target,
      assignedTo: staffMember
        ? { name: staffMember.name, role: staffMember.role, avatar: staffMember.avatar }
        : null,
      resolutionHistory: [historyEvent, ...target.resolutionHistory],
      lastActivity: 'Just now',
    };

    setTickets((prev) => prev.map((t) => (t.id === ticketId ? updated : t)));
    if (selectedTicket?.id === ticketId) {
      setSelectedTicket(updated);
    }
    showToast(`Assigned ${ticketId} to ${staffName || 'Unassigned'}.`);
  };

  // Action: Process Refund
  const handleProcessRefund = (action: 'Approve' | 'Reject') => {
    if (!refundTicketToProcess || !refundTicketToProcess.refund) return;

    const isApproved = action === 'Approve';
    const newRefundStatus = isApproved ? 'Approved' : 'Rejected';
    const newTicketStatus = isApproved ? 'Resolved' : 'Open';

    const historyEvent: ResolutionEvent = {
      id: `hist-${Date.now()}`,
      action: isApproved ? 'Refund Approved & Executed' : 'Refund Request Rejected',
      actor: 'Finance Admin (You)',
      timestamp: 'Just now',
      details: isApproved
        ? `₹${refundTicketToProcess.refund.amount.toLocaleString()} reversed via ${refundTicketToProcess.refund.gateway}. Txn: ${refundTicketToProcess.refund.transactionId}.`
        : `Refund request declined following merchant terms & conditions review.`,
      type: 'refund',
    };

    const updated: SupportTicket = {
      ...refundTicketToProcess,
      status: newTicketStatus,
      refund: {
        ...refundTicketToProcess.refund,
        status: newRefundStatus,
        approvedBy: isApproved ? 'Admin (You)' : undefined,
      },
      resolutionHistory: [historyEvent, ...refundTicketToProcess.resolutionHistory],
      lastActivity: 'Just now',
    };

    setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    if (selectedTicket?.id === updated.id) {
      setSelectedTicket(updated);
    }
    setIsRefundModalOpen(false);
    setRefundTicketToProcess(null);
    showToast(
      isApproved
        ? `Refund of ₹${updated.refund?.amount.toLocaleString()} processed successfully!`
        : `Refund request rejected for ${updated.id}.`
    );
  };

  // Action: Create New Ticket
  const handleCreateNewTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTicketSubject.trim() || !newTicketCustomer.trim() || !newTicketBusiness.trim()) return;

    const assignedStaff = SUPPORT_STAFF.find((s) => s.name === newTicketAssignedAgent) || null;
    const isRefund = newTicketCategory === 'Refund Request';
    const refundAmt = parseFloat(newTicketRefundAmount) || 0;

    const newTicket: SupportTicket = {
      id: `TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: newTicketCustomer.trim(),
      customerEmail: newTicketEmail.trim() || 'merchant@dhandagrow.in',
      customerPhone: newTicketPhone.trim() || '+91 98000 00000',
      customerAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      businessName: newTicketBusiness.trim(),
      businessTier: 'Pro',
      category: newTicketCategory,
      priority: newTicketPriority,
      status: 'Open',
      subject: newTicketSubject.trim(),
      description: newTicketDesc.trim() || 'No description provided.',
      assignedTo: assignedStaff
        ? { name: assignedStaff.name, role: assignedStaff.role, avatar: assignedStaff.avatar }
        : null,
      refund:
        isRefund && refundAmt > 0
          ? {
            amount: refundAmt,
            currency: 'INR',
            transactionId: `pay_${Math.random().toString(36).substring(2, 12)}`,
            gateway: 'Razorpay UPI/Netbanking',
            originalDate: 'Today',
            status: 'Pending Approval',
            reason: newTicketSubject.trim(),
          }
          : undefined,
      internalNotes: [],
      resolutionHistory: [
        {
          id: `hist-${Date.now()}`,
          action: 'Ticket Created Manually',
          actor: 'Admin (You)',
          timestamp: 'Just now',
          details: 'Logged support ticket via Admin Panel.',
          type: 'creation',
        },
      ],
      slaDeadline: newTicketPriority === 'Critical' ? 'In 1 hour' : 'In 4 hours',
      isSlaBreached: false,
      createdAt: 'Just now',
      lastActivity: 'Just now',
    };

    setTickets((prev) => [newTicket, ...prev]);
    handleCloseCreateModal();
    setNewTicketBusiness('');
    setNewTicketCustomer('');
    setNewTicketEmail('');
    setNewTicketPhone('');
    setNewTicketSubject('');
    setNewTicketDesc('');
    setNewTicketRefundAmount('');
    setNewTicketAssignedAgent('');
    showToast(`Ticket ${newTicket.id} successfully created!`);
  };

  return (
    <div suppressHydrationWarning className="space-y-4 sm:space-y-6 max-w-7xl mx-auto pb-16 font-sans px-1 sm:px-2 md:px-0">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 bg-[#0d1527] border border-purple-500/50 text-white px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-xs sm:text-sm animate-in fade-in slide-in-from-bottom-4 max-w-[90vw] sm:max-w-md">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      {/* Header Banner matching Image */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Support &amp; Customer Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Resolve customer queries, manage support tickets and provide better assistance.
          </p>
        </div>

        {/* Action Button: Create Ticket with Send Icon */}
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-medium shadow-[0_0_20px_rgba(139,92,246,0.35)] hover:shadow-[0_0_25px_rgba(139,92,246,0.5)] transition-all cursor-pointer self-start sm:self-center shrink-0"
        >
          <Send className="w-4 h-4 rotate-[-20deg]" />
          <span>Create Ticket</span>
        </button>
      </div>

      {/* 3 Metric Analytics Cards matching Image */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 w-full">
        {/* Card 1: CSAT Score Gauge */}
        <div className="md:col-span-3 rounded-2xl bg-[#0c1020]/90 border border-violet-500/20 shadow-[0_4px_25px_rgba(0,0,0,0.3)] p-4 flex flex-col items-center justify-center relative">
          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <defs>
                <linearGradient id="cyanArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#22d3ee" />
                </linearGradient>
                <linearGradient id="purpleArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
                <filter id="cyanGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Perimeter subtle tick marks */}
              <circle
                cx="60"
                cy="60"
                r="54"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="1.5"
                strokeDasharray="2 6"
                fill="none"
              />

              {/* Background dark track */}
              <circle
                cx="60"
                cy="60"
                r="46"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="7"
                fill="none"
              />

              {/* Inner subtle glow purple arc */}
              <circle
                cx="60"
                cy="60"
                r="39"
                stroke="url(#purpleArcGrad)"
                strokeWidth="4"
                strokeDasharray="180 240"
                strokeLinecap="round"
                fill="none"
                opacity="0.8"
              />

              {/* Outer bright cyan arc (94%) */}
              <circle
                cx="60"
                cy="60"
                r="46"
                stroke="url(#cyanArcGrad)"
                strokeWidth="7"
                strokeDasharray="270 289"
                strokeLinecap="round"
                fill="none"
                filter="url(#cyanGlowFilter)"
              />
            </svg>

            {/* Center percentage */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-white tracking-tight">94%</span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-medium mt-1">CSAT Score</p>
        </div>

        {/* Card 2: Ticket Volume vs Resolution Trend */}
        <div className="md:col-span-6 rounded-2xl bg-[#0c1020]/90 border border-violet-500/20 shadow-[0_4px_25px_rgba(0,0,0,0.3)] p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h3 className="text-xs sm:text-sm font-semibold text-white">Ticket Volume vs Resolution Trend</h3>
            <div className="relative">
              <button
                onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-slate-300 hover:text-white transition cursor-pointer"
              >
                <span>{dateRange}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Area Spline Waves Chart */}
          <div className="relative w-full pt-1">
            <svg className="w-full h-36" viewBox="0 0 500 150" preserveAspectRatio="none">
              <defs>
                <linearGradient id="purpleSplineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#a855f7" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#a855f7" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="cyanSplineGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid lines */}
              <line x1="30" y1="15" x2="495" y2="15" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <line x1="30" y1="48" x2="495" y2="48" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <line x1="30" y1="81" x2="495" y2="81" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
              <line x1="30" y1="114" x2="495" y2="114" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />

              {/* Y-axis labels */}
              <text x="5" y="18" fill="#64748b" fontSize="9">200</text>
              <text x="5" y="51" fill="#64748b" fontSize="9">150</text>
              <text x="5" y="84" fill="#64748b" fontSize="9">100</text>
              <text x="10" y="117" fill="#64748b" fontSize="9">50</text>
              <text x="15" y="140" fill="#64748b" fontSize="9">0</text>

              {/* Purple Spline Wave Area (Volume) */}
              <path
                d="M 30 140 L 30 120 C 55 110, 80 65, 110 70 C 140 75, 160 115, 195 95 C 230 75, 255 30, 285 35 C 315 40, 335 105, 365 95 C 395 85, 420 125, 450 105 C 470 90, 485 60, 495 45 L 495 140 Z"
                fill="url(#purpleSplineGrad)"
              />
              <path
                d="M 30 120 C 55 110, 80 65, 110 70 C 140 75, 160 115, 195 95 C 230 75, 255 30, 285 35 C 315 40, 335 105, 365 95 C 395 85, 420 125, 450 105 C 470 90, 485 60, 495 45"
                stroke="#a855f7"
                strokeWidth="2.5"
                fill="none"
              />

              {/* Cyan Spline Wave Area (Resolution) */}
              <path
                d="M 30 140 L 30 135 C 60 130, 90 105, 120 110 C 150 115, 175 135, 205 125 C 235 115, 260 98, 290 92 C 320 86, 350 58, 380 54 C 410 50, 440 85, 470 78 C 485 74, 490 65, 495 60 L 495 140 Z"
                fill="url(#cyanSplineGrad)"
              />
              <path
                d="M 30 135 C 60 130, 90 105, 120 110 C 150 115, 175 135, 205 125 C 235 115, 260 98, 290 92 C 320 86, 350 58, 380 54 C 410 50, 440 85, 470 78 C 485 74, 490 65, 495 60"
                stroke="#06b6d4"
                strokeWidth="2.5"
                fill="none"
              />
            </svg>

            {/* X-axis timestamps */}
            <div className="flex items-center justify-between text-[9px] text-slate-500 pl-7 pr-1 pt-1">
              <span>01:38</span>
              <span>05:20</span>
              <span>07:55</span>
              <span>09:58</span>
              <span>11:30</span>
              <span>07:38</span>
              <span>02:29</span>
              <span>09:29</span>
              <span>17:31</span>
            </div>
          </div>
        </div>

        {/* Card 3: 3 Summary Metrics */}
        <div className="md:col-span-3 rounded-2xl bg-[#0c1020]/90 border border-violet-500/20 shadow-[0_4px_25px_rgba(0,0,0,0.3)] p-3.5 flex flex-col justify-between gap-2.5">
          {/* Row 1: Total Tickets */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-900/30 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Total Tickets</div>
                <div className="text-xl font-bold text-white leading-none mt-0.5">{totalTicketsMetric}</div>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[11px] font-semibold text-emerald-400">+12.5%</span>
              <div className="w-9 h-1 rounded-full bg-emerald-400/80 mt-1" />
            </div>
          </div>

          {/* Row 2: Open Tickets */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-900/30 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Open Tickets</div>
                <div className="text-xl font-bold text-white leading-none mt-0.5">{countOpen}</div>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[11px] font-semibold text-rose-400">-5.1%</span>
              <div className="w-7 h-1 rounded-full bg-rose-400/80 mt-1" />
            </div>
          </div>

          {/* Row 3: Avg Response */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-900/30 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Avg Response</div>
                <div className="text-xl font-bold text-white leading-none mt-0.5">2.4h</div>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[11px] font-semibold text-sky-400">-20%</span>
              <div className="w-9 h-1 rounded-full bg-sky-400/80 mt-1" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Controls Bar matching Image */}
      <div className="bg-[#0c1020]/90 p-2.5 sm:p-3 rounded-2xl border border-violet-500/20 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-[0_4px_25px_rgba(0,0,0,0.3)]">
        {/* Status Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-0.5">
          {/* All Tickets */}
          <button
            onClick={() => setActiveStatusTab('All')}
            className={`cursor-pointer px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
              activeStatusTab === 'All'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/40'
                : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:border-white/20'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>All Tickets ({countAll})</span>
          </button>

          {/* Open Tickets */}
          <button
            onClick={() => setActiveStatusTab('Open')}
            className={`cursor-pointer px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
              activeStatusTab === 'Open'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/40'
                : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:border-white/20'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            <span>Open ({countOpen})</span>
          </button>

          {/* In Progress */}
          <button
            onClick={() => setActiveStatusTab('In Progress')}
            className={`cursor-pointer px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
              activeStatusTab === 'In Progress'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/40'
                : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:border-white/20'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <span>In Progress ({countInProgress})</span>
          </button>

          {/* Resolved */}
          <button
            onClick={() => setActiveStatusTab('Resolved')}
            className={`cursor-pointer px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition whitespace-nowrap ${
              activeStatusTab === 'Resolved'
                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/40'
                : 'bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:border-white/20'
            }`}
          >
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>Resolved ({countResolved})</span>
          </button>

          {/* Last 30 Days Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
              className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300 hover:text-white hover:border-white/20 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{dateRange}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
            {isDateDropdownOpen && (
              <div className="absolute left-0 mt-2 z-30 w-36 rounded-xl bg-[#0c1020] border border-white/10 shadow-2xl py-1 text-xs">
                {['Today', 'Last 7 Days', 'Last 30 Days', 'This Month', 'All Time'].map((d) => (
                  <button
                    key={d}
                    onClick={() => {
                      setDateRange(d);
                      setIsDateDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 transition ${
                      dateRange === d ? 'text-purple-300 bg-purple-500/20' : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Search Input Box */}
        <div className="relative w-full md:w-60">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search tickets..."
            className="w-full pl-8 pr-3 py-1.5 rounded-full bg-black/40 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-violet-500/60 transition"
          />
        </div>
      </div>

      {/* Tickets Table matching Image */}
      <div className="bg-[#0c1020]/90 rounded-2xl border border-violet-500/20 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto purple-scrollbar">
          <table className="w-full min-w-[850px] text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-[#0c1020] text-slate-400 text-xs">
                <th className="w-10 py-3.5 px-4">
                  <div className="w-4 h-4 rounded border border-slate-600 bg-black/40" />
                </th>
                <th className="py-3.5 px-3 font-medium text-slate-400">Ticket ID</th>
                <th className="py-3.5 px-4 font-medium text-slate-400">Customer</th>
                <th className="py-3.5 px-4 font-medium text-slate-400">Subject</th>
                <th className="py-3.5 px-4 font-medium text-slate-400">Category</th>
                <th className="py-3.5 px-3 font-medium text-slate-400">Priority</th>
                <th className="py-3.5 px-3 font-medium text-slate-400">Status</th>
                <th className="py-3.5 px-4 font-medium text-slate-400">Created</th>
                <th className="py-3.5 px-4 font-medium text-slate-400 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {paginatedTickets.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <HelpCircle className="w-8 h-8 text-slate-600" />
                      <span className="text-sm">No support tickets found matching current filters.</span>
                      <button
                        type="button"
                        suppressHydrationWarning
                        onClick={() => {
                          setActiveStatusTab('All');
                          setSearchQuery('');
                          setCurrentPage(1);
                        }}
                        className="cursor-pointer text-xs text-purple-400 hover:text-purple-300 underline"
                      >
                        Clear all filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-purple-900/10 transition-colors group">
                    {/* Checkbox */}
                    <td className="py-3.5 px-4">
                      <div className="w-4 h-4 rounded border border-slate-600 bg-black/40 group-hover:border-purple-500/50 transition cursor-pointer" />
                    </td>

                    {/* Ticket ID */}
                    <td className="py-3.5 px-3">
                      <div className="text-xs font-semibold text-slate-200 leading-tight">
                        <div>TKT-</div>
                        <div>{ticket.id.replace('TKT-', '')}</div>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full overflow-hidden relative shrink-0 border border-purple-500/30">
                          <Image
                            src={ticket.customerAvatar}
                            alt={ticket.customerName}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-white text-xs font-medium truncate">{ticket.customerName}</div>
                          <div className="text-slate-400 text-[11px] truncate">{ticket.customerEmail}</div>
                        </div>
                      </div>
                    </td>

                    {/* Subject */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="text-white text-xs font-medium line-clamp-1 group-hover:text-purple-200 transition-colors">
                        {ticket.subject}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="text-xs text-slate-300">{ticket.category}</div>
                    </td>

                    {/* Priority */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {ticket.priority === 'High' || ticket.priority === 'Critical' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-950/40 border border-rose-500/40 text-rose-300">
                          <span className="font-bold text-rose-400">|</span>
                          <span>High</span>
                        </span>
                      ) : ticket.priority === 'Medium' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-950/40 border border-amber-500/40 text-amber-300">
                          <span className="font-bold text-amber-400">|</span>
                          <span>Medium</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-950/40 border border-emerald-500/40 text-emerald-300">
                          <span className="font-bold text-emerald-400">|</span>
                          <span>Low</span>
                        </span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      {ticket.status === 'Open' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-purple-950/60 border border-purple-500/40 text-purple-300">
                          <Flame className="w-3 h-3 text-purple-400" />
                          <span>Open</span>
                        </span>
                      ) : ticket.status === 'In Progress' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-cyan-950/60 border border-cyan-500/40 text-cyan-300">
                          <span>In Progress</span>
                        </span>
                      ) : ticket.status === 'Resolved' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-emerald-950/60 border border-emerald-500/40 text-emerald-300">
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Resolved</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-800/80 border border-slate-700/60 text-slate-400">
                          <span>{ticket.status}</span>
                        </span>
                      )}
                    </td>

                    {/* Created */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="text-slate-300 text-xs">{ticket.createdAt}</span>
                    </td>

                    {/* Action */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => {
                          setSelectedTicket(ticket);
                          setIsDetailDrawerOpen(true);
                          setActiveDrawerTab('conversation');
                        }}
                        className="px-4 py-1 rounded-full bg-purple-950/70 hover:bg-purple-900 border border-purple-500/40 text-purple-200 text-xs font-medium transition cursor-pointer shadow-[0_0_10px_rgba(125,54,250,0.15)]"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

          {/* Table Footer with Pagination matching Image 2 */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-white/5 bg-[#081226] text-xs text-slate-400">
            <div style={{ fontWeight: 300 }} className="font-light">
              Showing 1–{paginatedTickets.length} of {countAll} tickets
            </div>
            <div className="flex items-center gap-1.5">
              <button
                suppressHydrationWarning
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="w-7 h-7 rounded-lg border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-purple-500/50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {[1, 2, 3, 4, 5].map(pageNum => (
                <button
                  suppressHydrationWarning
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  style={{ fontWeight: 300 }}
                  className={`w-7 h-7 rounded-lg text-xs font-light transition cursor-pointer ${currentPage === pageNum
                      ? 'bg-purple-600 text-white shadow-[0_0_10px_rgba(125,54,250,0.5)]'
                      : 'border border-white/10 text-slate-400 hover:text-white hover:border-purple-500/40'
                    }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                suppressHydrationWarning
                onClick={() => setCurrentPage(p => Math.min(5, p + 1))}
                disabled={currentPage === 5}
                className="w-7 h-7 rounded-lg border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-purple-500/50 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* MODAL 1: Ticket Details Drawer */}
        {isDetailDrawerOpen && selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
            <div className="bg-[#0d1527] border border-purple-500/30 rounded-2xl sm:rounded-3xl w-full max-w-3xl max-h-[92vh] sm:max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
              {/* Modal Header */}
              <div className="p-4 sm:p-6 border-b border-white/10 flex items-start justify-between gap-3 sm:gap-4 bg-gradient-to-r from-purple-950/30 to-transparent">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="font-mono text-purple-300 text-xs bg-purple-500/20 px-2 sm:px-2.5 py-0.5 rounded-full border border-purple-500/40">
                      {selectedTicket.id}
                    </span>
                    <span className="text-xs text-slate-300 font-light bg-white/5 px-2 py-0.5 rounded-full">
                      {selectedTicket.businessTier} Tier
                    </span>
                    <span
                      className={`text-xs px-2 sm:px-2.5 py-0.5 rounded-full border ${selectedTicket.status === 'Open'
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                          : selectedTicket.status === 'In Progress'
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                            : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                        }`}
                    >
                      {selectedTicket.status}
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full border ${selectedTicket.priority === 'High'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : selectedTicket.priority === 'Medium'
                            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        }`}
                    >
                      {selectedTicket.priority} Priority
                    </span>
                  </div>

                  <h2 className="text-base sm:text-lg md:text-xl text-white font-semibold truncate">
                    {selectedTicket.subject} {selectedTicket.subjectDetail ? `– ${selectedTicket.subjectDetail}` : ''}
                  </h2>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1 text-slate-300 font-light truncate">
                      <Building2 className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                      <span>{selectedTicket.businessName}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-light truncate">
                      <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{selectedTicket.customerName}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-light truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{selectedTicket.customerEmail}</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setIsDetailDrawerOpen(false)}
                  className="cursor-pointer p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Subnav Tabs */}
              <div className="px-4 sm:px-6 border-b border-white/10 bg-[#0d1527] flex items-center gap-3 sm:gap-4 text-xs overflow-x-auto scrollbar-none">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setActiveDrawerTab('conversation')}
                  className={`py-2.5 sm:py-3 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${activeDrawerTab === 'conversation'
                      ? 'border-purple-500 text-purple-300 font-medium'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Issue &amp; Reply</span>
                </button>

                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setActiveDrawerTab('notes')}
                  className={`py-2.5 sm:py-3 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${activeDrawerTab === 'notes'
                      ? 'border-purple-500 text-purple-300 font-medium'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Internal Notes ({selectedTicket.internalNotes.length})</span>
                </button>

                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setActiveDrawerTab('history')}
                  className={`py-2.5 sm:py-3 border-b-2 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${activeDrawerTab === 'history'
                      ? 'border-purple-500 text-purple-300 font-medium'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Resolution History ({selectedTicket.resolutionHistory.length})</span>
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 sm:p-6 overflow-y-auto purple-scrollbar flex-1 space-y-5 sm:space-y-6">
                {/* TAB 1: Issue & Reply */}
                {activeDrawerTab === 'conversation' && (
                  <div className="space-y-5 sm:space-y-6">
                    {/* Customer Message Box */}
                    <div className="bg-[#131d35] border border-white/10 p-3.5 sm:p-4 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-400 flex-wrap gap-1">
                        <span className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-400" />
                          <span className="text-white font-medium">
                            {selectedTicket.customerName} (Merchant)
                          </span>
                        </span>
                        <span>{selectedTicket.createdAt}</span>
                      </div>
                      <p className="text-slate-200 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
                        {selectedTicket.description}
                      </p>

                      {/* Refund Badge if applicable */}
                      {selectedTicket.refund && (
                        <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="space-y-0.5 min-w-0">
                            <span className="text-xs text-amber-300 font-medium block">
                              Attached Refund Request: ₹{selectedTicket.refund.amount.toLocaleString()} ({selectedTicket.refund.status})
                            </span>
                            <span className="text-[11px] text-slate-400 block truncate">
                              Gateway: {selectedTicket.refund.gateway} • Txn ID: {selectedTicket.refund.transactionId}
                            </span>
                          </div>
                          {selectedTicket.refund.status === 'Pending Approval' && (
                            <button
                              type="button"
                              suppressHydrationWarning
                              onClick={() => {
                                setRefundTicketToProcess(selectedTicket);
                                setIsRefundModalOpen(true);
                              }}
                              className="cursor-pointer px-3 py-1.5 rounded-lg bg-amber-500 text-black text-xs font-semibold hover:bg-amber-400 transition-colors self-start sm:self-auto shrink-0"
                            >
                              Review Refund
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Reply Form */}
                    <form onSubmit={handleSendMerchantReply} className="space-y-3">
                      <label className="text-xs text-slate-300 font-medium flex items-center gap-2">
                        <Send className="w-3.5 h-3.5 text-purple-400" />
                        <span>Send Official Reply / Resolution Update to Merchant:</span>
                      </label>
                      <textarea
                        value={merchantReplyText}
                        onChange={(e) => setMerchantReplyText(e.target.value)}
                        rows={3}
                        placeholder="Type official reply to merchant... (Dispatches instant Email & WhatsApp notification)"
                        className="w-full p-3 rounded-xl bg-[#131d35] border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-purple-500 transition-colors"
                      />
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">
                          Automatically changes status to &apos;Pending Merchant&apos;
                        </span>
                        <button
                          type="submit"
                          disabled={!merchantReplyText.trim()}
                          className="cursor-pointer px-5 py-2 rounded-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-medium flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(124,58,237,0.4)] w-full sm:w-auto"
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
                  <div className="space-y-5 sm:space-y-6">
                    {/* Append Note Form */}
                    <form
                      onSubmit={handleAddInternalNote}
                      className="space-y-3 bg-[#131d35] p-3.5 sm:p-4 rounded-2xl border border-purple-500/20"
                    >
                      <div className="flex items-center justify-between text-xs text-purple-300">
                        <span className="flex items-center gap-1.5 font-medium">
                          <Lock className="w-3.5 h-3.5 text-purple-400" />
                          <span>Internal Staff Note (Confidential • Invisible to Merchant)</span>
                        </span>
                      </div>
                      <textarea
                        value={newStaffNote}
                        onChange={(e) => setNewStaffNote(e.target.value)}
                        rows={2}
                        placeholder="Add investigation findings, gateway logs, or coordination notes for colleagues..."
                        className="w-full p-3 rounded-xl bg-[#0d1527] border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-purple-500 transition-colors"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={!newStaffNote.trim()}
                          className="cursor-pointer px-4 py-2 rounded-full bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-medium disabled:opacity-50 w-full sm:w-auto text-center"
                        >
                          Add Staff Note
                        </button>
                      </div>
                    </form>

                    {/* List of Internal Notes */}
                    <div className="space-y-3">
                      {selectedTicket.internalNotes.length === 0 ? (
                        <div className="p-8 text-center text-slate-500 text-xs">
                          No internal notes logged on this ticket yet.
                        </div>
                      ) : (
                        selectedTicket.internalNotes.map((note) => (
                          <div
                            key={note.id}
                            className="p-3.5 rounded-xl bg-[#131d35] border border-white/5 space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-xs flex-wrap gap-1">
                              <span className="text-purple-300 font-medium">
                                {note.author} ({note.authorRole})
                              </span>
                              <span className="text-slate-400 text-[11px]">{note.timestamp}</span>
                            </div>
                            <p className="text-slate-200 text-xs whitespace-pre-wrap">{note.text}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 3: Resolution History Timeline */}
                {activeDrawerTab === 'history' && (
                  <div className="space-y-3 sm:space-y-4">
                    {selectedTicket.resolutionHistory.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 p-3 rounded-xl bg-[#131d35] border border-white/5"
                      >
                        <div className="w-2 h-2 rounded-full bg-purple-400 mt-1.5 shrink-0" />
                        <div className="space-y-0.5 flex-1 min-w-0">
                          <div className="flex items-center justify-between text-xs flex-wrap gap-1">
                            <span className="text-white font-medium">{item.action}</span>
                            <span className="text-slate-400 text-[11px]">{item.timestamp}</span>
                          </div>
                          <p className="text-slate-300 text-xs">{item.details}</p>
                          <p className="text-[11px] text-slate-400">By: {item.actor}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Footer Controls */}
              <div className="p-4 sm:p-5 border-t border-white/10 bg-[#0d1527] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <span className="text-slate-400">Assign Specialist:</span>
                  <select
                    value={selectedTicket.assignedTo?.name || ''}
                    onChange={(e) => handleAssignStaff(selectedTicket.id, e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-[#131d35] border border-white/10 text-white text-xs focus:outline-none cursor-pointer flex-1 sm:flex-initial"
                  >
                    <option value="">Unassigned</option>
                    {SUPPORT_STAFF.map((staff) => (
                      <option key={staff.name} value={staff.name}>
                        {staff.name} ({staff.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <span className="text-slate-400">Status:</span>
                  {(['Open', 'In Progress', 'Resolved'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      suppressHydrationWarning
                      onClick={() => handleUpdateStatus(selectedTicket.id, st)}
                      className={`px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition flex-1 sm:flex-initial text-center ${selectedTicket.status === st
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 2: Process Refund Gateway Modal */}
        {isRefundModalOpen && refundTicketToProcess && refundTicketToProcess.refund && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
            <div className="bg-[#0d1527] border border-amber-500/40 rounded-2xl sm:rounded-3xl w-full max-w-lg p-5 sm:p-6 space-y-5 sm:space-y-6 shadow-[0_0_50px_rgba(245,158,11,0.2)]">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-white">Process Merchant Refund</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Direct Cashfree / Razorpay Gateway Payment Reversal
                  </p>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => setIsRefundModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Refund Amount:</span>
                  <span className="text-white font-bold text-base">
                    ₹{refundTicketToProcess.refund.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Transaction ID:</span>
                  <span className="font-mono text-amber-200 truncate ml-2">{refundTicketToProcess.refund.transactionId}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Payment Gateway:</span>
                  <span className="text-white">{refundTicketToProcess.refund.gateway}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Merchant:</span>
                  <span className="text-white truncate ml-2">
                    {refundTicketToProcess.customerName} ({refundTicketToProcess.businessName})
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Stated Reason:</span>
                  <span className="text-slate-200 truncate ml-2">{refundTicketToProcess.refund.reason}</span>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 pt-2">
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => handleProcessRefund('Reject')}
                  className="cursor-pointer px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-medium text-center"
                >
                  Reject Request
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => handleProcessRefund('Approve')}
                  className="cursor-pointer px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/30 text-center"
                >
                  Approve &amp; Reverse ₹{refundTicketToProcess.refund.amount.toLocaleString()}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL 3: Create Support Ticket */}
        {isCreateModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in"
            onClick={handleCloseCreateModal}
          >
            <div
              className="bg-[#0b0e1b] border border-violet-500/40 rounded-2xl sm:rounded-[22px] w-full max-w-[640px] p-5 sm:p-6 space-y-4 shadow-[0_0_60px_rgba(139,92,246,0.25)] max-h-[92vh] overflow-y-auto purple-scrollbar relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <span>Create New Support Ticket</span>
                    <span className="text-lg">🎟️</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Log customer issue, billing dispute, or technical request
                  </p>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={handleCloseCreateModal}
                  className="p-1 rounded-lg text-slate-400 hover:text-white transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateNewTicket} className="space-y-3.5 text-xs">
                {/* Quick Customer Lookup */}
                <div className="relative">
                  <div className="flex items-center rounded-xl bg-[#12162b] border border-violet-500/35 focus-within:border-violet-400 focus-within:ring-1 focus-within:ring-violet-500/40 transition-all">
                    <Search className="w-4 h-4 text-violet-400 ml-3.5 shrink-0" />
                    <input
                      type="text"
                      value={customerLookupQuery}
                      onChange={(e) => {
                        setCustomerLookupQuery(e.target.value);
                        setIsLookupDropdownOpen(true);
                      }}
                      onFocus={() => setIsLookupDropdownOpen(true)}
                      placeholder="Quick Customer Lookup (Type business name, email, or store ID to auto-fill)"
                      className="w-full pl-2.5 pr-3.5 py-2.5 bg-transparent text-white placeholder-slate-400 text-xs focus:outline-none"
                    />
                    {customerLookupQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerLookupQuery('');
                          setIsLookupDropdownOpen(false);
                        }}
                        className="p-1 mr-2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Lookup Suggestions Dropdown */}
                  {isLookupDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-[#0f1325] border border-violet-500/30 rounded-xl shadow-2xl p-1.5 space-y-1">
                      <div className="px-2.5 py-1 text-[10px] uppercase font-semibold text-violet-400 tracking-wider">
                        Click merchant to auto-fill:
                      </div>
                      {filteredLookupCustomers.map((c) => (
                        <button
                          key={c.storeName}
                          type="button"
                          onClick={() => handleSelectLookupCustomer(c)}
                          className="w-full text-left px-3 py-2 rounded-lg hover:bg-violet-600/20 flex items-center justify-between transition-colors group cursor-pointer"
                        >
                          <div>
                            <div className="text-white font-medium text-xs group-hover:text-violet-200">{c.storeName}</div>
                            <div className="text-[11px] text-slate-400">
                              {c.customerName} • {c.email}
                            </div>
                          </div>
                          <span className="text-[10px] text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md border border-violet-500/20">
                            Auto-fill
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Business / Store Name & Customer Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1.5 text-xs">
                      Business / Store Name <span className="text-rose-400">*</span>
                    </label>
                    <div className="flex items-center rounded-xl bg-[#12162b] border border-slate-700/60 focus-within:border-violet-500 transition-all">
                      <Store className="w-4 h-4 text-slate-400 ml-3.5 shrink-0" />
                      <input
                        type="text"
                        required
                        suppressHydrationWarning
                        value={newTicketBusiness}
                        onChange={(e) => setNewTicketBusiness(e.target.value)}
                        placeholder="e.g. Royal Silks Store"
                        className="w-full pl-2.5 pr-3.5 py-2.5 bg-transparent text-white placeholder-slate-500 text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1.5 text-xs">
                      Customer Name <span className="text-rose-400">*</span>
                    </label>
                    <div className="flex items-center rounded-xl bg-[#12162b] border border-slate-700/60 focus-within:border-violet-500 transition-all">
                      <User className="w-4 h-4 text-slate-400 ml-3.5 shrink-0" />
                      <input
                        type="text"
                        required
                        suppressHydrationWarning
                        value={newTicketCustomer}
                        onChange={(e) => setNewTicketCustomer(e.target.value)}
                        placeholder="e.g. Ramesh Patel"
                        className="w-full pl-2.5 pr-3.5 py-2.5 bg-transparent text-white placeholder-slate-500 text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Customer Email & Contact Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1.5 text-xs">
                      Customer Email <span className="text-rose-400">*</span>
                    </label>
                    <div className="flex items-center rounded-xl bg-[#12162b] border border-slate-700/60 focus-within:border-violet-500 transition-all">
                      <Mail className="w-4 h-4 text-slate-400 ml-3.5 shrink-0" />
                      <input
                        type="email"
                        required
                        suppressHydrationWarning
                        value={newTicketEmail}
                        onChange={(e) => setNewTicketEmail(e.target.value)}
                        placeholder="merchant@domain.com"
                        className="w-full pl-2.5 pr-3.5 py-2.5 bg-transparent text-white placeholder-slate-500 text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1.5 text-xs">Contact Phone</label>
                    <div className="flex items-center rounded-xl bg-[#12162b] border border-slate-700/60 focus-within:border-violet-500 transition-all">
                      <Phone className="w-4 h-4 text-slate-400 ml-3.5 shrink-0" />
                      <input
                        type="tel"
                        suppressHydrationWarning
                        value={newTicketPhone}
                        onChange={(e) => setNewTicketPhone(e.target.value)}
                        placeholder="+91 98000 00000"
                        className="w-full pl-2.5 pr-3.5 py-2.5 bg-transparent text-white placeholder-slate-500 text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-slate-300 font-medium mb-1.5 text-xs">
                    Category <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCategoryDropdownOpen((prev) => !prev);
                          setIsStaffDropdownOpen(false);
                          setIsLookupDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#12162b] border border-slate-700/60 hover:border-slate-600 focus:border-violet-500 text-white flex items-center justify-between text-xs transition-all cursor-pointer min-h-[42px]"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <CreditCard className="w-4 h-4 text-amber-400 shrink-0" />
                          <span className="truncate">{newTicketCategory}</span>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                            isCategoryDropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isCategoryDropdownOpen && (
                        <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-[#0f1325] border border-violet-500/30 rounded-xl shadow-2xl py-1.5 max-h-48 overflow-y-auto purple-scrollbar">
                          {CATEGORY_OPTIONS.map((cat) => (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => {
                                setNewTicketCategory(cat);
                                setIsCategoryDropdownOpen(false);
                              }}
                              className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                                newTicketCategory === cat
                                  ? 'bg-violet-600/20 text-violet-300 font-medium'
                                  : 'text-slate-300 hover:bg-white/5'
                              }`}
                            >
                              <span>{cat}</span>
                              {newTicketCategory === cat && <Check className="w-3.5 h-3.5 text-violet-400" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                </div>

                {/* Refund amount if refund category */}
                {newTicketCategory === 'Refund Request' && (
                  <div>
                    <label className="block text-amber-300 font-medium mb-1.5">
                      Refund Amount (INR ₹)
                    </label>
                    <input
                      type="number"
                      suppressHydrationWarning
                      value={newTicketRefundAmount}
                      onChange={(e) => setNewTicketRefundAmount(e.target.value)}
                      placeholder="4999"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#131d35] border border-amber-500/40 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}

                {/* Ticket Subject */}
                <div>
                  <label className="block text-slate-300 font-medium mb-1.5 text-xs">
                    Ticket Subject <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    suppressHydrationWarning
                    value={newTicketSubject}
                    onChange={(e) => setNewTicketSubject(e.target.value)}
                    placeholder="e.g. Payment failure: My payment is stuck"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#12162b] border border-slate-700/60 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-violet-500 transition-all"
                  />
                </div>

                {/* Detailed Issue Description (Rich toolbar + Attachment bar) */}
                <div className="rounded-xl bg-[#12162b] border border-slate-700/60 focus-within:border-violet-500 transition-all overflow-hidden">
                  <div className="flex items-center justify-between px-3.5 pt-2.5 pb-1 border-b border-white/[0.04]">
                    <label className="text-slate-300 font-medium text-xs">
                      Detailed Issue Description <span className="text-rose-400">*</span>
                    </label>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <button
                        type="button"
                        title="Bold"
                        onClick={() => handleFormatText('bold')}
                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 hover:text-white transition-colors text-xs font-bold cursor-pointer"
                      >
                        B
                      </button>
                      <button
                        type="button"
                        title="Italic"
                        onClick={() => handleFormatText('italic')}
                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 hover:text-white transition-colors text-xs italic font-serif cursor-pointer"
                      >
                        I
                      </button>
                      <button
                        type="button"
                        title="Insert Link"
                        onClick={() => handleFormatText('link')}
                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="List"
                        onClick={() => handleFormatText('list')}
                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Code"
                        onClick={() => handleFormatText('code')}
                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    required
                    value={newTicketDesc}
                    onChange={(e) => setNewTicketDesc(e.target.value)}
                    placeholder="Provide transaction IDs, error details, or merchant concerns..."
                    className="w-full px-3.5 py-2 bg-transparent border-0 text-white placeholder-slate-500 text-xs focus:outline-none resize-none leading-relaxed min-h-[75px]"
                  />

                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleFileDrop}
                    className="border-t border-white/[0.05] px-3.5 py-2 bg-white/[0.02] flex items-center justify-between text-xs"
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                      id="ticket-file-upload"
                    />
                    <label
                      htmlFor="ticket-file-upload"
                      className="flex items-center gap-2 text-slate-400 hover:text-slate-200 cursor-pointer transition-colors"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-[11px] sm:text-xs">
                        {attachedFileName ? (
                          <span className="text-violet-300 font-medium">Attached: {attachedFileName}</span>
                        ) : (
                          'Drag & drop files here, or browse (Max 5MB)'
                        )}
                      </span>
                    </label>

                    {attachedFileName && (
                      <button
                        type="button"
                        onClick={() => setAttachedFileName(null)}
                        className="text-slate-400 hover:text-rose-400 p-0.5 rounded cursor-pointer"
                        title="Remove attached file"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Assign Specialist */}
                <div>
                  <label className="block text-slate-300 font-medium mb-1.5 text-xs">
                    Assign Specialist <span className="text-rose-400">*</span>
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setIsStaffDropdownOpen((prev) => !prev);
                        setIsCategoryDropdownOpen(false);
                        setIsLookupDropdownOpen(false);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#12162b] border border-slate-700/60 hover:border-slate-600 focus:border-violet-500 text-white flex items-center justify-between text-xs transition-all cursor-pointer min-h-[42px]"
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <User className="w-4 h-4 text-slate-400 shrink-0" />
                        <span className="text-slate-200 truncate">
                          {newTicketAssignedAgent ? newTicketAssignedAgent : 'Leave Unassigned (Queue for Dispatch)'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {/* 3 mini circular avatars stacked */}
                        <div className="flex items-center -space-x-1.5">
                          <Image
                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                            alt="Staff 1"
                            width={22}
                            height={22}
                            className="w-5 h-5 rounded-full border-2 border-[#12162b] object-cover"
                          />
                          <Image
                            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80"
                            alt="Staff 2"
                            width={22}
                            height={22}
                            className="w-5 h-5 rounded-full border-2 border-[#12162b] object-cover"
                          />
                          <Image
                            src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80"
                            alt="Staff 3"
                            width={22}
                            height={22}
                            className="w-5 h-5 rounded-full border-2 border-[#12162b] object-cover"
                          />
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform ${
                            isStaffDropdownOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {isStaffDropdownOpen && (
                      <div className="absolute left-0 right-0 bottom-full mb-1.5 z-30 bg-[#0f1325] border border-violet-500/30 rounded-xl shadow-2xl py-1.5 max-h-56 overflow-y-auto purple-scrollbar">
                        <button
                          type="button"
                          onClick={() => {
                            setNewTicketAssignedAgent('');
                            setIsStaffDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                            !newTicketAssignedAgent
                              ? 'bg-violet-600/20 text-violet-300 font-medium'
                              : 'text-slate-300 hover:bg-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            <span>Leave Unassigned (Queue for Dispatch)</span>
                          </div>
                          {!newTicketAssignedAgent && <Check className="w-3.5 h-3.5 text-violet-400" />}
                        </button>

                        {SUPPORT_STAFF.map((staff) => (
                          <button
                            key={staff.name}
                            type="button"
                            onClick={() => {
                              setNewTicketAssignedAgent(staff.name);
                              setIsStaffDropdownOpen(false);
                            }}
                            className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition-colors cursor-pointer ${
                              newTicketAssignedAgent === staff.name
                                ? 'bg-violet-600/20 text-violet-300 font-medium'
                                : 'text-slate-300 hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <Image
                                src={staff.avatar}
                                alt={staff.name}
                                width={24}
                                height={24}
                                className="w-6 h-6 rounded-full object-cover"
                              />
                              <div>
                                <div className="text-white font-medium">{staff.name}</div>
                                <div className="text-[10px] text-slate-400">{staff.role}</div>
                              </div>
                            </div>
                            {newTicketAssignedAgent === staff.name && <Check className="w-3.5 h-3.5 text-violet-400" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={handleCloseCreateModal}
                    className="cursor-pointer px-4 py-2 text-slate-400 hover:text-white text-xs font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-violet-600/30 transition-all flex items-center justify-center gap-1.5"
                  >
                    Create Support Ticket
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
    </div>
  );
}
