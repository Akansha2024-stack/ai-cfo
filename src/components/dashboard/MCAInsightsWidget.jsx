import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, TrendingUp, Users, Globe } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const fmt = (n) => {
  if (!n) return '0';
  if (n >= 10000000) return `${(n / 10000000).toFixed(2)}Cr`;
  if (n >= 100000) return `${(n / 100000).toFixed(2)}L`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toLocaleString('en-IN');
};

export default function MCAInsightsWidget() {
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['mca-reports'],
    queryFn: () => base44.entities.MCAMonthlyReport.list('report_date', 10),
    initialData: [],
  });

  if (isLoading || reports.length === 0) return null;

  // Sort by date ascending
  const sorted = [...reports].sort((a, b) => new Date(a.report_date) - new Date(b.report_date));
  const latest = sorted[sorted.length - 1];

  const chartData = sorted.map(r => ({
    month: r.month.split(' ')[0].substring(0, 3),
    Active: r.active_companies,
    NewReg: r.new_companies_registered,
    LLPs: r.active_llp_count,
  }));

  return (
    <Card className="rounded-2xl border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-display">MCA Corporate Sector Insights</CardTitle>
          <Badge variant="outline" className="text-xs border-indigo-200 text-indigo-600">
            Ministry of Corporate Affairs
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">As on {latest.report_date} — Q1 FY 2025-26</p>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Key stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-indigo-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="w-4 h-4 text-indigo-600" />
              <p className="text-[11px] text-indigo-700 font-medium">Registered</p>
            </div>
            <p className="text-xl font-display font-bold">{fmt(latest.total_registered_companies)}</p>
          </div>
          <div className="bg-emerald-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <p className="text-[11px] text-emerald-700 font-medium">Active</p>
            </div>
            <p className="text-xl font-display font-bold">{fmt(latest.active_companies)}</p>
          </div>
          <div className="bg-amber-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-amber-600" />
              <p className="text-[11px] text-amber-700 font-medium">Active LLPs</p>
            </div>
            <p className="text-xl font-display font-bold">{fmt(latest.active_llp_count)}</p>
          </div>
          <div className="bg-violet-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-4 h-4 text-violet-600" />
              <p className="text-[11px] text-violet-700 font-medium">Foreign Cos.</p>
            </div>
            <p className="text-xl font-display font-bold">{fmt(latest.active_foreign_companies)}</p>
          </div>
        </div>

        {/* Monthly trend chart */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Active Companies Trend (Jan–Mar 2026)</p>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,90%)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} tickFormatter={fmt} />
                <Tooltip formatter={(v, n) => [fmt(v), n]} />
                <Bar dataKey="Active" fill="hsl(230,65%,45%)" radius={[4,4,0,0]} name="Active Cos." />
                <Bar dataKey="LLPs" fill="hsl(38,92%,55%)" radius={[4,4,0,0]} name="Active LLPs" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly new registrations */}
        <div className="grid grid-cols-3 gap-3">
          {sorted.map(r => (
            <div key={r.id} className="border border-border rounded-xl p-3 text-center">
              <p className="text-[11px] text-muted-foreground font-medium">{r.month.split(' ')[0]}</p>
              <p className="text-lg font-display font-bold mt-0.5">{fmt(r.new_companies_registered)}</p>
              <p className="text-[10px] text-muted-foreground">New Registrations</p>
              <p className="text-xs font-semibold text-emerald-600 mt-1">₹{r.new_companies_paid_up_capital_crore?.toFixed(0)} Cr</p>
              <p className="text-[10px] text-muted-foreground">Paid-up Capital</p>
            </div>
          ))}
        </div>

        {/* OPC highlight */}
        <div className="flex items-center justify-between bg-secondary/50 rounded-xl px-4 py-3">
          <div>
            <p className="text-xs text-muted-foreground">Active OPCs ({latest.month})</p>
            <p className="text-lg font-display font-bold">{fmt(latest.active_opc_count)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Paid-up Capital</p>
            <p className="text-lg font-display font-bold">₹{latest.active_opc_paid_up_capital_crore?.toFixed(2)} Cr</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">New DINs</p>
            <p className="text-lg font-display font-bold">{fmt(latest.new_din_registered)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}