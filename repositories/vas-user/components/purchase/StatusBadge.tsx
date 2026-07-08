import React from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { TransactionStatus, StepStatus } from '@/lib/purchase-transaction-data';

interface StatusBadgeProps {
  status: TransactionStatus | StepStatus;
  className?: string;
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  // Transaction statuses
  APPLICATION_SUBMITTED: { label: '申込提出済み', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  DOCUMENT_PREPARATION: { label: '書類準備中', className: 'bg-amber-100 text-amber-700 border-amber-200' },
  LOAN_APPROVAL_PENDING: { label: '融資承認待ち', className: 'bg-indigo-100 text-indigo-700 border-indigo-200' },
  CONTRACT_SCHEDULED: { label: '契約予定', className: 'bg-purple-100 text-purple-700 border-purple-200' },
  PAYMENT_PENDING: { label: '決済待ち', className: 'bg-orange-100 text-orange-700 border-orange-200' },
  HANDOVER_SCHEDULED: { label: '引渡予定', className: 'bg-cyan-100 text-cyan-700 border-cyan-200' },
  COMPLETED: { label: '完了', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  
  // Step statuses
  PENDING: { label: '未着手', className: 'bg-slate-100 text-slate-500 border-slate-200' },
  IN_PROGRESS: { label: '進行中', className: 'bg-blue-100 text-blue-700 border-blue-200' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const config = STATUS_CONFIG[status] || { label: status, className: 'bg-slate-100 text-slate-700' };
  
  return (
    <Badge 
      variant="outline" 
      className={cn('px-2.5 py-0.5 font-semibold text-[11px] rounded-full', config.className, className)}
    >
      {config.label}
    </Badge>
  );
};
