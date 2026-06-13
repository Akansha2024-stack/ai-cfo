import React from 'react';
import { TrendingUp, ShieldCheck, Zap, Target, Award } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';

const metrics = [
  { label: 'Cash Flow', score: 88, icon: TrendingUp, color: 'text-emerald-500', bar: 'bg-gradient-to-r from-emerald-400 to-emerald-600' },
  { label: 'Compliance', score: 72, icon: ShieldCheck, color: 'text-amber-500', bar: 'bg-gradient-to-r from-amber-400 to-amber-600' },
  { label: 'Profitability', score: 81, icon: Target, color: 'text-indigo-500', bar: 'bg-gradient-to-r from-indigo-400 to-indigo-600' },
  { label: 'Efficiency', score: 65, icon: Zap, color: 'text-violet-500', bar: 'bg-gradient-to-r from-violet-400 to-violet-600' },
];

const overallScore = Math.round(metrics.reduce((s, m) => s + m.score, 0) / metrics.length);

function getLabel(score) {
  if (score >= 85) return { text: 'Excellent', color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200/60' };
  if (score >= 70) return { text: 'Good', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200/60' };
  return { text: 'Needs Attention', color: 'text-red-500', bg: 'bg-red-50 border-red-200/60' };
}

const radialData = [{ value: overallScore, fill: 'url(#scoreGrad)' }];

export default function FinancialHealthScore() {
  const label = getLabel(overallScore);

  return (
    <div className="bg-card border border-border/60 rounded-2xl p-5 shadow-sm overflow-hidden relative group hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-indigo-500/4 blur-2xl pointer-events-none group-hover:bg-indigo-500/8 transition-all" />

      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            <h3 className="text-[13px] font-display font-bold">Financial Health</h3>
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">Based on 4 key indicators</p>
        </div>
        <div className={cn("flex flex-col items-end")}>
          <div className="flex items-baseline gap-0.5">
            <span className="text-3xl font-display font-bold">{overallScore}</span>
            <span className="text-muted-foreground text-xs">/100</span>
          </div>
          <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full border mt-0.5", label.bg, label.color)}>
            {label.text}
          </span>
        </div>
      </div>

      {/* Radial progress */}
      <div className="h-24 -mx-2 mb-3">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart cx="50%" cy="100%" innerRadius="60%" outerRadius="90%" startAngle={180} endAngle={0} data={radialData} barSize={10}>
            <defs>
              <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="hsl(230,65%,55%)" />
                <stop offset="50%" stopColor="hsl(270,60%,60%)" />
                <stop offset="100%" stopColor="hsl(160,60%,50%)" />
              </linearGradient>
            </defs>
            <RadialBar dataKey="value" cornerRadius={8} background={{ fill: 'hsl(var(--secondary))' }} />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>

      {/* Individual metrics */}
      <div className="space-y-2.5">
        {metrics.map((m) => (
          <div key={m.label} className="flex items-center gap-2.5">
            <m.icon className={cn('w-3.5 h-3.5 shrink-0', m.color)} />
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-semibold text-foreground">{m.label}</span>
                <span className="text-[11px] font-bold text-muted-foreground">{m.score}</span>
              </div>
              <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                <div className={cn('h-full rounded-full transition-all duration-700', m.bar)} style={{ width: `${m.score}%` }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}