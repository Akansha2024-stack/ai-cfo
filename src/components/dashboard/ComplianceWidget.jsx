import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const items = [
  { title: 'GSTR-3B Filing', due: 'Jun 20, 2026', status: 'pending', priority: 'high' },
  { title: 'TDS Return Q1', due: 'Jul 15, 2026', status: 'in_progress', priority: 'medium' },
  { title: 'GST Annual Return', due: 'Jul 31, 2026', status: 'pending', priority: 'high' },
  { title: 'PF/ESI Remittance', due: 'Jun 15, 2026', status: 'overdue', priority: 'critical' },
];

const statusConfig = {
  pending: { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50', badge: 'border-amber-200 text-amber-600' },
  in_progress: { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50', badge: 'border-blue-200 text-blue-600' },
  completed: { icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50', badge: 'border-emerald-200 text-emerald-600' },
  overdue: { icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-50', badge: 'border-red-200 text-red-600' },
};

export default function ComplianceWidget() {
  return (
    <Card className="border-border rounded-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-display">Upcoming Compliance</CardTitle>
          <Badge variant="outline" className="border-red-200 text-red-600 text-xs">1 Overdue</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item, idx) => {
          const config = statusConfig[item.status];
          const StatusIcon = config.icon;
          return (
            <div key={idx} className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-secondary/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", config.bg)}>
                  <StatusIcon className={cn("w-4 h-4", config.color)} />
                </div>
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">Due: {item.due}</p>
                </div>
              </div>
              <Badge variant="outline" className={cn("text-[10px]", config.badge)}>
                {item.status.replace('_', ' ')}
              </Badge>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}