import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', { 
    style: 'currency', 
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

export default function RecentTransactions({ transactions = [] }) {
  const displayTransactions = transactions.length > 0 ? transactions.slice(0, 6) : [
    { id: 1, description: 'Client Payment - TechCorp', amount: 450000, type: 'income', category: 'sales', date: '2026-06-05', status: 'completed' },
    { id: 2, description: 'Office Rent - June', amount: 85000, type: 'expense', category: 'rent', date: '2026-06-04', status: 'completed' },
    { id: 3, description: 'Software Subscription', amount: 24999, type: 'expense', category: 'supplies', date: '2026-06-03', status: 'completed' },
    { id: 4, description: 'Consulting Fee - DataInc', amount: 200000, type: 'income', category: 'services', date: '2026-06-02', status: 'pending' },
    { id: 5, description: 'Employee Salaries', amount: 680000, type: 'expense', category: 'salary', date: '2026-06-01', status: 'completed' },
  ];

  return (
    <Card className="border-border rounded-2xl">
      <CardHeader>
        <CardTitle className="text-lg font-display">Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {displayTransactions.map((txn, idx) => (
          <div key={txn.id || idx} className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-secondary/50 transition-colors">
            <div className="flex items-center gap-3">
              <div className={cn(
                "w-9 h-9 rounded-lg flex items-center justify-center",
                txn.type === 'income' ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-500"
              )}>
                {txn.type === 'income' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-sm font-medium">{txn.description}</p>
                <p className="text-xs text-muted-foreground">{txn.date}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={cn(
                "text-sm font-semibold",
                txn.type === 'income' ? "text-emerald-600" : "text-foreground"
              )}>
                {txn.type === 'income' ? '+' : '-'}{formatINR(txn.amount)}
              </p>
              <Badge variant="outline" className={cn(
                "text-[10px] mt-1",
                txn.status === 'completed' ? "border-emerald-200 text-emerald-600" : "border-amber-200 text-amber-600"
              )}>
                {txn.status}
              </Badge>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );