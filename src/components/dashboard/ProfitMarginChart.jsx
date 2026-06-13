import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const data = [
  { name: 'Profit', value: 32 },
  { name: 'Cost', value: 68 },
];

const COLORS = ['hsl(160, 60%, 45%)', 'hsl(220, 15%, 90%)'];

export default function ProfitMarginChart() {
  return (
    <Card className="border-border rounded-2xl">
      <CardHeader className="pb-0">
        <CardTitle className="text-lg font-display">Profit Margin</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center">
        <div className="relative w-48 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={85}
                startAngle={90}
                endAngle={-270}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index]} strokeWidth={0} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-display font-bold text-emerald-600">32%</span>
            <span className="text-xs text-muted-foreground">Net Margin</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4 w-full">
          <div className="text-center p-3 bg-secondary/50 rounded-xl">
            <p className="text-xs text-muted-foreground">Gross Margin</p>
            <p className="text-lg font-display font-bold">45%</p>
          </div>
          <div className="text-center p-3 bg-secondary/50 rounded-xl">
            <p className="text-xs text-muted-foreground">Operating Margin</p>
            <p className="text-lg font-display font-bold">38%</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}