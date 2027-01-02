'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Image from 'next/image';
import { PaginationBar } from '@/components/PaginationBar';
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
  CheckCheck,
  Bot,
  LayoutGrid,
  MoreVertical,
  Star,
  RotateCcw,
  Calendar,
  Home,
  Layers,
  Flame,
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
  customerPhone?: string;
  customerAvatar: string;
  businessName?: string;
  businessTier?: 'Enterprise' | 'Pro' | 'Growth' | 'Starter';
  category: 'Payment & Billing' | 'AI Tools' | 'Feature Request' | 'Refund' | 'Account' | 'Storefront & Domain' | 'General Complaint' | 'Refund Request' | 'AI Generation Issue';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Pending Merchant' | 'Resolved' | 'Closed';
  subject: string;
  description: string;
  assignedTo?: {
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
  lastActivity?: string;
}

const SUPPORT_STAFF = [
  { name: 'Deepak Yadav', role: 'Lead Support Engineer', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80' },
  { name: 'Kratika Sharma', role: 'Billing & Ops Lead', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80' },
  { name: 'Vaishnavi Gupta', role: 'AI Model Specialist', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80' },
  { name: 'Amit Verma', role: 'Customer Success Manager', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80' },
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
    subject: 'Payment not going through',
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
    customerName: 'Rahul Mehta',
    customerEmail: 'rahul@email.com',
    customerPhone: '+91 98250 88991',
    customerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    businessName: 'Mehta Electronics',
    businessTier: 'Growth',
    category: 'AI Tools',
    priority: 'Medium',
    status: 'In Progress',
    subject: 'AI Reel not generating',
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
        actor: 'Rahul Mehta',
        timestamp: '17 Nov 2026, 09:20 AM',
        details: 'AI video generation queue issue reported.',
        type: 'creation',
      },
    ],
    slaDeadline: 'In 2 hours',
    isSlaBreached: false,
    createdAt: '17 Nov 2026, 09:20 AM',
    lastActivity: '30 mins ago',
  },
  {
    id: 'TKT-8950',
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
    description: 'Please add more templates for festival promotions and Diwali seasonal offers.',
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
        actor: 'Neha Gupta',
        timestamp: '16 Nov 2026, 06:15 PM',
        details: 'Feature suggestion logged for design templates.',
        type: 'creation',
      },
    ],
    slaDeadline: 'Completed',
    isSlaBreached: false,
    createdAt: '16 Nov 2026, 06:15 PM',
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

  const [activeStatusTab, setActiveStatusTab] = useState<'All' | 'Open' | 'In Progress' | 'Resolved' | 'Closed'>('All');
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [totalTickets, setTotalTickets] = useState(0);
  const pageSize = 5;
  const [apiStats, setApiStats] = useState<{
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    closed: number;
    pending: number;
    avgResponseTime: string;
  } | null>(null);

  const buildSupportUrl = (
    pageVal: number,
    rangeVal: string,
    statusVal: string,
    searchVal: string
  ) => {
    const params = new URLSearchParams({
      page: String(pageVal),
      limit: String(pageSize),
      range: rangeVal,
    });
    if (statusVal && statusVal !== 'All') params.set('status', statusVal);
    if (searchVal.trim()) params.set('search', searchVal.trim());
    return `/api/admin/support?${params.toString()}`;
  };

  const fetchAdminTickets = async (
    pageVal = currentPage,
    rangeVal = dateRange,
    statusVal = activeStatusTab,
    searchVal = debouncedSearch,
    forceRefresh = false
  ) => {
    try {
      const { cachedAdminFetch, clearAdminFetchCache, prefetchAdminFetch } = await import('@/lib/adminFetch');
      if (forceRefresh) {
        clearAdminFetchCache('/api/admin/support');
      }
      const url = buildSupportUrl(pageVal, rangeVal, statusVal, searchVal);
      const data = await cachedAdminFetch<{ tickets?: any[]; total?: number; stats?: any }>(
        url,
        30000
      );
      if (!data) return;
      const mapped = Array.isArray(data.tickets) ? data.tickets.map(mapBackendTicket) : [];
      setTickets(mapped);
      const totalVal = typeof data.total === 'number' ? data.total : mapped.length;
      setTotalTickets(totalVal);
      if (data.stats) {
        setApiStats(data.stats);
      }
      setSelectedTicket((prev) => (prev ? mapped.find((m: SupportTicket) => m.id === prev.id) || prev : null));
      if (pageVal * pageSize < totalVal) {
        prefetchAdminFetch(buildSupportUrl(pageVal + 1, rangeVal, statusVal, searchVal), 30000);
      }
    } catch (err) {
      console.error('Failed to fetch support tickets:', err);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [dateRange, activeStatusTab, debouncedSearch]);

  useEffect(() => {
    fetchAdminTickets(currentPage, dateRange, activeStatusTab, debouncedSearch);
  }, [currentPage, dateRange, activeStatusTab, debouncedSearch]);

  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [openActionMenu, setOpenActionMenu] = useState<{
    ticket: SupportTicket;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  useEffect(() => {
    if (!openActionMenu) return;
    const close = () => setOpenActionMenu(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenActionMenu(null);
    };
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('keydown', onKey);
    };
  }, [openActionMenu]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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

  // Dynamic metric counts from filtered backend stats / tickets
  const totalTicketsMetric = apiStats?.total ?? tickets.length;
  const resolvedTicketsMetric = apiStats?.resolved ?? tickets.filter((t) => t.status === 'Resolved').length;
  const pendingTicketsMetric =
    apiStats?.pending ??
    tickets.filter((t) => t.status === 'Open' || t.status === 'In Progress' || t.status === 'Pending Merchant').length;
  const avgResponseTimeMetric = apiStats?.avgResponseTime ?? (tickets.length === 0 ? '0 hrs' : '2.4 hrs');

  // Dynamic tab counts
  const countAll = apiStats?.total ?? tickets.length;
  const countOpen = apiStats?.open ?? tickets.filter((t) => t.status === 'Open').length;
  const countInProgress = apiStats?.inProgress ?? tickets.filter((t) => t.status === 'In Progress').length;
  const countResolved = apiStats?.resolved ?? tickets.filter((t) => t.status === 'Resolved').length;
  const countClosed = apiStats?.closed ?? tickets.filter((t) => t.status === 'Closed').length;

  // Tickets already filtered and paginated by the API route
  const filteredTickets = tickets;
  const totalPages = Math.max(1, Math.ceil(totalTickets / pageSize));
  const paginatedTickets = tickets;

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
    <div className="space-y-4 sm:space-y-6 max-w-7xl mx-auto pb-16 min-w-0">
      {/* Fullscreen Image Lightbox */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-[100] bg-slate-900/45 dark:bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setPreviewImage(null)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-slate-100/80 dark:bg-white/10 hover:bg-slate-100/80 dark:hover:bg-white/20 text-slate-900 dark:text-white cursor-pointer transition-colors"
            aria-label="Close image preview"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewImage.url}
            alt={previewImage.name || 'Full size screenshot'}
            onClick={(e) => e.stopPropagation()}
            className="max-w-[95vw] max-h-[85vh] object-contain rounded-xl shadow-2xl border border-slate-200/80 dark:border-white/10"
          />
          {previewImage.name && (
            <p className="mt-3 text-xs text-slate-700 dark:text-slate-300">{previewImage.name}</p>
          )}
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-white dark:bg-[#0f1d3a] border border-purple-500/50 text-slate-900 dark:text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span  className="font-normal">{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div
        className="rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-[#081226] border border-slate-200/80 dark:border-purple-500/30 p-4 sm:p-6 md:p-7 shadow-sm dark:shadow-[0_0_30px_rgba(125,54,250,0.12)] relative overflow-hidden"
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          {/* Breadcrumb, Title & Subtitle */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Home className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              <span className="text-slate-500">›</span>
              <span className="font-normal text-slate-700 dark:text-slate-300 truncate">
                Support &amp; Customer Management
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl text-slate-900 dark:text-white font-bold tracking-wide">
              Support &amp; Customer Management
            </h1>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-normal max-w-2xl leading-relaxed">
              Resolve customer queries, manage support tickets and provide better assistance.
            </p>
          </div>

          {/* Action Button: Create Ticket matching page theme */}
          <div className="flex items-center sm:self-center shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="w-full md:w-auto px-5 sm:px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border border-purple-400/30 text-white text-xs sm:text-sm font-semibold shadow-md shadow-purple-500/30 dark:shadow-purple-900/40 flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 active:scale-[0.98]"
            >
              <Send className="w-4 h-4 text-white shrink-0" />
              <span>Create Ticket</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Metric KPI Cards with Wave Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 w-full">
        {/* Card 1: Total Tickets */}
        <div className="rounded-2xl bg-white dark:bg-[#0b1428] border border-purple-500/35 shadow-[0_6px_20px_rgba(125,54,250,0.08)] dark:shadow-[0_0_20px_rgba(125,54,250,0.15)] p-4 flex items-center justify-between gap-2 min-w-0 overflow-hidden transition hover:border-purple-500/70">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-700 dark:text-purple-300 shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <span className="text-xs text-slate-700 dark:text-slate-300 font-normal truncate">
                Total Tickets
              </span>
            </div>
            <div className="pt-1">
              <p className="text-2xl text-slate-900 dark:text-white font-bold truncate">
                {totalTicketsMetric}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-normal flex items-center gap-1 pt-0.5 truncate">
                <span>•</span> <span className="truncate">{totalTicketsMetric} in selected range</span>
              </p>
            </div>
          </div>
          {/* Purple Sparkline Wave */}
          <svg className="w-16 sm:w-20 xl:w-24 h-10 sm:h-12 shrink-0" viewBox="0 0 100 40" fill="none">
            <defs>
              <linearGradient id="purpleWaveGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#be32ff" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
              <filter id="purpleFilterBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            <path
              d="M 5 28 Q 22 36 38 22 T 68 22 T 95 12"
              stroke="url(#purpleWaveGlow)"
              strokeWidth="2.5"
              fill="none"
              filter="url(#purpleFilterBlur)"
            />
          </svg>
        </div>

        {/* Card 2: Resolved Tickets */}
        <div className="rounded-2xl bg-white dark:bg-[#0b1428] border border-emerald-500/35 shadow-[0_6px_20px_rgba(16,185,129,0.08)] dark:shadow-[0_0_20px_rgba(16,185,129,0.15)] p-4 flex items-center justify-between gap-2 min-w-0 overflow-hidden transition hover:border-emerald-500/70">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0">
                <Check className="w-4 h-4" />
              </div>
              <span className="text-xs text-slate-700 dark:text-slate-300 font-normal truncate">
                Resolved Tickets
              </span>
            </div>
            <div className="pt-1">
              <p className="text-2xl text-slate-900 dark:text-white font-bold truncate">
                {resolvedTicketsMetric}
              </p>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-normal flex items-center gap-1 pt-0.5 truncate">
                <span>✓</span> <span className="truncate">{totalTicketsMetric > 0 ? Math.round((resolvedTicketsMetric / totalTicketsMetric) * 100) : 0}% resolution rate</span>
              </p>
            </div>
          </div>
          {/* Green Sparkline Wave */}
          <svg className="w-16 sm:w-20 xl:w-24 h-10 sm:h-12 shrink-0" viewBox="0 0 100 40" fill="none">
            <defs>
              <linearGradient id="greenWaveGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
              <filter id="greenFilterBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            <path
              d="M 5 30 Q 22 36 38 22 T 68 24 T 95 10"
              stroke="url(#greenWaveGlow)"
              strokeWidth="2.5"
              fill="none"
              filter="url(#greenFilterBlur)"
            />
          </svg>
        </div>

        {/* Card 3: Pending Tickets */}
        <div className="rounded-2xl bg-white dark:bg-[#0b1428] border border-amber-500/35 shadow-[0_6px_20px_rgba(245,158,11,0.08)] dark:shadow-[0_0_20px_rgba(245,158,11,0.15)] p-4 flex items-center justify-between gap-2 min-w-0 overflow-hidden transition hover:border-amber-500/70">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-700 dark:text-amber-300 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <span className="text-xs text-slate-700 dark:text-slate-300 font-normal truncate">
                Pending Tickets
              </span>
            </div>
            <div className="pt-1">
              <p className="text-2xl text-slate-900 dark:text-white font-bold truncate">
                {pendingTicketsMetric}
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-400 font-normal flex items-center gap-1 pt-0.5 truncate">
                <span>•</span> <span className="truncate">{totalTicketsMetric > 0 ? Math.round((pendingTicketsMetric / totalTicketsMetric) * 100) : 0}% pending queue</span>
              </p>
            </div>
          </div>
          {/* Amber Sparkline Wave */}
          <svg className="w-16 sm:w-20 xl:w-24 h-10 sm:h-12 shrink-0" viewBox="0 0 100 40" fill="none">
            <defs>
              <linearGradient id="amberWaveGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#fbbf24" />
              </linearGradient>
              <filter id="amberFilterBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            <path
              d="M 5 32 Q 25 35 45 25 T 72 26 T 95 14"
              stroke="url(#amberWaveGlow)"
              strokeWidth="2.5"
              fill="none"
              filter="url(#amberFilterBlur)"
            />
          </svg>
        </div>

        {/* Card 4: Avg. Response Time */}
        <div className="rounded-2xl bg-white dark:bg-[#0b1428] border border-blue-500/35 shadow-[0_6px_20px_rgba(59,130,246,0.08)] dark:shadow-[0_0_20px_rgba(59,130,246,0.15)] p-4 flex items-center justify-between gap-2 min-w-0 overflow-hidden transition hover:border-blue-500/70">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-700 dark:text-blue-300 shrink-0">
                <Star className="w-4 h-4" />
              </div>
              <span className="text-xs text-slate-700 dark:text-slate-300 font-normal truncate">
                Avg. Response Time
              </span>
            </div>
            <div className="pt-1">
              <p className="text-2xl text-slate-900 dark:text-white font-bold truncate">
                {avgResponseTimeMetric}
              </p>
              <p className="text-xs text-blue-600 dark:text-blue-400 font-normal flex items-center gap-1 pt-0.5 truncate">
                <span>•</span> <span className="truncate">{tickets.filter(t => t.isSlaBreached).length} SLA breached</span>
              </p>
            </div>
          </div>
          {/* Blue Sparkline Wave */}
          <svg className="w-16 sm:w-20 xl:w-24 h-10 sm:h-12 shrink-0" viewBox="0 0 100 40" fill="none">
            <defs>
              <linearGradient id="blueWaveGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#60a5fa" />
              </linearGradient>
              <filter id="blueFilterBlur" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            <path
              d="M 5 32 Q 22 36 42 22 T 70 20 T 95 12"
              stroke="url(#blueWaveGlow)"
              strokeWidth="2.5"
              fill="none"
              filter="url(#blueFilterBlur)"
            />
          </svg>
        </div>
      </div>

      {/* Filter Tabs & Search Controls Bar */}
      <div className="bg-white dark:bg-[#0b1428] p-3 sm:p-4 rounded-2xl border border-purple-500/25 dark:border-purple-500/30 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 shadow-[0_6px_20px_rgba(15,23,42,0.05)] dark:shadow-[0_0_20px_rgba(125,54,250,0.1)] min-w-0">
        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {/* All Tickets */}
          <button
            onClick={() => setActiveStatusTab('All')}
              className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition whitespace-nowrap ${
              activeStatusTab === 'All'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_15px_rgba(125,54,250,0.5)]'
                : 'border border-purple-500/30 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-purple-500/60'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>All Tickets ({countAll})</span>
          </button>

          {/* Open */}
          <button
            onClick={() => setActiveStatusTab('Open')}
              className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition whitespace-nowrap ${
              activeStatusTab === 'Open'
                ? 'bg-rose-500/20 border border-rose-500 text-rose-700 dark:text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
                : 'border border-rose-500/40 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-rose-500/70'
            }`}
          >
            <span className="w-2 h-2 rounded-full border border-rose-400 bg-rose-500/40" />
            <span>Open ({countOpen})</span>
          </button>

          {/* In Progress */}
          <button
            onClick={() => setActiveStatusTab('In Progress')}
              className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition whitespace-nowrap ${
              activeStatusTab === 'In Progress'
                ? 'bg-cyan-500/20 border border-cyan-500 text-cyan-700 dark:text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                : 'border border-cyan-500/40 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-cyan-500/70'
            }`}
          >
            <span className="w-2 h-2 rounded-full border border-cyan-400 bg-cyan-500/40" />
            <span>In Progress ({countInProgress})</span>
          </button>

          {/* Resolved */}
          <button
            onClick={() => setActiveStatusTab('Resolved')}
              className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition whitespace-nowrap ${
              activeStatusTab === 'Resolved'
                ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-700 dark:text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                : 'border border-emerald-500/40 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-emerald-500/70'
            }`}
          >
            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Resolved ({countResolved})</span>
          </button>

          {/* Closed */}
          <button
            onClick={() => setActiveStatusTab('Closed')}
              className={`cursor-pointer px-4 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 transition whitespace-nowrap ${
              activeStatusTab === 'Closed'
                ? 'bg-slate-700/40 border border-slate-500 text-slate-900 dark:text-white'
                : 'border border-purple-500/25 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-purple-500/50'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-purple-400" />
            <span>Closed ({countClosed})</span>
          </button>
        </div>

        {/* Right Controls: Date Range & Search Input */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0 min-w-0">
          {/* Date Range Dropdown */}
          <div className="relative shrink-0">
            <button
              onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
              className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-2 px-3.5 py-2 sm:py-1.5 rounded-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-slate-700/60 text-xs text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-purple-400 transition font-medium cursor-pointer whitespace-nowrap"
            >
              <span className="inline-flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                <span>{dateRange}</span>
              </span>
              <ChevronDown className="w-3 h-3 text-slate-500 dark:text-slate-400 shrink-0" />
            </button>
            {isDateDropdownOpen && (
              <div className="absolute left-0 sm:left-auto sm:right-0 top-10 sm:top-9 z-30 w-full sm:w-36 rounded-xl bg-white dark:bg-[#0c162d] border border-purple-500/40 shadow-2xl py-1 text-xs">
                {['Today', 'Last 7 Days', 'Last 30 Days', 'This Month', 'All Time'].map(d => (
                  <button
                    key={d}
                    onClick={() => {
                      setDateRange(d);
                      setCurrentPage(1);
                      setIsDateDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 transition font-normal cursor-pointer ${
                      dateRange === d ? 'text-purple-700 dark:text-purple-300 bg-purple-500/20' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/5'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-[210px] lg:w-[220px] min-w-0">
            <Search className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search tickets..."
              className="w-full pl-8 pr-7 py-2 sm:py-1.5 rounded-full bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-slate-700/60 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500/60 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tickets List (Responsive Mobile Cards + Desktop Table) */}
      <div className="bg-white dark:bg-[#081226] rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden shadow-xl min-w-0">
        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-slate-200/80 dark:divide-white/5">
          {paginatedTickets.length === 0 ? (
            <div className="py-10 px-4 text-center text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
              <HelpCircle className="w-8 h-8 text-slate-500" />
              <span className="text-sm">No support tickets found matching current filters.</span>
              <button
                onClick={() => {
                  setActiveStatusTab('All');
                  setSearchQuery('');
                }}
                className="cursor-pointer text-xs text-purple-600 dark:text-purple-400 underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            paginatedTickets.map((ticket) => (
              <div
                key={`mob-${ticket.id}`}
                onClick={() => {
                  setSelectedTicket(ticket);
                  setIsDetailDrawerOpen(true);
                  setActiveDrawerTab('conversation');
                  setOpenActionMenu(null);
                }}
                className="p-3.5 space-y-2.5 hover:bg-slate-50 dark:hover:bg-purple-900/10 transition-colors cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-full overflow-hidden relative shrink-0 border border-purple-500/30">
                      <Image
                        src={ticket.customerAvatar}
                        alt={ticket.customerName}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-mono text-[11px] font-semibold text-purple-700 dark:text-purple-300 shrink-0">
                          {ticket.id}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <p className="text-slate-900 dark:text-white text-xs font-semibold truncate">
                          {ticket.customerName}
                        </p>
                      </div>
                      <p className="text-slate-500 dark:text-slate-400 text-[11px] truncate">
                        {ticket.customerEmail}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (openActionMenu?.ticket.id === ticket.id) {
                        setOpenActionMenu(null);
                        return;
                      }
                      const rect = e.currentTarget.getBoundingClientRect();
                      const menuWidth = 180;
                      const openUp = window.innerHeight - rect.bottom < 190;
                      setOpenActionMenu({
                        ticket,
                        top: openUp ? rect.top - 6 : rect.bottom + 6,
                        left: Math.max(
                          8,
                          Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)
                        ),
                        openUp,
                      });
                    }}
                    className="p-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 shrink-0 cursor-pointer"
                    aria-label={`Actions for ${ticket.id}`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-0.5 min-w-0">
                  <p className="text-slate-900 dark:text-white text-xs font-semibold line-clamp-1">
                    {ticket.subject}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] line-clamp-2">
                    {ticket.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5 text-[10.5px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-700 dark:text-blue-300 font-medium">
                      {ticket.category}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full border font-medium ${
                      ticket.priority === 'High' || ticket.priority === 'Critical'
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-700 dark:text-rose-300'
                        : ticket.priority === 'Medium'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                        : 'bg-indigo-500/15 border-indigo-500/40 text-indigo-700 dark:text-indigo-300'
                    }`}>
                      {ticket.priority}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full border font-medium ${
                      ticket.status === 'Open'
                        ? 'bg-purple-500/15 border-purple-500/40 text-purple-700 dark:text-purple-300'
                        : ticket.status === 'In Progress'
                        ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-700 dark:text-cyan-300'
                        : ticket.status === 'Resolved'
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700/60 text-slate-700 dark:text-slate-300'
                    }`}>
                      {ticket.status}
                    </span>
                  </div>
                  <span className="text-slate-500 dark:text-slate-400 text-[10px]">
                    {ticket.createdAt}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop / Tablet Table View */}
        <div className="hidden md:block overflow-x-auto xl:overflow-x-visible purple-scrollbar">
          <table className="w-full min-w-[760px] xl:min-w-0 xl:table-fixed text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/10 bg-slate-50/90 dark:bg-[#060c18]/60 text-slate-600 dark:text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                <th className="py-3.5 pl-4 pr-2 w-[82px] whitespace-nowrap">Ticket ID</th>
                <th className="py-3.5 px-2.5 whitespace-nowrap">Customer</th>
                <th className="py-3.5 px-2.5 whitespace-nowrap">Subject</th>
                <th className="py-3.5 px-2 w-[116px] whitespace-nowrap">Category</th>
                <th className="py-3.5 px-2 w-[84px] whitespace-nowrap">Priority</th>
                <th className="py-3.5 px-2 w-[92px] whitespace-nowrap">Status</th>
                <th className="py-3.5 px-2 w-[104px] whitespace-nowrap">Created</th>
                <th className="py-3.5 pl-2 pr-4 w-[66px] text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/5">
              {paginatedTickets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 dark:text-slate-400 font-normal">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <HelpCircle className="w-8 h-8 text-slate-600" />
                      <span className="text-sm font-normal">No support tickets found matching current filters.</span>
                      <button
                        onClick={() => {
                          setActiveStatusTab('All');
                          setSearchQuery('');
                        }}
                        className="cursor-pointer text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 underline font-normal"
                      >
                        Clear filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedTickets.map(ticket => (
                  <tr
                    key={ticket.id}
                    onClick={() => {
                      setSelectedTicket(ticket);
                      setIsDetailDrawerOpen(true);
                      setActiveDrawerTab('conversation');
                      setOpenActionMenu(null);
                    }}
                    className="hover:bg-slate-100/80 dark:hover:bg-purple-900/10 transition-colors group cursor-pointer"
                  >
                    {/* Column 1: Ticket ID */}
                    <td className="py-3 pl-4 pr-2 whitespace-nowrap">
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-200 text-xs">
                        {ticket.id}
                      </span>
                    </td>

                    {/* Column 2: Customer */}
                    <td className="py-3 px-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-full overflow-hidden relative shrink-0 border border-purple-500/30">
                          <Image
                            src={ticket.customerAvatar}
                            alt={ticket.customerName}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-slate-900 dark:text-white text-xs truncate font-semibold">
                            {ticket.customerName}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400 text-[11px] truncate font-normal">
                            {ticket.customerEmail}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Column 3: Subject */}
                    <td className="py-3 px-2.5">
                      <div className="space-y-0.5 min-w-0 w-full text-left">
                        <p className="text-slate-900 dark:text-white text-xs font-semibold truncate group-hover:text-purple-700 dark:group-hover:text-purple-300 transition-colors">
                          {ticket.subject}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] font-normal truncate">
                          {ticket.description}
                        </p>
                      </div>
                    </td>

                    {/* Column 4: Category Badge */}
                    <td className="py-3 px-2">
                      {ticket.category === 'Payment & Billing' ? (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] max-w-full bg-blue-500/15 border border-blue-500/40 text-blue-700 dark:text-blue-300"
                        >
                          <CreditCard className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span className="font-medium truncate">Payment &amp; Billing</span>
                        </span>
                      ) : ticket.category === 'AI Tools' || ticket.category === 'AI Generation Issue' ? (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] max-w-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                        >
                          <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span className="font-medium truncate">AI Tools</span>
                        </span>
                      ) : ticket.category === 'Feature Request' ? (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] max-w-full bg-purple-500/15 border border-purple-500/40 text-purple-700 dark:text-purple-300"
                        >
                          <Star className="w-3 h-3 text-purple-600 dark:text-purple-400 shrink-0" />
                          <span className="font-medium truncate">Feature Request</span>
                        </span>
                      ) : ticket.category === 'Refund' || ticket.category === 'Refund Request' ? (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] max-w-full bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-300"
                        >
                          <RotateCcw className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                          <span className="font-medium truncate">Refund</span>
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] max-w-full bg-blue-500/15 border border-blue-500/40 text-blue-700 dark:text-blue-300"
                        >
                          <User className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span className="font-medium truncate">{ticket.category}</span>
                        </span>
                      )}
                    </td>

                    {/* Column 5: Priority Pill */}
                    <td className="py-3 px-2 whitespace-nowrap">
                      {ticket.priority === 'High' || ticket.priority === 'Critical' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-300 font-medium">
                          <Flame className="w-3 h-3 text-rose-600 dark:text-rose-400 fill-rose-400/20 shrink-0" />
                          <span>{ticket.priority}</span>
                        </span>
                      ) : ticket.priority === 'Medium' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-300 font-medium">
                          <Flame className="w-3 h-3 text-amber-600 dark:text-amber-400 fill-amber-400/20 shrink-0" />
                          <span>Medium</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-indigo-500/15 border border-indigo-500/40 text-indigo-700 dark:text-indigo-300 font-medium">
                          <Flame className="w-3 h-3 text-indigo-600 dark:text-indigo-400 fill-indigo-400/20 shrink-0" />
                          <span>Low</span>
                        </span>
                      )}
                    </td>

                    {/* Column 6: Status Pill */}
                    <td className="py-3 px-2 whitespace-nowrap">
                      {ticket.status === 'Open' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-purple-500/15 border border-purple-500/40 text-purple-700 dark:text-purple-300 font-medium">
                          <Flame className="w-3 h-3 text-purple-600 dark:text-purple-400 fill-purple-400/20 shrink-0" />
                          <span>Open</span>
                        </span>
                      ) : ticket.status === 'In Progress' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-cyan-500/15 border border-cyan-500/40 text-cyan-700 dark:text-cyan-300 font-medium">
                          <Plus className="w-3 h-3 text-cyan-600 dark:text-cyan-400 shrink-0" />
                          <span>In Progress</span>
                        </span>
                      ) : ticket.status === 'Resolved' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/15 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-medium">
                          <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>Resolved</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                          <span>{ticket.status}</span>
                        </span>
                      )}
                    </td>

                    {/* Column 7: Created */}
                    <td className="py-3 px-2 whitespace-nowrap">
                      <span className="font-normal text-slate-600 dark:text-slate-300 text-[11px] block truncate">
                        {ticket.createdAt}
                      </span>
                    </td>

                    {/* Column 8: Actions (3-dot dropdown trigger) */}
                    <td
                      className="py-3 pl-2 pr-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (openActionMenu?.ticket.id === ticket.id) {
                            setOpenActionMenu(null);
                            return;
                          }
                          const rect = e.currentTarget.getBoundingClientRect();
                          const menuWidth = 180;
                          const openUp = window.innerHeight - rect.bottom < 190;
                          setOpenActionMenu({
                            ticket,
                            top: openUp ? rect.top - 6 : rect.bottom + 6,
                            left: Math.max(
                              8,
                              Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)
                            ),
                            openUp,
                          });
                        }}
                        className="p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-purple-500/15 hover:border-purple-500/40 text-slate-600 dark:text-slate-300 hover:text-purple-700 dark:hover:text-white transition cursor-pointer inline-flex items-center justify-center"
                        title="Ticket actions"
                        aria-label={`Actions for ${ticket.id}`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer with Dynamic Pagination */}
        <PaginationBar
          currentPage={currentPage}
          totalItems={totalTickets}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          itemLabel="tickets"
          variant="inline"
          className="border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#081226]"
        />
      </div>

      {/* MODAL 1: Ticket Details, Internal Notes & Resolution History Drawer */}
      {isDetailDrawerOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-slate-50 dark:bg-[#0b1528] border border-purple-500/30 rounded-2xl sm:rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200/80 dark:border-white/10 flex items-start justify-between gap-4 bg-gradient-to-r from-purple-50/80 dark:from-purple-950/30 to-transparent">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-purple-700 dark:text-purple-300 text-xs bg-purple-500/20 px-2.5 py-0.5 rounded-full border border-purple-500/40">
                    {selectedTicket.id}
                  </span>
                  <span className="text-xs text-slate-700 dark:text-slate-300 font-normal bg-slate-100/80 dark:bg-white/5 px-2 py-0.5 rounded-full">
                    {selectedTicket.businessTier || 'Pro'} Tier
                  </span>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full border ${
                    selectedTicket.status === 'Open' ? 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.2)]' :
                    selectedTicket.status === 'In Progress' ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-500/40' :
                    selectedTicket.status === 'Pending Merchant' ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40' :
                    selectedTicket.status === 'Resolved' ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/40' :
                    'bg-slate-700/40 text-slate-500 dark:text-slate-400 border-slate-600/40'
                  }`}>
                    {selectedTicket.status}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${
                    selectedTicket.priority === 'Critical' ? 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/40' :
                    selectedTicket.priority === 'High' ? 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-500/30' :
                    'bg-slate-500/20 text-slate-700 dark:text-slate-300 border-slate-500/30'
                  }`}>
                    {selectedTicket.priority} Priority
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-normal flex items-center gap-1">
                    <Clock className="w-3 h-3" /> SLA: {selectedTicket.slaDeadline}
                  </span>
                </div>

                <h2 className="text-base sm:text-xl text-slate-900 dark:text-white font-bold break-words leading-snug">
                  {selectedTicket.subject}
                </h2>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-normal">
                    <Building2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    {selectedTicket.businessName}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-normal">
                    <User className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    {selectedTicket.customerName}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-normal">
                    <Mail className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    {selectedTicket.customerEmail}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-normal">
                    <Phone className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    {selectedTicket.customerPhone}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setIsDetailDrawerOpen(false)}
                className="cursor-pointer p-1.5 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-100/80 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Subnav Tabs */}
            <div className="px-4 sm:px-6 border-b border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#081226] flex flex-wrap items-center gap-2 sm:gap-4 text-xs">
              <button
                onClick={() => setActiveDrawerTab('conversation')}
              className={`py-3 font-medium border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeDrawerTab === 'conversation'
                    ? 'border-purple-500 text-purple-700 dark:text-purple-300'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Issue &amp; Reply</span>
              </button>

              <button
                onClick={() => setActiveDrawerTab('notes')}
              className={`py-3 font-medium border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeDrawerTab === 'notes'
                    ? 'border-purple-500 text-purple-700 dark:text-purple-300'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Internal Notes ({selectedTicket.internalNotes.length})</span>
              </button>

              <button
                onClick={() => setActiveDrawerTab('history')}
              className={`py-3 font-medium border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeDrawerTab === 'history'
                    ? 'border-purple-500 text-purple-700 dark:text-purple-300'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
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
                  <div className="bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 p-4 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span  className="text-slate-900 dark:text-white font-normal">{selectedTicket.customerName} (Merchant)</span>
                      </span>
                      <span  className="font-normal">{selectedTicket.createdAt}</span>
                    </div>
                    <p  className="text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-normal leading-relaxed whitespace-pre-wrap">
                      {selectedTicket.description}
                    </p>

                    {/* Refund Badge inside box if applicable */}
                    {selectedTicket.refund && (
                      <div className="mt-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span  className="text-xs text-amber-700 dark:text-amber-300 font-normal block">
                            Attached Refund Request: ₹{selectedTicket.refund.amount.toLocaleString()} ({selectedTicket.refund.status})
                          </span>
                          <span  className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                            Gateway: {selectedTicket.refund.gateway} • Txn ID: {selectedTicket.refund.transactionId}
                          </span>
                        </div>
                        {selectedTicket.refund.status === 'Pending Approval' && (
                          <button
                            onClick={() => {
                              setRefundTicketToProcess(selectedTicket);
                              setIsRefundModalOpen(true);
                            }}
              className="cursor-pointer px-3 py-1.5 rounded-lg bg-amber-500 text-black text-xs font-normal hover:bg-amber-400 transition-colors"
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
                              : 'bg-white dark:bg-[#081226] border-slate-200/80 dark:border-white/10 mr-6'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                            <span className="text-slate-900 dark:text-white font-normal">{msg.senderName}</span>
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
                                    <CheckCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                                  ) : msg.status === 'delivered' ? (
                                    <CheckCheck className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                                  ) : (
                                    <Check className="w-3.5 h-3.5 text-slate-500" />
                                  )}
                                </span>
                              )}
                            </span>
                          </div>
                          <p className="text-slate-800 dark:text-slate-200 font-normal whitespace-pre-wrap">{msg.text}</p>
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
                                  className="max-h-56 rounded-lg border border-slate-200/80 dark:border-white/10 object-contain bg-slate-100/70 dark:bg-black/30 hover:opacity-90 transition-opacity"
                                />
                              </button>
                              {msg.imageName && (
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{msg.imageName}</p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Form to Merchant */}
                  <form onSubmit={handleSendMerchantReply} className="space-y-3">
                    <label  className="text-xs text-slate-700 dark:text-slate-300 font-semibold flex items-center gap-2">
                      <Send className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>Send Official Reply / Resolution Update to Merchant:</span>
                    </label>
                    <textarea
                      value={merchantReplyText}
                      onChange={e => setMerchantReplyText(e.target.value)}
                      rows={3}
                      placeholder="Type official reply to merchant... (Dispatches instant Email & WhatsApp notification)"
              className="w-full p-3 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors"
                    />
                    <div className="flex items-center justify-between">
                      <span  className="text-[11px] text-slate-500 font-normal">
                        Automatically changes status to &apos;Pending Merchant&apos;
                      </span>
                      <button
                        type="submit"
                        disabled={!merchantReplyText.trim()}
                        className="cursor-pointer px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border border-purple-400/30 text-white text-xs font-semibold shadow-md shadow-purple-500/30 dark:shadow-purple-900/40 flex items-center gap-1.5 transition disabled:cursor-not-allowed active:scale-[0.98]"
                      >
                        <Send className="w-3.5 h-3.5 shrink-0" />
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
                  <form onSubmit={handleAddInternalNote} className="space-y-3 bg-white dark:bg-[#081226] p-4 rounded-2xl border border-purple-500/20">
                    <div className="flex items-center justify-between text-xs text-purple-700 dark:text-purple-300">
                      <span className="flex items-center gap-1.5 font-normal">
                        <Lock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                        <span >Internal Staff Note (Confidential • Invisible to Merchant)</span>
                      </span>
                    </div>
                    <textarea
                      value={newStaffNote}
                      onChange={e => setNewStaffNote(e.target.value)}
                      rows={2}
                      placeholder="Add investigation findings, gateway logs, or coordination notes for colleagues..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={!newStaffNote.trim()}
                        className="cursor-pointer px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border border-purple-400/30 text-white text-xs font-semibold shadow-md shadow-purple-500/30 dark:shadow-purple-900/40 flex items-center gap-1.5 transition disabled:cursor-not-allowed active:scale-[0.98]"
                      >
                        <Plus className="w-3.5 h-3.5 shrink-0" />
                        <span>Add Staff Note</span>
                      </button>
                    </div>
                  </form>

                  {/* List of Internal Notes */}
                  <div className="space-y-3">
                    {selectedTicket.internalNotes.length === 0 ? (
                      <div className="p-8 text-center text-slate-500 text-xs font-normal">
                        No internal staff notes recorded yet for this ticket.
                      </div>
                    ) : (
                      selectedTicket.internalNotes.map(note => (
                        <div key={note.id} className="p-4 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/5 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span  className="text-purple-700 dark:text-purple-300 font-normal flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5" />
                              {note.author} <span className="text-slate-500">({note.authorRole})</span>
                            </span>
                            <span  className="text-slate-500 text-[11px] font-normal">
                              {note.timestamp}
                            </span>
                          </div>
                          <p  className="text-slate-700 dark:text-slate-300 text-xs font-normal leading-relaxed">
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
                        <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-white dark:bg-[#081226] border-2 border-purple-500 flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                        </div>
                        <div className="bg-white dark:bg-[#081226] p-3.5 rounded-xl border border-slate-200/80 dark:border-white/5 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span  className="text-slate-900 dark:text-white font-normal flex items-center gap-1.5">
                              {hist.action}
                            </span>
                            <span  className="text-slate-500 text-[11px] font-normal">
                              {hist.timestamp}
                            </span>
                          </div>
                          <p  className="text-slate-500 dark:text-slate-400 text-xs font-normal">
                            {hist.details}
                          </p>
                          <div className="text-[10px] text-purple-400/80 font-normal pt-0.5">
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
            <div className="p-4 sm:p-5 border-t border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#081226] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-normal">Assignee:</span>
                <select
                  value={selectedTicket.assignedTo?.name || ''}
                  onChange={e => handleAssignAgent(selectedTicket.id, e.target.value)}
                  className="bg-slate-50 dark:bg-[#0b162c] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white rounded-xl px-2.5 py-1.5 font-medium text-xs focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option value="" className="bg-white dark:bg-[#0b162c] text-slate-900 dark:text-white">Unassigned</option>
                  {SUPPORT_STAFF.map(s => (
                    <option key={s.name} value={s.name} className="bg-white dark:bg-[#0b162c] text-slate-900 dark:text-white">{s.name} ({s.role})</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedTicket.id, 'In Progress')}
                  className="cursor-pointer px-3.5 py-1.5 rounded-xl bg-purple-500/15 text-purple-700 dark:text-purple-300 hover:bg-purple-500/25 border border-purple-500/30 font-medium transition"
                >
                  Mark In Progress
                </button>

                <button
                  type="button"
                  onClick={() => handleUpdateStatus(selectedTicket.id, 'Resolved')}
                  className="cursor-pointer px-3.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30 font-medium flex items-center gap-1.5 transition"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark Resolved</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDetailDrawerOpen(false)}
                  className="cursor-pointer px-4 py-1.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200/80 dark:hover:bg-white/20 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-white font-medium transition"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-slate-50 dark:bg-[#0b1528] border border-amber-500/40 rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto purple-scrollbar p-5 sm:p-6 space-y-5 shadow-[0_0_50px_rgba(245,158,11,0.2)]">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3  className="text-lg text-slate-900 dark:text-white font-bold">
                    Process Merchant Refund
                  </h3>
                  <p  className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                    Ticket: {refundTicketToProcess.id} • {refundTicketToProcess.businessName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsRefundModalOpen(false);
                  setRefundTicketToProcess(null);
                }}
                className="cursor-pointer p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Refund Details Summary Card */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-white/5">
                <span  className="text-xs text-slate-500 dark:text-slate-400 font-normal">Refund Amount:</span>
                <span  className="text-xl text-amber-700 dark:text-amber-300 font-bold">
                  ₹{refundTicketToProcess.refund.amount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span  className="text-slate-500 dark:text-slate-400 font-normal">Gateway Reference:</span>
                <span  className="text-slate-800 dark:text-slate-200 font-mono font-normal">
                  {refundTicketToProcess.refund.transactionId}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span  className="text-slate-500 dark:text-slate-400 font-normal">Payment Method:</span>
                <span  className="text-slate-800 dark:text-slate-200 font-normal">
                  {refundTicketToProcess.refund.gateway}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span  className="text-slate-500 dark:text-slate-400 font-normal">Customer / Merchant:</span>
                <span  className="text-slate-800 dark:text-slate-200 font-normal">
                  {refundTicketToProcess.customerName}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200/80 dark:border-white/5">
                <span  className="text-[11px] text-slate-500 font-normal block">Reason:</span>
                <p  className="text-xs text-slate-700 dark:text-slate-300 font-normal italic">
                  &quot;{refundTicketToProcess.refund.reason}&quot;
                </p>
              </div>
            </div>

            {/* Gateway Reversal Notice */}
            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-700 dark:text-purple-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
              <span  className="font-normal">
                Approving this refund will immediately reverse the amount via Razorpay API and notify the merchant via SMS &amp; Email.
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => handleProcessRefund('Reject')}
              className="cursor-pointer px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-700 dark:text-rose-300 border border-rose-500/40 text-xs font-medium transition-colors"
              >
                Reject Request
              </button>
              <button
                onClick={() => handleProcessRefund('Approve')}
                style={{ background: 'linear-gradient(90deg, #10b981 0%, #059669 100%)' }}
                className="cursor-pointer px-5 py-2.5 rounded-xl text-slate-900 dark:text-white text-xs font-medium shadow-lg shadow-emerald-500/20 hover:opacity-95 transition-all flex items-center gap-1.5"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="glass-card bg-slate-50 dark:bg-[#0b1528] border border-purple-500/30 rounded-3xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(125,54,250,0.25)]">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-200/80 dark:border-white/10 flex items-center justify-between bg-gradient-to-r from-purple-50/90 dark:from-purple-950/40 to-transparent">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-400">
                  <Headphones className="w-4 h-4" />
                </div>
                <div>
                  <h3  className="text-lg text-slate-900 dark:text-white font-bold">
                    Create / Log Support Ticket
                  </h3>
                  <p  className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                    Log merchant complaints, AI issues, payment errors, or refund cases
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="cursor-pointer p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleCreateNewTicket} className="p-6 overflow-y-auto purple-scrollbar space-y-5 flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {/* Business Name */}
                <div className="space-y-2">
                  <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Business / Store Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTicketBusiness}
                    onChange={e => setNewTicketBusiness(e.target.value)}
                    placeholder="e.g. Surat Sarees Emporium"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>

                {/* Customer Contact Name */}
                <div className="space-y-2">
                  <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Customer / Merchant Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTicketCustomer}
                    onChange={e => setNewTicketCustomer(e.target.value)}
                    placeholder="e.g. Rajesh Kumar"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {/* Email */}
                <div className="space-y-2">
                  <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={newTicketEmail}
                    onChange={e => setNewTicketEmail(e.target.value)}
                    placeholder="merchant@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={newTicketPhone}
                    onChange={e => setNewTicketPhone(e.target.value)}
                    placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {/* Category */}
                <div className="space-y-2">
                  <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Category *
                  </label>
                  <select
                    value={newTicketCategory}
                    onChange={e => setNewTicketCategory(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-medium focus:outline-none cursor-pointer"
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
                  <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                    Priority Level *
                  </label>
                  <select
                    value={newTicketPriority}
                    onChange={e => setNewTicketPriority(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-medium focus:outline-none cursor-pointer"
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
                  <label  className="block text-xs text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-1.5 mb-1.5">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>Refund Amount Claimed (₹ INR) *</span>
                  </label>
                  <input
                    type="number"
                    value={newTicketRefundAmount}
                    onChange={e => setNewTicketRefundAmount(e.target.value)}
                    placeholder="e.g. 4999"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              )}

              {/* Subject */}
              <div className="space-y-2">
                <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                  Ticket Subject / Summary *
                </label>
                <input
                  type="text"
                  required
                  value={newTicketSubject}
                  onChange={e => setNewTicketSubject(e.target.value)}
                  placeholder="e.g. Double payment deduction on UPI renewal"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              {/* Detailed Description */}
              <div className="space-y-2">
                <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                  Detailed Issue Description
                </label>
                <textarea
                  rows={3}
                  value={newTicketDesc}
                  onChange={e => setNewTicketDesc(e.target.value)}
                  placeholder="Provide transaction IDs, error codes, prompt strings or customer concerns..."
              className="w-full p-3.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs font-medium focus:outline-none focus:border-purple-500 transition-colors leading-relaxed"
                />
              </div>

              {/* Assign Agent */}
              <div className="space-y-2">
                <label  className="block text-xs text-slate-700 dark:text-slate-300 font-semibold mb-1.5">
                  Assign Staff Specialist
                </label>
                <select
                  value={newTicketAssignedAgent}
                  onChange={e => setNewTicketAssignedAgent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#081226] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-white text-xs font-medium focus:outline-none cursor-pointer"
                >
                  <option value="">Leave Unassigned (Queue for Dispatch)</option>
                  {SUPPORT_STAFF.map(s => (
                    <option key={s.name} value={s.name}>{s.name} — {s.role}</option>
                  ))}
                </select>
              </div>

              {/* Submit / Cancel */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/80 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="cursor-pointer px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-white hover:bg-slate-200/80 dark:hover:bg-white/20 border border-slate-200/80 dark:border-white/10 text-xs font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 border border-purple-400/30 text-white text-xs font-semibold shadow-md shadow-purple-500/30 dark:shadow-purple-900/40 flex items-center gap-1.5 transition active:scale-[0.98]"
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Create Ticket</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating 3-Dot Ticket Action Menu */}
      {openActionMenu && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            top: openActionMenu.top,
            left: openActionMenu.left,
            transform: openActionMenu.openUp ? 'translateY(-100%)' : undefined,
          }}
          className="fixed z-[80] w-44 rounded-xl bg-white dark:bg-[#0c162d] border border-slate-200 dark:border-purple-500/40 shadow-xl py-1.5 text-xs"
        >
          {(openActionMenu.ticket.category === 'Refund' || openActionMenu.ticket.category === 'Refund Request') &&
            openActionMenu.ticket.refund && (
              <button
                type="button"
                onClick={() => {
                  setRefundTicketToProcess(openActionMenu.ticket);
                  setIsRefundModalOpen(true);
                  setOpenActionMenu(null);
                }}
                className="w-full text-left px-3.5 py-2 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-500/15 flex items-center gap-2.5 font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Process Refund</span>
              </button>
            )}

          <button
            type="button"
            onClick={() => {
              handleUpdateStatus(
                openActionMenu.ticket.id,
                openActionMenu.ticket.status === 'Resolved' ? 'Open' : 'Resolved'
              );
              setOpenActionMenu(null);
            }}
            className="w-full text-left px-3.5 py-2 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-500/15 flex items-center gap-2.5 font-medium cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark as {openActionMenu.ticket.status === 'Resolved' ? 'Open' : 'Resolved'}</span>
          </button>

          <div className="my-1 border-t border-slate-200/80 dark:border-white/10" />

          <button
            type="button"
            onClick={() => {
              handleDeleteTicket(openActionMenu.ticket.id);
              setOpenActionMenu(null);
            }}
            className="w-full text-left px-3.5 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 flex items-center gap-2.5 font-medium cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Ticket</span>
          </button>
        </div>
      )}
    </div>
  );
}
