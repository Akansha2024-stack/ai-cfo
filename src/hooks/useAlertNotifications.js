import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { differenceInDays, parseISO } from 'date-fns';

const COMPLIANCE_WARNING_DAYS = 7; // alert if due within 7 days

export default function useAlertNotifications() {
  const shownFraudIds = useRef(new Set());
  const shownComplianceIds = useRef(new Set());
  const isFirstRun = useRef(true);

  // Poll fraud alerts every 60 seconds
  const { data: fraudAlerts = [] } = useQuery({
    queryKey: ['fraud-alerts-notify'],
    queryFn: () => base44.entities.FraudAlert.filter({ status: 'open' }, '-created_date', 20),
    refetchInterval: 60_000,
  });

  // Poll compliance items every 60 seconds
  const { data: complianceItems = [] } = useQuery({
    queryKey: ['compliance-notify'],
    queryFn: () => base44.entities.ComplianceItem.filter({ status: 'pending' }, 'due_date', 50),
    refetchInterval: 60_000,
  });

  // Fraud alert notifications
  useEffect(() => {
    if (!fraudAlerts.length) return;

    // On first load, silently mark existing alerts as seen
    if (isFirstRun.current) {
      fraudAlerts.forEach(a => shownFraudIds.current.add(a.id));
      return;
    }

    fraudAlerts.forEach((alert) => {
      if (shownFraudIds.current.has(alert.id)) return;
      shownFraudIds.current.add(alert.id);

      const riskColors = {
        critical: '🔴',
        high: '🟠',
        medium: '🟡',
        low: '🟢',
      };
      const emoji = riskColors[alert.risk_level] || '⚠️';

      toast.error(`${emoji} Fraud Risk Detected`, {
        description: alert.title || 'A new suspicious transaction has been flagged.',
        duration: 8000,
        action: {
          label: 'View',
          onClick: () => { window.location.href = '/fraud-detection'; },
        },
      });
    });
  }, [fraudAlerts]);

  // Compliance deadline notifications
  useEffect(() => {
    if (!complianceItems.length) return;

    const today = new Date();

    complianceItems.forEach((item) => {
      if (shownComplianceIds.current.has(item.id)) return;
      if (!item.due_date) return;

      const daysLeft = differenceInDays(parseISO(item.due_date), today);

      if (daysLeft < 0) {
        // Overdue
        shownComplianceIds.current.add(item.id);
        toast.error(`📋 Overdue: ${item.title}`, {
          description: `This compliance task was due ${Math.abs(daysLeft)} day(s) ago.`,
          duration: 10000,
          action: {
            label: 'Review',
            onClick: () => { window.location.href = '/compliance'; },
          },
        });
      } else if (daysLeft <= COMPLIANCE_WARNING_DAYS) {
        // Due soon
        shownComplianceIds.current.add(item.id);
        toast.warning(`⏰ Deadline Approaching: ${item.title}`, {
          description: `Due in ${daysLeft} day(s). Priority: ${item.priority || 'medium'}.`,
          duration: 8000,
          action: {
            label: 'Review',
            onClick: () => { window.location.href = '/compliance'; },
          },
        });
      }
    });

    // Mark first run done after compliance check
    isFirstRun.current = false;
  }, [complianceItems]);
}