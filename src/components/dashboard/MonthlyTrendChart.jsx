import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const formatINR = (v) => {
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}K`;
  return `₹${v}`;
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-xl text-xs">
      <p className="font-semibold mb-1.5">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted-foreground capitalize">{p.name}:</span>
          <span className="font-semibold">{formatINR(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export default function MonthlyTrendChart({ transactions = [] }) {
  // Build month buckets from transactions
  const monthMap = {};
  transactions.forEach(t => {
    if (!t.date) return;
    const key = t.date.substring(0, 7); // YYYY-MM
    if (!monthMap[key]) monthMap[key] = { income: 0, expense: 0 };
    if (t.type === 'income') monthMap[key].income += t.amount || 0;
    else monthMap[key].expense += t.amount || 0;
  });

  const data = Object.entries(monthMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, vals]) => ({
      month: new Date(key + '-01').toLocaleString('default', { month: 'short', year: '2-digit' }),
      Income: vals.income,
      Expense: vals.expense,
      Profit: Math.max(0, vals.income - vals.expense),
    }));

  // Fallback demo data if no transactions yet
  const chartData = data.length >= 2 ? data : [
    { month: 'Jan 26', Income: 4500000, Expense: 2800000, Profit: 1700000 },
    { month: 'Feb 26', Income: 4800000, Expense: 3100000, Profit: 1700000 },
    { month: 'Mar 26', Income: 5200000, Expense: 2900000, Profit: 2300000 },
    { month: 'Apr 26', Income: 6100000, Expense: 3400000, Profit: 2700000 },
    { month: 'May 26', Income: 5800000, Expense: 3200000, Profit: 2600000 },
    { month: 'Jun 26', Income: 8245000, Expense: 4120000, Profit: 4125000 },
  ];

  return (
    <Card className="rounded-2xl border-border/70 shadow-sm">
      <CardHeader className="pb-2 flex-row items-center justify-between">
        <CardTitle className="text-base font-display font-bold">Monthly Revenue Trends</CardTitle>
        <span className="text-xs text-muted-foreground bg-secondary/60 rounded-full px-3 py-1">Trend</span>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,90%)" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} tickFormatter={formatINR} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              <Line type="monotone" dataKey="Income" stroke="hsl(160,60%,45%)" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(160,60%,45%)' }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="Expense" stroke="hsl(0,72%,55%)" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(0,72%,55%)' }} activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="Profit" stroke="hsl(230,65%,45%)" strokeWidth={2} strokeDasharray="5 3" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}