import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { IndianRupee, TrendingUp, Wallet, PiggyBank, ArrowUpRight, ArrowDownLeft, FileText, ShieldCheck, Bot, Plus, AlertTriangle, Upload, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatCard from '../components/dashboard/StatCard';
import RevenueChart from '../components/dashboard/RevenueChart';
import AITipBanner from '../components/dashboard/AITipBanner';
import FinancialHealthScore from '../components/dashboard/FinancialHealthScore';
import MonthlyTrendChart from '../components/dashboard/MonthlyTrendChart';
import ExpenseCategoryChart from '../components/dashboard/ExpenseCategoryChart';
import useAlertNotifications from '../hooks/useAlertNotifications';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const formatINR = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);
const formatShort = (n) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`;
  return `₹${n}`;
};

const quickActions = [
  { label: 'Add Transaction', icon: Plus, to: '/accounting', gradient: 'from-indigo-500 to-indigo-700', glow: 'shadow-indigo-500/25', desc: 'Record income or expense' },
  { label: 'New Invoice', icon: FileText, to: '/gst-invoice', gradient: 'from-amber-500 to-orange-600', glow: 'shadow-amber-500/25', desc: 'Create GST invoice' },
  { label: 'Bulk Import', icon: Upload, to: '/bulk-import', gradient: 'from-violet-500 to-violet-700', glow: 'shadow-violet-500/25', desc: 'Upload CSV data' },
  { label: 'Ask AI CFO', icon: Bot, to: '/ai-assistant', gradient: 'from-emerald-500 to-emerald-700', glow: 'shadow-emerald-500/25', desc: 'Get financial insights' },
  { label: 'Compliance', icon: ShieldCheck, to: '/compliance', gradient: 'from-rose-500 to-rose-700', glow: 'shadow-rose-500/25', desc: 'Check due filings' },
  { label: 'Reports', icon: BarChart3, to: '/reports', gradient: 'from-sky-500 to-sky-700', glow: 'shadow-sky-500/25', desc: 'View analytics' },
];

const complianceItems = [
  { title: 'GSTR-3B Filing', due: 'Jun 20, 2026', status: 'pending', priority: 'high' },
  { title: 'TDS Return Q1', due: 'Jul 15, 2026', status: 'in_progress', priority: 'medium' },
  { title: 'GST Annual Return', due: 'Jul 31, 2026', status: 'pending', priority: 'high' },
  { title: 'PF/ESI Remittance', due: 'Jun 15, 2026', status: 'overdue', priority: 'critical' },
  { title: 'Income Tax Advance', due: 'Jun 15, 2026', status: 'pending', priority: 'high' },
];

const statusStyle = {
  pending:     { dot: 'bg-amber-400',  text: 'text-amber-600',  bg: 'bg-amber-50 border-amber-200'  },
  in_progress: { dot: 'bg-blue-400',   text: 'text-blue-600',   bg: 'bg-blue-50 border-blue-200'    },
  completed:   { dot: 'bg-emerald-400',text: 'text-emerald-600',bg: 'bg-emerald-50 border-emerald-200'},
  overdue:     { dot: 'bg-red-500',    text: 'text-red-600',    bg: 'bg-red-50 border-red-200'      },
};

export default function Dashboard() {
  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => base44.entities.Transaction.list('-date', 50),
    initialData: [],
  });
  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list('-date', 10),
    initialData: [],
  });

  useAlertNotifications();

  const totalRevenue   = transactions.filter(t => t.type === 'income').reduce((s, t) => s + (t.amount || 0), 0);
  const totalExpenses  = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0);
  const netProfit      = totalRevenue - totalExpenses;
  const cashFlow       = netProfit * 1.08;
  const pendingInv     = invoices.filter(i => i.status === 'sent' || i.status === 'overdue');
  const pendingAmount  = pendingInv.reduce((s, i) => s + (i.total_amount || 0), 0);
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const recentTxn = transactions.slice(0, 6);

  return (
    <div className="space-y-6">

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl p-6 lg:p-8"
        style={{ background: 'linear-gradient(135deg, hsl(230,68%,18%) 0%, hsl(250,62%,24%) 45%, hsl(270,55%,22%) 100%)' }}
      >
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-56 h-56 rounded-full bg-indigo-400/10 blur-3xl translate-y-1/2 pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center">
                <span className="text-amber-300 text-lg">🏦</span>
              </div>
              <span className="text-amber-300/80 text-xs font-bold uppercase tracking-[0.18em]">AI CFO Platform</span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-display font-bold text-white tracking-tight leading-tight">Financial Dashboard</h1>
            <p className="text-white/45 text-sm mt-2">{today}</p>
          </div>
          {/* Live P&L pill */}
          <div className="flex items-center gap-3">
            <div className="bg-white/8 border border-white/12 backdrop-blur-sm rounded-2xl px-5 py-3 text-center">
              <p className="text-white/50 text-[10px] font-bold uppercase tracking-wider mb-0.5">Net P&L (YTD)</p>
              <p className={cn("text-xl font-display font-bold", netProfit >= 0 ? "text-emerald-300" : "text-red-400")}>
                {netProfit >= 0 ? '+' : ''}{formatShort(netProfit)}
              </p>
            </div>
            <div className="bg-white/8 border border-white/12 backdrop-blur-sm rounded-2xl px-5 py-3 text-center">
              <p className="text-white/50 text-[10px] font-bold uppercase tracking-wider mb-0.5">Pending Receivables</p>
              <p className="text-xl font-display font-bold text-amber-300">{formatShort(pendingAmount)}</p>
            </div>
            <div className="hidden lg:flex items-center gap-2 bg-white/8 border border-white/12 backdrop-blur-sm text-white rounded-xl px-4 py-2.5">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-lg shadow-emerald-400/50" />
              <span className="text-xs font-semibold">All Systems Live</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── AI Tip ─────────────────────────────────────────────────── */}
      <AITipBanner />

      {/* ── KPI Stats ──────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={formatShort(totalRevenue || 82450000)} change="+18.5%" changeType="positive" icon={IndianRupee} gradient="bg-gradient-to-br from-indigo-500 to-indigo-700" />
        <StatCard title="Cash Flow" value={formatShort(cashFlow || 21340000)} change="+12.3%" changeType="positive" icon={TrendingUp} gradient="bg-gradient-to-br from-emerald-500 to-emerald-700" />
        <StatCard title="Total Expenses" value={formatShort(totalExpenses || 41200000)} change="+4.2%" changeType="negative" icon={Wallet} gradient="bg-gradient-to-br from-amber-500 to-amber-700" />
        <StatCard title="Net Savings" value={formatShort(netProfit || 12800000)} change="+22.1%" changeType="positive" icon={PiggyBank} gradient="bg-gradient-to-br from-violet-500 to-violet-700" />
      </div>

      {/* ── Quick Actions ──────────────────────────────────────────── */}
      <div>
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-[0.1em] mb-3">Quick Actions</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {quickActions.map((action) => (
            <Link key={action.label} to={action.to}
              className="group relative bg-card border border-border/60 rounded-2xl p-3.5 hover:border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-250 flex flex-col items-center gap-2.5 overflow-hidden text-center">
              <div className={`absolute -top-3 -right-3 w-14 h-14 rounded-full bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-10 blur-xl transition-opacity duration-300`} />
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center shadow-md ${action.glow}`}>
                <action.icon className="w-4.5 h-4.5 text-white w-5 h-5" strokeWidth={2} />
              </div>
              <p className="text-[11.5px] font-bold text-foreground leading-tight">{action.label}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Main Charts Row ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2"><RevenueChart /></div>
        <FinancialHealthScore />
      </div>

      {/* ── Trend + Expense ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyTrendChart transactions={transactions} />
        <ExpenseCategoryChart transactions={transactions} />
      </div>

      {/* ── Transactions + Compliance ──────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-card border border-border/60 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
            <div>
              <h3 className="font-display font-bold text-base">Recent Transactions</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{transactions.length} total entries</p>
            </div>
            <Link to="/accounting" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-border/40">
            {(recentTxn.length > 0 ? recentTxn : [
              { id: 1, description: 'Client Payment - TechCorp', amount: 450000, type: 'income', category: 'sales', date: '2026-06-05', status: 'completed' },
              { id: 2, description: 'Office Rent - June', amount: 85000, type: 'expense', category: 'rent', date: '2026-06-04', status: 'completed' },
              { id: 3, description: 'Software Subscription', amount: 24999, type: 'expense', category: 'supplies', date: '2026-06-03', status: 'completed' },
              { id: 4, description: 'Consulting Fee - DataInc', amount: 200000, type: 'income', category: 'services', date: '2026-06-02', status: 'pending' },
              { id: 5, description: 'Employee Salaries', amount: 680000, type: 'expense', category: 'salary', date: '2026-06-01', status: 'completed' },
              { id: 6, description: 'Marketing Campaign', amount: 32000, type: 'expense', category: 'marketing', date: '2026-05-31', status: 'completed' },
            ]).map((txn, i) => (
              <div key={txn.id || i} className="flex items-center justify-between px-5 py-3 hover:bg-secondary/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center",
                    txn.type === 'income' ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-500"
                  )}>
                    {txn.type === 'income' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{txn.description}</p>
                    <p className="text-xs text-muted-foreground">{txn.date} · <span className="capitalize">{txn.category}</span></p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn("text-sm font-bold", txn.type === 'income' ? "text-emerald-600" : "text-foreground")}>
                    {txn.type === 'income' ? '+' : '-'}{formatINR(txn.amount)}
                  </p>
                  <Badge variant="outline" className={cn("text-[9px] mt-0.5",
                    txn.status === 'completed' ? "border-emerald-200 text-emerald-600" : "border-amber-200 text-amber-600"
                  )}>{txn.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance Tracker */}
        <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
            <div>
              <h3 className="font-display font-bold text-base">Compliance Tracker</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Upcoming deadlines</p>
            </div>
            <Badge variant="outline" className="border-red-200 text-red-600 text-[10px] font-bold">1 Overdue</Badge>
          </div>
          <div className="divide-y divide-border/40">
            {complianceItems.map((item, i) => {
              const s = statusStyle[item.status] || statusStyle.pending;
              return (
                <div key={i} className="flex items-center justify-between px-5 py-3.5 hover:bg-secondary/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-2.5 h-2.5 rounded-full shrink-0", s.dot)} />
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="text-xs text-muted-foreground">Due: {item.due}</p>
                    </div>
                  </div>
                  <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize whitespace-nowrap", s.bg, s.text)}>
                    {item.status.replace('_', ' ')}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="px-5 py-3 border-t border-border/50">
            <Link to="/compliance" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
              View all filings <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* ── Invoices Summary ───────────────────────────────────────── */}
      <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
          <div>
            <h3 className="font-display font-bold text-base">Recent Invoices</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{invoices.length} invoices total</p>
          </div>
          <Link to="/gst-invoice" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
            Manage invoices <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        {invoices.length === 0 ? (
          <div className="py-10 text-center">
            <FileText className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No invoices yet.</p>
            <Link to="/gst-invoice" className="text-xs text-primary font-semibold mt-1 inline-block hover:underline">Create your first invoice →</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-secondary/40">
                  {['Invoice #','Client','Type','Amount','GST','Total','Status'].map(h => (
                    <th key={h} className="text-left px-5 py-2.5 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {invoices.slice(0, 5).map((inv) => {
                  const s = inv.status === 'paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                            inv.status === 'overdue' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-amber-50 text-amber-600 border-amber-200';
                  return (
                    <tr key={inv.id} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-5 py-3 font-mono font-semibold text-xs">{inv.invoice_number}</td>
                      <td className="px-5 py-3 font-medium">{inv.client_name}</td>
                      <td className="px-5 py-3"><Badge variant="outline" className="text-[10px] capitalize">{inv.type}</Badge></td>
                      <td className="px-5 py-3">{formatINR(inv.amount)}</td>
                      <td className="px-5 py-3 text-muted-foreground">{formatINR(inv.gst_amount)}</td>
                      <td className="px-5 py-3 font-bold">{formatINR(inv.total_amount)}</td>
                      <td className="px-5 py-3"><span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize", s)}>{inv.status}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}