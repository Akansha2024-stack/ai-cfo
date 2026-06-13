import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Download, Eye, Printer, IndianRupee, FileText, Trash2, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(amount || 0);

const gstRates = ['0', '5', '12', '18', '28'];

const defaultForm = {
  invoice_number: `INV-${Date.now().toString().slice(-6)}`,
  client_name: '',
  client_gstin: '',
  client_address: '',
  type: 'sales',
  date: new Date().toISOString().split('T')[0],
  due_date: '',
  hsn_code: '',
  gst_rate: '18',
  amount: '',
  notes: '',
};

const statusConfig = {
  draft:   { color: 'bg-slate-100 text-slate-600 border-slate-200', icon: Clock },
  sent:    { color: 'bg-blue-50 text-blue-600 border-blue-200', icon: FileText },
  paid:    { color: 'bg-emerald-50 text-emerald-600 border-emerald-200', icon: CheckCircle },
  overdue: { color: 'bg-red-50 text-red-600 border-red-200', icon: AlertCircle },
  cancelled: { color: 'bg-gray-100 text-gray-500 border-gray-200', icon: Trash2 },
};

function InvoicePreview({ invoice, onClose }) {
  return (
    <div className="bg-white rounded-2xl p-8 max-w-2xl w-full shadow-2xl border">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-md">
              <IndianRupee className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">AI CFO Platform</h2>
              <p className="text-xs text-gray-500">Your Company Name</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">GSTIN: 27AABCU9603R1ZX</p>
        </div>
        <div className="text-right">
          <h1 className="text-2xl font-bold text-gray-900">TAX INVOICE</h1>
          <p className="text-sm font-semibold text-indigo-600 mt-1">#{invoice.invoice_number}</p>
          <div className="mt-2 space-y-0.5 text-xs text-gray-500">
            <p>Date: {invoice.date}</p>
            {invoice.due_date && <p>Due: {invoice.due_date}</p>}
          </div>
        </div>
      </div>

      {/* Bill To */}
      <div className="bg-gray-50 rounded-xl p-4 mb-6">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Bill To</p>
        <p className="font-semibold text-gray-900">{invoice.client_name}</p>
        {invoice.client_gstin && <p className="text-xs text-gray-500 mt-0.5">GSTIN: {invoice.client_gstin}</p>}
        {invoice.client_address && <p className="text-xs text-gray-500 mt-0.5">{invoice.client_address}</p>}
      </div>

      {/* Items Table */}
      <table className="w-full mb-6 text-sm">
        <thead>
          <tr className="border-b-2 border-gray-200">
            <th className="text-left py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">Description</th>
            <th className="text-right py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">HSN/SAC</th>
            <th className="text-right py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
            <th className="text-right py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">GST {invoice.gst_rate}%</th>
            <th className="text-right py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-gray-100">
            <td className="py-3 text-gray-900 font-medium">{invoice.type === 'sales' ? 'Services / Goods Supplied' : 'Purchase'}</td>
            <td className="py-3 text-right text-gray-500">{invoice.hsn_code || '-'}</td>
            <td className="py-3 text-right text-gray-900">{formatINR(invoice.amount)}</td>
            <td className="py-3 text-right text-gray-500">{formatINR(invoice.gst_amount)}</td>
            <td className="py-3 text-right font-bold text-gray-900">{formatINR(invoice.total_amount)}</td>
          </tr>
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end mb-6">
        <div className="w-64 space-y-2">
          <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>{formatINR(invoice.amount)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">CGST ({parseFloat(invoice.gst_rate)/2}%)</span><span>{formatINR((invoice.gst_amount||0)/2)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">SGST ({parseFloat(invoice.gst_rate)/2}%)</span><span>{formatINR((invoice.gst_amount||0)/2)}</span></div>
          <div className="flex justify-between font-bold text-base border-t border-gray-200 pt-2">
            <span>Total Amount</span>
            <span className="text-indigo-700">{formatINR(invoice.total_amount)}</span>
          </div>
        </div>
      </div>

      {invoice.notes && (
        <div className="border-t pt-4">
          <p className="text-xs font-bold text-gray-400 uppercase mb-1">Notes</p>
          <p className="text-sm text-gray-600">{invoice.notes}</p>
        </div>
      )}

      <div className="flex justify-end gap-2 mt-6 border-t pt-4">
        <Button variant="outline" onClick={onClose} size="sm">Close</Button>
        <Button size="sm" className="gap-1.5" onClick={() => window.print()}><Printer className="w-3.5 h-3.5" />Print</Button>
      </div>
    </div>
  );
}

export default function GSTInvoice() {
  const [open, setOpen] = useState(false);
  const [previewInv, setPreviewInv] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [filter, setFilter] = useState('all');
  const queryClient = useQueryClient();

  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices'],
    queryFn: () => base44.entities.Invoice.list('-date', 50),
  });

  const createMutation = useMutation({
    mutationFn: (data) => {
      const amount = parseFloat(data.amount);
      const gstRate = parseFloat(data.gst_rate);
      const gstAmount = (amount * gstRate) / 100;
      return base44.entities.Invoice.create({
        ...data, amount, gst_rate: gstRate,
        gst_amount: gstAmount, total_amount: amount + gstAmount, status: 'sent'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      setOpen(false);
      setForm({ ...defaultForm, invoice_number: `INV-${Date.now().toString().slice(-6)}` });
    },
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => base44.entities.Invoice.update(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['invoices'] }),
  });

  const deleteInv = useMutation({
    mutationFn: (id) => base44.entities.Invoice.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['invoices'] }),
  });

  const gstAmount = form.amount ? (parseFloat(form.amount) * parseFloat(form.gst_rate)) / 100 : 0;
  const totalAmount = form.amount ? parseFloat(form.amount) + gstAmount : 0;

  const filtered = filter === 'all' ? invoices : invoices.filter(i => i.status === filter);
  const totalRevenue = invoices.filter(i => i.type === 'sales').reduce((s, i) => s + (i.total_amount || 0), 0);
  const totalPaid = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + (i.total_amount || 0), 0);
  const totalOverdue = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + (i.total_amount || 0), 0);
  const totalGST = invoices.reduce((s, i) => s + (i.gst_amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl p-6 lg:p-8"
        style={{ background: 'linear-gradient(135deg, hsl(230,68%,22%) 0%, hsl(250,60%,28%) 50%, hsl(270,55%,25%) 100%)' }}
      >
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }}
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center">
                <FileText className="w-4 h-4 text-amber-300" />
              </div>
              <span className="text-amber-300/80 text-xs font-bold uppercase tracking-[0.15em]">GST Module</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-display font-bold text-white tracking-tight">GST Invoice Manager</h1>
            <p className="text-white/50 text-sm mt-1">Create, manage & track all your GST invoices</p>
          </div>
          <Button onClick={() => setOpen(true)} className="gap-2 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold shadow-lg shadow-amber-500/30 self-start sm:self-auto">
            <Plus className="w-4 h-4" /> New Invoice
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: formatINR(totalRevenue), icon: IndianRupee, gradient: 'from-indigo-500 to-indigo-700', glow: 'bg-indigo-500/10' },
          { label: 'GST Collected', value: formatINR(totalGST), icon: FileText, gradient: 'from-violet-500 to-violet-700', glow: 'bg-violet-500/10' },
          { label: 'Amount Paid', value: formatINR(totalPaid), icon: CheckCircle, gradient: 'from-emerald-500 to-emerald-700', glow: 'bg-emerald-500/10' },
          { label: 'Overdue', value: formatINR(totalOverdue), icon: AlertCircle, gradient: 'from-red-500 to-red-700', glow: 'bg-red-500/10' },
        ].map((s) => (
          <div key={s.label} className="relative bg-card border border-border/60 rounded-2xl p-4 overflow-hidden group hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200">
            <div className={`absolute -top-4 -right-4 w-20 h-20 rounded-full ${s.glow} blur-2xl`} />
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center mb-3`}>
              <s.icon className="w-4.5 h-4.5 text-white w-5 h-5" />
            </div>
            <p className="text-lg font-display font-bold">{s.value}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5 font-semibold uppercase tracking-wider">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters + Table */}
      <div className="bg-card border border-border/60 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
          <h2 className="font-display font-bold text-base">Invoices</h2>
          <div className="flex items-center gap-1.5">
            {['all','draft','sent','paid','overdue'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={cn("text-[11px] font-semibold px-3 py-1.5 rounded-lg capitalize transition-all",
                  filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
                )}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-3">
              <FileText className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="font-semibold text-foreground">No invoices found</p>
            <p className="text-sm text-muted-foreground mt-1">Create your first GST invoice to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-secondary/40">
                  <th className="text-left px-5 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Invoice #</th>
                  <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Client</th>
                  <th className="text-left px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Type</th>
                  <th className="text-right px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Amount</th>
                  <th className="text-right px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">GST</th>
                  <th className="text-right px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Total</th>
                  <th className="text-center px-4 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="text-right px-5 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filtered.map((inv) => {
                  const sc = statusConfig[inv.status] || statusConfig.draft;
                  const StatusIcon = sc.icon;
                  return (
                    <tr key={inv.id} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-5 py-3.5 font-mono font-semibold text-xs text-foreground">{inv.invoice_number}</td>
                      <td className="px-4 py-3.5 font-medium">{inv.client_name}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant="outline" className="text-[10px] capitalize">{inv.type}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right">{formatINR(inv.amount)}</td>
                      <td className="px-4 py-3.5 text-right text-muted-foreground">{formatINR(inv.gst_amount)}</td>
                      <td className="px-4 py-3.5 text-right font-bold">{formatINR(inv.total_amount)}</td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={cn("inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border", sc.color)}>
                          <StatusIcon className="w-3 h-3" />{inv.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setPreviewInv(inv)} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors" title="Preview">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {inv.status !== 'paid' && (
                            <button onClick={() => updateStatus.mutate({ id: inv.id, status: 'paid' })} className="p-1.5 rounded-lg hover:bg-emerald-50 text-muted-foreground hover:text-emerald-600 transition-colors" title="Mark Paid">
                              <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button onClick={() => deleteInv.mutate(inv.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-muted-foreground hover:text-red-500 transition-colors" title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Invoice Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <FileText className="w-3.5 h-3.5 text-white" />
              </div>
              Create GST Invoice
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Invoice Number</Label><Input value={form.invoice_number} onChange={(e) => setForm({...form, invoice_number: e.target.value})} className="mt-1 h-9" required /></div>
              <div><Label className="text-xs">Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({...form, type: v})}>
                  <SelectTrigger className="mt-1 h-9"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="sales">Sales</SelectItem><SelectItem value="purchase">Purchase</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Client / Vendor Name</Label><Input value={form.client_name} onChange={(e) => setForm({...form, client_name: e.target.value})} className="mt-1 h-9" required /></div>
              <div><Label className="text-xs">Client GSTIN (optional)</Label><Input value={form.client_gstin} onChange={(e) => setForm({...form, client_gstin: e.target.value})} className="mt-1 h-9" placeholder="27AABCU9603R1ZX" /></div>
            </div>
            <div><Label className="text-xs">Client Address</Label><Input value={form.client_address} onChange={(e) => setForm({...form, client_address: e.target.value})} className="mt-1 h-9" placeholder="Optional" /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label className="text-xs">Amount (₹)</Label><Input type="number" value={form.amount} onChange={(e) => setForm({...form, amount: e.target.value})} className="mt-1 h-9" required /></div>
              <div><Label className="text-xs">GST Rate</Label>
                <Select value={form.gst_rate} onValueChange={(v) => setForm({...form, gst_rate: v})}>
                  <SelectTrigger className="mt-1 h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{gstRates.map(r => <SelectItem key={r} value={r}>{r}%</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label className="text-xs">HSN/SAC Code</Label><Input value={form.hsn_code} onChange={(e) => setForm({...form, hsn_code: e.target.value})} className="mt-1 h-9" placeholder="998314" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">Invoice Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} className="mt-1 h-9" required /></div>
              <div><Label className="text-xs">Due Date</Label><Input type="date" value={form.due_date} onChange={(e) => setForm({...form, due_date: e.target.value})} className="mt-1 h-9" /></div>
            </div>
            <div><Label className="text-xs">Notes (optional)</Label><Input value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} className="mt-1 h-9" placeholder="Payment terms, bank details..." /></div>

            {form.amount && (
              <div className="bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-200/60 rounded-xl p-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatINR(parseFloat(form.amount))}</span></div>
                <div className="flex justify-between text-muted-foreground"><span>GST ({form.gst_rate}%)</span><span>{formatINR(gstAmount)}</span></div>
                <div className="flex justify-between font-bold text-foreground border-t border-indigo-200/60 pt-1.5"><span>Total Amount</span><span className="text-indigo-700">{formatINR(totalAmount)}</span></div>
              </div>
            )}
            <Button type="submit" className="w-full gap-2" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : <><Plus className="w-4 h-4" />Create Invoice</>}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={!!previewInv} onOpenChange={() => setPreviewInv(null)}>
        <DialogContent className="max-w-2xl p-0 border-0 bg-transparent shadow-none">
          {previewInv && <InvoicePreview invoice={previewInv} onClose={() => setPreviewInv(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}