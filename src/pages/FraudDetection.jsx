import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, ShieldOff, ShieldCheck, Eye, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const formatINR = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount || 0);

const riskConfig = {
  low: { color: 'text-blue-600', bg: 'bg-blue-50', badge: 'border-blue-200 text-blue-600 bg-blue-50' },
  medium: { color: 'text-amber-600', bg: 'bg-amber-50', badge: 'border-amber-200 text-amber-600 bg-amber-50' },
  high: { color: 'text-orange-600', bg: 'bg-orange-50', badge: 'border-orange-200 text-orange-600 bg-orange-50' },
  critical: { color: 'text-red-600', bg: 'bg-red-50', badge: 'border-red-200 text-red-600 bg-red-50' },
};

const detectionLabels = {
  unusual_amount: 'Unusual Amount',
  unusual_frequency: 'Unusual Frequency',
  unusual_vendor: 'Unusual Vendor',
  duplicate_transaction: 'Duplicate Transaction',
  unauthorized_access: 'Unauthorized Access',
  pattern_anomaly: 'Pattern Anomaly',
};

const chartData = [
  { month: 'Jan', alerts: 3 }, { month: 'Feb', alerts: 5 }, { month: 'Mar', alerts: 2 },
  { month: 'Apr', alerts: 8 }, { month: 'May', alerts: 4 }, { month: 'Jun', alerts: 6 },
];

export default function FraudDetection() {
  const [filterRisk, setFilterRisk] = useState('all');
  const queryClient = useQueryClient();

  const { data: alerts = [] } = useQuery({
    queryKey: ['fraud-alerts'],
    queryFn: () => base44.entities.FraudAlert.list('-created_date', 50),
    initialData: [],
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.FraudAlert.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fraud-alerts'] }),
  });

  const filtered = filterRisk === 'all' ? alerts : alerts.filter(a => a.risk_level === filterRisk);
  const openAlerts = alerts.filter(a => a.status === 'open').length;
  const critical = alerts.filter(a => a.risk_level === 'critical').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Fraud Detection</h1>
        <p className="text-sm text-muted-foreground mt-1">AI-powered anomaly detection and risk scoring</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="rounded-2xl"><CardContent className="pt-6 text-center"><AlertTriangle className="w-8 h-8 mx-auto text-amber-500 mb-2" /><p className="text-2xl font-display font-bold">{alerts.length}</p><p className="text-xs text-muted-foreground">Total Alerts</p></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="pt-6 text-center"><ShieldOff className="w-8 h-8 mx-auto text-red-500 mb-2" /><p className="text-2xl font-display font-bold">{openAlerts}</p><p className="text-xs text-muted-foreground">Open Alerts</p></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="pt-6 text-center"><AlertCircle className="w-8 h-8 mx-auto text-orange-500 mb-2" /><p className="text-2xl font-display font-bold">{critical}</p><p className="text-xs text-muted-foreground">Critical Risks</p></CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="pt-6 text-center"><ShieldCheck className="w-8 h-8 mx-auto text-emerald-500 mb-2" /><p className="text-2xl font-display font-bold">{alerts.filter(a => a.status === 'resolved').length}</p><p className="text-xs text-muted-foreground">Resolved</p></CardContent></Card>
      </div>

      {/* Chart */}
      <Card className="rounded-2xl">
        <CardHeader><CardTitle className="font-display text-lg">Alert Trend</CardTitle></CardHeader>
        <CardContent>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 90%)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="alerts" fill="hsl(38, 92%, 55%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <Card className="rounded-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-display text-lg">Fraud Alerts</CardTitle>
            <Select value={filterRisk} onValueChange={setFilterRisk}>
              <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risks</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              {alerts.length === 0 ? 'No fraud alerts detected. Your transactions are clean!' : 'No alerts match this filter.'}
            </div>
          ) : filtered.map((alert) => {
            const config = riskConfig[alert.risk_level] || riskConfig.medium;
            return (
              <div key={alert.id} className={cn("p-4 rounded-xl border transition-all hover:shadow-md", config.bg)}>
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className={cn("w-5 h-5 mt-0.5 shrink-0", config.color)} />
                    <div>
                      <p className="font-semibold text-sm">{alert.title}</p>
                      {alert.description && <p className="text-xs text-muted-foreground mt-1">{alert.description}</p>}
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <Badge variant="outline" className={cn("text-[10px]", config.badge)}>{alert.risk_level}</Badge>
                        {alert.detection_type && <Badge variant="outline" className="text-[10px]">{detectionLabels[alert.detection_type] || alert.detection_type}</Badge>}
                        {alert.amount_involved > 0 && <span className="text-xs text-muted-foreground">{formatINR(alert.amount_involved)}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px] capitalize">{alert.status?.replace('_', ' ')}</Badge>
                    {alert.status === 'open' && (
                      <>
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => updateMutation.mutate({ id: alert.id, data: { status: 'investigating' } })}>
                          <Eye className="w-3 h-3" />Investigate
                        </Button>
                        <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => updateMutation.mutate({ id: alert.id, data: { status: 'resolved' } })}>
                          <CheckCircle2 className="w-3 h-3" />Resolve
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}