import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Plus, ShieldCheck, AlertCircle, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

const statusConfig = {
  pending: { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50 border-amber-200', badge: 'border-amber-200 text-amber-600 bg-amber-50' },
  in_progress: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50 border-blue-200', badge: 'border-blue-200 text-blue-600 bg-blue-50' },
  completed: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50 border-emerald-200', badge: 'border-emerald-200 text-emerald-600 bg-emerald-50' },
  overdue: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50 border-red-200', badge: 'border-red-200 text-red-600 bg-red-50' },
};

const priorityColors = {
  low: 'border-slate-200 text-slate-600 bg-slate-50',
  medium: 'border-amber-200 text-amber-600 bg-amber-50',
  high: 'border-orange-200 text-orange-600 bg-orange-50',
  critical: 'border-red-200 text-red-600 bg-red-50',
};

const types = ['gst_filing', 'income_tax', 'tds', 'audit', 'roc_filing', 'pf_esi', 'other'];

export default function Compliance() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: '', type: 'gst_filing', due_date: '', priority: 'medium', description: '', assigned_to: '', penalty_amount: '' });
  const queryClient = useQueryClient();

  const { data: items = [] } = useQuery({
    queryKey: ['compliance'],
    queryFn: () => base44.entities.ComplianceItem.list('-due_date', 50),
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ComplianceItem.create({ ...data, penalty_amount: data.penalty_amount ? parseFloat(data.penalty_amount) : undefined, status: 'pending' }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['compliance'] }); setOpen(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ComplianceItem.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['compliance'] }),
  });

  const completed = items.filter(i => i.status === 'completed').length;
  const overdue = items.filter(i => i.status === 'overdue').length;
  const progress = items.length > 0 ? Math.round((completed / items.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Compliance Tracker</h1>
          <p className="text-sm text-muted-foreground mt-1">Stay on top of all regulatory deadlines</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="w-4 h-4" />Add Compliance</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="font-display">New Compliance Item</DialogTitle></DialogHeader>
            <form onSubmit={(e) => { e.preventDefault(); createMutation.mutate(form); }} className="space-y-4">
              <div><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} placeholder="e.g., GSTR-3B Filing" required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Type</Label><Select value={form.type} onValueChange={(v) => setForm({...form, type: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{types.map(t => <SelectItem key={t} value={t}>{t.replace(/_/g, ' ').toUpperCase()}</SelectItem>)}</SelectContent></Select></div>
                <div><Label>Priority</Label><Select value={form.priority} onValueChange={(v) => setForm({...form, priority: v})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="low">Low</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="critical">Critical</SelectItem></SelectContent></Select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Due Date</Label><Input type="date" value={form.due_date} onChange={(e) => setForm({...form, due_date: e.target.value})} required /></div>
                <div><Label>Penalty Amount (₹)</Label><Input type="number" value={form.penalty_amount} onChange={(e) => setForm({...form, penalty_amount: e.target.value})} placeholder="Optional" /></div>
              </div>
              <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} placeholder="Details..." rows={3} /></div>
              <div><Label>Assigned To</Label><Input value={form.assigned_to} onChange={(e) => setForm({...form, assigned_to: e.target.value})} placeholder="Person responsible" /></div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>{createMutation.isPending ? 'Saving...' : 'Add Compliance Item'}</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="rounded-2xl"><CardContent className="pt-6 text-center"><ShieldCheck className="w-8 h-8 mx-auto text-indigo-500 mb-2" /><p className="text-2xl font-display font-bold">{items.length}</p><p className="text-xs text-muted-foreground">Total Items</p></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="pt-6 text-center"><CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2" /><p className="text-2xl font-display font-bold">{completed}</p><p className="text-xs text-muted-foreground">Completed</p></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="pt-6 text-center"><AlertTriangle className="w-8 h-8 mx-auto text-red-500 mb-2" /><p className="text-2xl font-display font-bold">{overdue}</p><p className="text-xs text-muted-foreground">Overdue</p></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="pt-6"><p className="text-xs text-muted-foreground mb-2">Overall Progress</p><Progress value={progress} className="h-2" /><p className="text-lg font-display font-bold mt-2">{progress}%</p></CardContent></Card>
      </div>

      {/* Compliance List */}
      <div className="grid gap-3">
        {items.length === 0 ? (
          <Card className="rounded-2xl"><CardContent className="py-12 text-center text-muted-foreground text-sm">No compliance items yet. Add your first regulatory deadline.</CardContent></Card>
        ) : items.map((item) => {
          const config = statusConfig[item.status] || statusConfig.pending;
          const StatusIcon = config.icon;
          return (
            <Card key={item.id} className={cn("rounded-2xl border transition-all hover:shadow-md", config.bg)}>
              <CardContent className="py-4 px-5">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <StatusIcon className={cn("w-5 h-5", config.color)} />
                    <div>
                      <p className="font-semibold text-sm">{item.title}</p>
                      <p className="text-xs text-muted-foreground">Due: {item.due_date} {item.assigned_to && `• ${item.assigned_to}`}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={cn("text-[10px]", priorityColors[item.priority])}>{item.priority}</Badge>
                    <Badge variant="outline" className={cn("text-[10px]", config.badge)}>{item.status.replace('_', ' ')}</Badge>
                    {item.status !== 'completed' && (
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => updateMutation.mutate({ id: item.id, data: { status: 'completed' } })}>
                        Mark Done
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}