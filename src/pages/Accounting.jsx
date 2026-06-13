import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, ArrowUpRight, ArrowDownLeft, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

const categories = ['sales', 'services', 'investments', 'salary', 'rent', 'utilities', 'marketing', 'supplies', 'taxes', 'insurance', 'travel', 'other'];

export default function Accounting() {
  const [open, setOpen] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [form, setForm] = useState({ description: '', amount: '', type: 'expense', category: 'other', date: new Date().toISOString().split('T')[0], payment_method: 'bank_transfer', party_name: '', reference_number: '' });
  const queryClient = useQueryClient();

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => base44.entities.Transaction.list('-date', 50),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Transaction.create({ ...data, amount: parseFloat(data.amount), status: 'completed' }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['transactions'] }); setOpen(false); setForm({ description: '', amount: '', type: 'expense', category: 'other', date: new Date().toISOString().split('T')[0], payment_method: 'bank_transfer', party_name: '', reference_number: '' }); },
  });

  const filtered = filterType === 'all' ? transactions : transactions.filter(t => t.type === filterType);
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + (t.amount || 0), 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + (t.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Accounting</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your transactions and ledger</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" />Add Transaction</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="font-display">New Transaction</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Type</Label><Select value={form.type} onValueChange={(v) => setForm({...form, type: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="income">Income</SelectItem><SelectItem value="expense">Expense</SelectItem></SelectContent></Select></div>
                <div><Label>Category</Label><Select value={form.category} onValueChange={(v) => setForm({...form, category: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{categories.map(c => <SelectItem key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</SelectItem>)}</SelectContent></Select></div>
              </div>
              <div><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Transaction description" required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Amount (₹)</Label><Input type="number" value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} placeholder="0" required /></div>
                <div><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Party Name</Label><Input value={form.party_name} onChange={(e) => setForm({...form, party_name: e.target.value})} placeholder="Vendor/Client" /></div>
                <div><Label>Payment Method</Label><Select value={form.payment_method} onValueChange={(v) => setForm({...form, payment_method: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="cash">Cash</SelectItem><SelectItem value="bank_transfer">Bank Transfer</SelectItem><SelectItem value="upi">UPI</SelectItem><SelectItem value="credit_card">Credit Card</SelectItem><SelectItem value="cheque">Cheque</SelectItem></SelectContent></Select></div>
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>{createMutation.isPending ? 'Saving...' : 'Save Transaction'}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="rounded-2xl border-border"><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Total Income</p><p className="text-2xl font-display font-bold text-emerald-600">{formatINR(totalIncome)}</p></CardContent></Card>
        <Card className="rounded-2xl border-border"><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Total Expenses</p><p className="text-2xl font-display font-bold text-red-500">{formatINR(totalExpense)}</p></CardContent></Card>
        <Card className="rounded-2xl border-border"><CardContent className="pt-6"><p className="text-sm text-muted-foreground">Net Balance</p><p className="text-2xl font-display font-bold">{formatINR(totalIncome - totalExpense)}</p></CardContent></Card>
      </div>

      {/* Transactions Table */}
      <Card className="rounded-2xl border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-display text-lg">Transactions</CardTitle>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-sm">No transactions yet. Click "Add Transaction" to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={cn("w-7 h-7 rounded-lg flex items-center justify-center", txn.type === 'income' ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-500")}>
                          {txn.type === 'income' ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{txn.description}</p>
                          {txn.party_name && <p className="text-xs text-muted-foreground">{txn.party_name}</p>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="text-xs capitalize">{txn.category}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{txn.date}</TableCell>
                    <TableCell><Badge variant="outline" className={cn("text-[10px]", txn.status === 'completed' ? "border-emerald-200 text-emerald-600" : "border-amber-200 text-amber-600")}>{txn.status}</Badge></TableCell>
                    <TableCell className={cn("text-right font-semibold text-sm", txn.type === 'income' ? "text-emerald-600" : "text-foreground")}>{txn.type === 'income' ? '+' : '-'}{formatINR(txn.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}