import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const monthlyData = [
  { month: 'Jan', revenue: 4200000, expenses: 2800000, profit: 1400000 },
  { month: 'Feb', revenue: 4800000, expenses: 3100000, profit: 1700000 },
  { month: 'Mar', revenue: 5200000, expenses: 2900000, profit: 2300000 },
  { month: 'Apr', revenue: 6100000, expenses: 3400000, profit: 2700000 },
  { month: 'May', revenue: 5800000, expenses: 3200000, profit: 2600000 },
  { month: 'Jun', revenue: 7200000, expenses: 3600000, profit: 3600000 },
  { month: 'Jul', revenue: 6800000, expenses: 3300000, profit: 3500000 },
  { month: 'Aug', revenue: 8245000, expenses: 4100000, profit: 4145000 },
];

const expenseBreakdown = [
  { name: 'Salaries', value: 4200000, color: 'hsl(230, 65%, 45%)' },
  { name: 'Rent', value: 1200000, color: 'hsl(38, 92%, 55%)' },
  { name: 'Marketing', value: 800000, color: 'hsl(160, 60%, 45%)' },
  { name: 'Utilities', value: 350000, color: 'hsl(280, 55%, 55%)' },
  { name: 'Software', value: 500000, color: 'hsl(350, 65%, 55%)' },
  { name: 'Other', value: 650000, color: 'hsl(200, 50%, 50%)' },
];

const cashFlowData = [
  { month: 'Jan', inflow: 5000000, outflow: 3200000 },
  { month: 'Feb', inflow: 5500000, outflow: 3600000 },
  { month: 'Mar', inflow: 6200000, outflow: 3400000 },
  { month: 'Apr', inflow: 7000000, outflow: 3900000 },
  { month: 'May', inflow: 6500000, outflow: 3700000 },
  { month: 'Jun', inflow: 8000000, outflow: 4200000 },
  { month: 'Jul', inflow: 7500000, outflow: 3800000 },
  { month: 'Aug', inflow: 9000000, outflow: 4600000 },
];

const formatINR = (value) => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  return `₹${(value / 1000).toFixed(0)}K`;
};

export default function Reports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Financial Reports</h1>
        <p className="text-sm text-muted-foreground mt-1">Comprehensive financial analytics and forecasting</p>
      </div>

      <Tabs defaultValue="pnl" className="space-y-6">
        <TabsList className="bg-secondary/50">
          <TabsTrigger value="pnl">P&L Statement</TabsTrigger>
          <TabsTrigger value="cashflow">Cash Flow</TabsTrigger>
          <TabsTrigger value="expenses">Expense Breakdown</TabsTrigger>
        </TabsList>

        <TabsContent value="pnl" className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="rounded-2xl"><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Total Revenue (YTD)</p><p className="text-2xl font-display font-bold text-emerald-600">₹4.83 Cr</p></CardContent></Card>
            <Card className="rounded-2xl"><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Total Expenses (YTD)</p><p className="text-2xl font-display font-bold text-red-500">₹2.64 Cr</p></CardContent></Card>
            <Card className="rounded-2xl"><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Net Profit (YTD)</p><p className="text-2xl font-display font-bold">₹2.19 Cr</p></CardContent></Card>
          </div>
          <Card className="rounded-2xl">
            <CardHeader><CardTitle className="font-display text-lg">Monthly P&L Trend</CardTitle></CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData} margin={{ left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,90%)" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} tickFormatter={formatINR} />
                    <Tooltip formatter={(v) => formatINR(v)} />
                    <Bar dataKey="revenue" fill="hsl(230,65%,45%)" radius={[4,4,0,0]} name="Revenue" />
                    <Bar dataKey="expenses" fill="hsl(38,92%,55%)" radius={[4,4,0,0]} name="Expenses" />
                    <Bar dataKey="profit" fill="hsl(160,60%,45%)" radius={[4,4,0,0]} name="Profit" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cashflow" className="space-y-6">
          <Card className="rounded-2xl">
            <CardHeader><CardTitle className="font-display text-lg">Cash Flow Analysis</CardTitle></CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cashFlowData} margin={{ left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,15%,90%)" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 }} tickFormatter={formatINR} />
                    <Tooltip formatter={(v) => formatINR(v)} />
                    <Line type="monotone" dataKey="inflow" stroke="hsl(160,60%,45%)" strokeWidth={2.5} dot={{ fill: 'hsl(160,60%,45%)', r: 4 }} name="Inflow" />
                    <Line type="monotone" dataKey="outflow" stroke="hsl(0,72%,55%)" strokeWidth={2.5} dot={{ fill: 'hsl(0,72%,55%)', r: 4 }} name="Outflow" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-6">
          <Card className="rounded-2xl">
            <CardHeader><CardTitle className="font-display text-lg">Expense Distribution</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={expenseBreakdown} cx="50%" cy="50%" outerRadius={110} innerRadius={60} paddingAngle={3} dataKey="value">
                        {expenseBreakdown.map((entry, index) => (
                          <Cell key={index} fill={entry.color} strokeWidth={0} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => formatINR(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {expenseBreakdown.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-sm font-medium">{item.name}</span>
                      </div>
                      <span className="text-sm font-semibold">{formatINR(item.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}