import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Sector } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const COLORS = [
  'hsl(230,65%,45%)', 'hsl(38,92%,55%)', 'hsl(160,60%,45%)',
  'hsl(280,55%,55%)', 'hsl(0,72%,55%)', 'hsl(200,65%,50%)',
  'hsl(45,90%,50%)', 'hsl(340,65%,55%)',
];

const formatINR = (v) => {
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(0)}K`;
  return `₹${v}`;
};

const renderActiveShape = (props) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, value } = props;
  return (
    <g>
      <text x={cx} y={cy - 10} textAnchor="middle" fill="hsl(224,40%,10%)" className="text-sm font-semibold" fontSize={13} fontWeight={600}>
        {payload.name}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="hsl(220,10%,46%)" fontSize={12}>
        {formatINR(value)}
      </text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 8} startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} innerRadius={innerRadius - 4} outerRadius={innerRadius - 2} startAngle={startAngle} endAngle={endAngle} fill={fill} />
    </g>
  );
};

export default function ExpenseCategoryChart({ transactions = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  // Aggregate expenses by category
  const categoryMap = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    const cat = t.category || 'other';
    categoryMap[cat] = (categoryMap[cat] || 0) + (t.amount || 0);
  });

  const data = Object.entries(categoryMap)
    .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
    .sort((a, b) => b.value - a.value);

  // Fallback demo data
  const chartData = data.length >= 2 ? data : [
    { name: 'Salary', value: 680000 },
    { name: 'Rent', value: 85000 },
    { name: 'Marketing', value: 45000 },
    { name: 'Supplies', value: 43499 },
    { name: 'Insurance', value: 52000 },
    { name: 'Travel', value: 28000 },
    { name: 'Taxes', value: 35000 },
    { name: 'Other', value: 51501 },
  ];

  const total = chartData.reduce((s, d) => s + d.value, 0);

  return (
    <Card className="rounded-2xl border-border/70 shadow-sm">
      <CardHeader className="pb-2 flex-row items-center justify-between">
        <CardTitle className="text-base font-display font-bold">Expense Breakdown</CardTitle>
        <span className="text-xs text-muted-foreground bg-secondary/60 rounded-full px-3 py-1">By category</span>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <div className="h-56 w-56 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  activeIndex={activeIndex}
                  activeShape={renderActiveShape}
                  data={chartData}
                  cx="50%" cy="50%"
                  innerRadius={55} outerRadius={80}
                  dataKey="value"
                  onMouseEnter={(_, idx) => setActiveIndex(idx)}
                >
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatINR(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-1.5 overflow-hidden">
            {chartData.slice(0, 7).map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-2 cursor-pointer hover:bg-secondary/50 rounded-lg px-2 py-1 transition-colors"
                onMouseEnter={() => setActiveIndex(i)}
              >
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="text-xs font-medium flex-1 truncate">{item.name}</span>
                <span className="text-xs text-muted-foreground">{Math.round((item.value / total) * 100)}%</span>
                <span className="text-xs font-semibold">{formatINR(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}