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
import { Plus, FileText, IndianRupee } from 'lucide-react';
import { cn } from '@/lib/utils';

const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

export default function GSTTaxation() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ invoice_number: '', client_name: '', amount: '', gst_rate: '18', type: 'sales', date: new Date().toISOString().split('T')[0], due_date: '', hsn_code: '' });
  const queryClient = useQueryClient();

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list('-date', 50),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => {
      const amount = parseFloat(data.amount);
      const gstRate = parseFloat(data.gst_rate);
      const gstAmount = (amount * gstRate) / 100;
      return base44.entities.Invoice.create({ ...data, amount, gst_rate: gstRate, gst_amount: gstAmount, total_amount: amount + gstAmount, status: 'sent' });
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['invoices'] }); setOpen(false); },
  });

  const totalGST = invoices.reduce((s, i) => s + (i.gst_amount || 0), 0);
  const salesGST = invoices.filter(i => i.type === 'sales').reduce((s, i) => s + (i.gst_amount || 0), 0);
  const purchaseGST = invoices.filter(i => i.type === 'purchase').reduce((s, i) => s + (i.gst_amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">GST & Taxation</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage GST invoices and tax computations</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" />New Invoice</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="font-display">Create Invoice</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Invoice Number</Label><Input value={form.invoice_number} onChange={(e) => setForm({...form, invoice_number: e.target.value})} placeholder="INV-001" required /></div>
                <div><Label>Type</Label><Select value={form.type} onValueChange={(v) => setForm({...form, type: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="sales">Sales</SelectItem><SelectItem value="purchase">Purchase</SelectItem></SelectContent></Select></div>
              </div>
              <div><Label>Client/Vendor Name</Label><Input value={form.client_name} onChange={(e) => setForm({...form, client_name: e.target.value})} required /></div>
              <div className="grid grid-cols-3 gap-4">
                <div><Label>Amount (₹)</Label><Input type="number" value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} required /></div>
                <div><Label>GST Rate (%)</Label><Select value={form.gst_rate} onValueChange={(v) => setForm({...form, gst_rate: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="0">0%</SelectItem><SelectItem value="5">5%</SelectItem><SelectItem value="12">12%</SelectItem><SelectItem value="18">18%</SelectItem><SelectItem value="28">28%</SelectItem></SelectContent></Select></div>
                <div><Label>HSN/SAC</Label><Input value={form.hsn_code} onChange={(e) => setForm({...form, hsn_code: e.target.value})} placeholder="998314" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} required /></div>
                <div><Label>Due Date</Label><Input type="date" value={form.due_date} onChange={(e) => setForm({...form, due_date: e.target.value})} /></div>
              </div>
              {form.amount && <div className="p-3 bg-secondary/50 rounded-xl text-sm"><div className="flex justify-between"><span className="text-muted-foreground">GST ({form.gst_rate}%)</span><span className="font-medium">{formatINR((parseFloat(form.amount) * parseFloat(form.gst_rate)) / 100)}</span></div><div className="flex justify-between mt-1 font-semibold"><span>Total</span><span>{formatINR(parseFloat(form.amount) + (parseFloat(form.amount) * parseFloat(form.gst_rate)) / 100)}</span></div></div>}
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>{createMutation.isPending ? 'Saving...' : 'Create Invoice'}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* GST Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="rounded-2xl border-border"><CardContent className="pt-6 flex items-start gap-4"><div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center"><IndianRupee className="w-5 h-5 text-white" /></div><div><p className="text-sm text-muted-foreground">Output GST (Sales)</p><p className="text-2xl font-display font-bold">{formatINR(salesGST)}</p></div></CardContent></Card>
        <Card className="rounded-2xl border-border"><CardContent className="pt-6 flex items-start gap-4"><div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center"><IndianRupee className="w-5 h-5 text-white" /></div><div><p className="text-sm text-muted-foreground">Input GST (Purchase)</p><p className="text-2xl font-display font-bold">{formatINR(purchaseGST)}</p></div></CardContent></Card>
        <Card className="rounded-2xl border-border"><CardContent className="pt-6 flex items-start gap-4"><div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center"><FileText className="w-5 h-5 text-white" /></div><div><p className="text-sm text-muted-foreground">Net GST Liability</p><p className="text-2xl font-display font-bold">{formatINR(salesGST - purchaseGST)}</p></div></CardContent></Card>
      </div>

      {/* Invoices Table */}
      <Card className="rounded-2xl border-border">
        <CardHeader><CardTitle className="font-display text-lg">GST Invoices</CardTitle></CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground"><p className="text-sm">No invoices yet. Create your first GST invoice.</p></div>
          ) : (
            <Table>
              <TableHeader><TableRow>
                <TableHead>Invoice #</TableHead><TableHead>Client</TableHead><TableHead>Type</TableHead><TableHead>Amount</TableHead><TableHead>GST</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {invoices.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-medium text-sm">{inv.invoice_number}</TableCell>
                    <TableCell className="text-sm">{inv.client_name}</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs capitalize">{inv.type}</Badge></TableCell>
                    <TableCell className="text-sm">{formatINR(inv.amount)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatINR(inv.gst_amount)}</TableCell>
                    <TableCell className="text-sm font-semibold">{formatINR(inv.total_amount)}</TableCell>
                    <TableCell><Badge variant="outline" className={cn("text-[10px]",
                      inv.status === 'paid' ? "border-emerald-200 text-emerald-600" : 
                      inv.status === 'overdue' ? "border-red-200 text-red-600" : "border-amber-200 text-amber-600"
                    )}>{inv.status}</Badge></TableCell>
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