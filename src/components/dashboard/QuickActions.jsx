import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, FileText, Bot, ShieldCheck, ArrowUpRight } from 'lucide-react';

const actions = [
  { label: 'Add Transaction', icon: Plus, to: '/accounting', gradient: 'from-indigo-500 to-indigo-700', glow: 'shadow-indigo-500/25', desc: 'Record income or expense' },
  { label: 'New Invoice', icon: FileText, to: '/gst-taxation', gradient: 'from-amber-500 to-orange-600', glow: 'shadow-amber-500/25', desc: 'Create GST invoice' },
  { label: 'Ask AI CFO', icon: Bot, to: '/ai-assistant', gradient: 'from-violet-500 to-violet-700', glow: 'shadow-violet-500/25', desc: 'Get financial insights' },
  { label: 'Compliance', icon: ShieldCheck, to: '/compliance', gradient: 'from-emerald-500 to-emerald-700', glow: 'shadow-emerald-500/25', desc: 'Check due filings' },
];

export default function QuickActions() {
  return (
    <div>
      <p className="text-xs font-bold text-muted-foreground uppercase tracking-[0.1em] mb-3">Quick Actions</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {actions.map((action) => (
          <Link
            key={action.label}
            to={action.to}
            className="group relative bg-card border border-border/60 rounded-2xl p-4 hover:border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-250 flex flex-col gap-3 overflow-hidden"
          >
            {/* bg glow */}
            <div className={`absolute -top-4 -right-4 w-20 h-20 rounded-full bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-10 blur-2xl transition-opacity duration-300`} />
            
            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${action.gradient} flex items-center justify-center shadow-lg ${action.glow}`}>
              <action.icon className="w-5 h-5 text-white" strokeWidth={2} />
            </div>
            <div className="relative">
              <p className="text-[13px] font-bold text-foreground leading-tight">{action.label}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{action.desc}</p>
            </div>
            <ArrowUpRight className="absolute top-3.5 right-3.5 w-3.5 h-3.5 text-muted-foreground/30 group-hover:text-muted-foreground/70 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-all duration-200" />
          </Link>
        ))}
      </div>
    </div>
  );