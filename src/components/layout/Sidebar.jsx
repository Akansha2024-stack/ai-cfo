import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Receipt, FileText, ShieldCheck, AlertTriangle, 
  Bot, BarChart3, ChevronLeft, ChevronRight, IndianRupee, Sparkles,
  Settings, HelpCircle, TrendingUp, Wallet, PieChart, Landmark,
  Users, CreditCard, DollarSign, Upload
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { path: '/', icon: LayoutDashboard, label: 'Dashboard', badge: null },
      { path: '/reports', icon: BarChart3, label: 'Reports & Analytics', badge: null },
    ]
  },
  {
    label: 'Finance',
    items: [
      { path: '/accounting', icon: Receipt, label: 'Accounting', badge: null },
      { path: '/gst-invoice', icon: FileText, label: 'GST Invoice', badge: 'New' },
      { path: '/bulk-import', icon: Upload, label: 'Bulk Import', badge: null },
      { path: '/gst-taxation', icon: DollarSign, label: 'GST & Taxation', badge: null },
      { path: '/payroll', icon: Users, label: 'Payroll', badge: null },
      { path: '/budget', icon: Wallet, label: 'Budget Planner', badge: null },
    ]
  },
  {
    label: 'Growth',
    items: [
      { path: '/investments', icon: TrendingUp, label: 'Investments', badge: null },
      { path: '/cash-flow', icon: Landmark, label: 'Cash Flow', badge: null },
      { path: '/expenses', icon: CreditCard, label: 'Expense Tracker', badge: null },
      { path: '/profit-loss', icon: PieChart, label: 'Profit & Loss', badge: null },
    ]
  },
  {
    label: 'Compliance',
    items: [
      { path: '/compliance', icon: ShieldCheck, label: 'Compliance', badge: '3' },
      { path: '/fraud-detection', icon: AlertTriangle, label: 'Fraud Detection', badge: '!' },
      { path: '/ai-assistant', icon: Bot, label: 'AI Assistant', badge: null },
    ]
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside className={cn(
      "fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300 ease-in-out select-none",
      collapsed ? "w-[72px]" : "w-[260px]"
    )}
      style={{
        background: 'linear-gradient(180deg, hsl(230,70%,9%) 0%, hsl(240,60%,7%) 100%)',
        boxShadow: '4px 0 32px rgba(0,0,0,0.25)',
      }}
    >
      {/* Decorative glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-48 h-48 rounded-full bg-amber-500/8 blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-20 right-0 w-40 h-40 rounded-full bg-indigo-600/10 blur-3xl translate-x-1/2" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-violet-600/4 blur-3xl" />
      </div>

      {/* Logo */}
      <div className={cn(
        "relative flex items-center gap-3 px-5 pt-6 pb-5 border-b border-white/[0.06]",
        collapsed && "justify-center px-3"
      )}>
        <div className="relative shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 flex items-center justify-center shadow-xl shadow-amber-600/40">
            <IndianRupee className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-[hsl(230,70%,9%)] shadow-lg shadow-emerald-500/50" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-[15px] font-display font-bold tracking-tight text-white leading-none">AI CFO</h1>
            <div className="flex items-center gap-1 mt-1.5">
              <Sparkles className="w-2.5 h-2.5 text-amber-400" />
              <p className="text-[9px] text-amber-400/70 uppercase tracking-[0.22em] font-semibold">Finance Platform</p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto overflow-x-hidden space-y-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="text-[9px] text-white/20 uppercase tracking-[0.22em] font-bold px-3 mb-1.5">{group.label}</p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 overflow-hidden",
                      collapsed && "justify-center",
                      isActive
                        ? "text-amber-300"
                        : "text-white/45 hover:text-white/85 hover:bg-white/[0.05]"
                    )}
                  >
                    {isActive && <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-transparent rounded-xl" />}
                    {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-gradient-to-b from-amber-300 to-amber-500 rounded-r-full shadow-sm shadow-amber-500/50" />}
                    <item.icon className={cn(
                      "relative w-[17px] h-[17px] shrink-0 transition-colors duration-200",
                      isActive ? "text-amber-400" : "text-white/35 group-hover:text-white/65"
                    )} />
                    {!collapsed && (
                      <span className="relative font-medium text-[12.5px] flex-1 truncate">{item.label}</span>
                    )}
                    {!collapsed && item.badge && (
                      <span className={cn(
                        "relative text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shrink-0",
                        item.badge === '!' ? "bg-red-500/80 text-white" :
                        item.badge === 'New' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" :
                        "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                      )}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-white/[0.06] px-3 py-3 space-y-0.5">
        {!collapsed && (
          <>
            <Link to="#" className="flex items-center gap-3 px-3 py-2 rounded-xl text-white/35 hover:text-white/70 hover:bg-white/[0.05] transition-all text-[13px]">
              <Settings className="w-[17px] h-[17px]" />
              <span>Settings</span>
            </Link>
            <Link to="#" className="flex items-center gap-3 px-3 py-2 rounded-xl text-white/35 hover:text-white/70 hover:bg-white/[0.05] transition-all text-[13px]">
              <HelpCircle className="w-[17px] h-[17px]" />
              <span>Help & Support</span>
            </Link>
          </>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/25 hover:text-white/60 hover:bg-white/[0.05] transition-all",
            collapsed && "justify-center"
          )}
        >
          {collapsed
            ? <ChevronRight className="w-4 h-4" />
            : <><ChevronLeft className="w-4 h-4" /><span className="text-[12px] font-medium">Collapse</span></>
          }
        </button>
      </div>
    </aside>
  );
}