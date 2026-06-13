import React from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, change, changeType, icon: Icon, gradient }) {
  const isPositive = changeType === 'positive';

  return (
    <div className={cn(
      "relative overflow-hidden rounded-2xl p-5 transition-all duration-300 cursor-default group",
      "bg-card border border-border/60",
      "hover:shadow-2xl hover:-translate-y-1.5 hover:border-border"
    )}>
      {/* Large glow blob in corner */}
      <div className={cn(
        "absolute -top-8 -right-8 w-36 h-36 rounded-full blur-3xl opacity-15 group-hover:opacity-25 transition-opacity duration-500",
        gradient
      )} />
      {/* Small secondary blob */}
      <div className={cn(
        "absolute bottom-0 left-0 w-20 h-20 rounded-full blur-2xl opacity-5 group-hover:opacity-10 transition-opacity duration-500",
        gradient
      )} />

      {/* Top row */}
      <div className="relative flex items-start justify-between mb-5">
        <div className={cn(
          "w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg",
          gradient
        )}
          style={{ boxShadow: undefined }}
        >
          <Icon className="w-6 h-6 text-white" strokeWidth={2} />
        </div>
        {change && (
          <div className={cn(
            "flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border",
            isPositive
              ? "bg-emerald-50 text-emerald-600 border-emerald-200/60"
              : "bg-red-50 text-red-600 border-red-200/60"
          )}>
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {change}
          </div>
        )}
      </div>

      {/* Value */}
      <div className="relative">
        <p className="text-[22px] font-display font-bold tracking-tight text-foreground">{value}</p>
        <p className="text-[11px] text-muted-foreground mt-1.5 font-semibold uppercase tracking-[0.08em]">{title}</p>
      </div>

      {/* Bottom accent line */}
      <div className={cn("absolute bottom-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300", gradient)} />
    </div>
  );
}