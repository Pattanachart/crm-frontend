// ============================================================
// components/icons/crm-icons.ts — Central Icon Registry
// Single Source of Truth for all CRM icons
// Ref: docs/frontend/icons.md
// ============================================================
import {
  // Navigation
  LayoutDashboard,
  Users,
  Wallet,
  CheckSquare,
  Mail,
  TrendingUp,
  TrendingDown,
  BarChart3,

  // CRUD Actions
  Plus,
  Pencil,
  Trash2,
  Eye,

  // Table / Search
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Filter,
  X,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronLeft,

  // Status
  CheckCircle,
  AlertCircle,
  AlertTriangle,

  // Dashboard KPI
  DollarSign,
  UserPlus,
  ClipboardList,
  CalendarClock,

  // Portfolio Activity
  ArrowDownToLine,
  ArrowUpFromLine,
  RefreshCw,

  // Client Profile
  User,
  Phone,
  MessageSquare,
  ArrowLeft,
  PieChart,
  Calendar,
  FileText,
  Handshake,

  // System
  Bell,
  ShieldAlert,
  FileLock,
  History,
  ArrowRight,
  Loader2,
  Settings,
  LogOut,
  Sun,
  Moon,
} from "lucide-vue-next";

export const CRMIcons = {
  // ── Navigation ─────────────────────────────────────────
  Dashboard: LayoutDashboard,
  Clients: Users,
  Portfolio: Wallet,
  Tasks: CheckSquare,
  Communications: Mail,
  Analytics: BarChart3,

  // ── CRUD Actions ───────────────────────────────────────
  Add: Plus,
  Edit: Pencil,
  Delete: Trash2,
  View: Eye,
  Back: ArrowLeft,
  Next: ChevronRight,
  Close: X,
  Plus: Plus,

  // ── Table / Search ─────────────────────────────────────
  Search: Search,
  Sort: ArrowUpDown,
  SortAsc: ArrowUp,
  SortDesc: ArrowDown,
  Filter: Filter,
  FirstPage: ChevronsLeft,
  LastPage: ChevronsRight,
  PrevPage: ChevronLeft,
  NextPage: ChevronRight,
  ChevronsLeft: ChevronsLeft,
  ChevronsRight: ChevronsRight,
  ChevronLeft: ChevronLeft,

  // ── Status ─────────────────────────────────────────────
  Success: CheckCircle,
  Error: AlertCircle,
  Warning: AlertTriangle,

  // ── Dashboard KPI ──────────────────────────────────────
  TotalClients: Users,
  TotalAUM: DollarSign,
  NewClients: UserPlus,
  Renewals: ClipboardList,
  Overdue: AlertTriangle,
  AUMGrowth: TrendingUp,

  // ── Portfolio Activity ─────────────────────────────────
  Subscription: ArrowDownToLine,
  Redemption: ArrowUpFromLine,
  Switch: RefreshCw,
  Refresh: RefreshCw,

  // ── Client Profile ─────────────────────────────────────
  User: User,
  Phone: Phone,
  Email: Mail,
  Chat: MessageSquare,
  Meeting: Handshake,
  Note: FileText,
  PortfolioChart: PieChart,
  Calendar: Calendar,
  CalendarClock: CalendarClock,

  // ── System ─────────────────────────────────────────────
  Bell: Bell,
  RiskProfile: ShieldAlert,
  SecureReport: FileLock,
  AuditLog: History,
  ArrowRight: ArrowRight,
  Spinner: Loader2,
  Settings: Settings,
  Logout: LogOut,
  Sun: Sun,
  Moon: Moon,
  ChevronRight: ChevronRight,
  TrendingUp: TrendingUp,
  TrendingDown: TrendingDown,
} as const;

// ── Type helper for icon keys ────────────────────────────
export type CRMIconKey = keyof typeof CRMIcons;
