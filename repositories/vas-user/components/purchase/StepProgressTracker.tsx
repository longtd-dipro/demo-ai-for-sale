import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StepType, PurchaseStep } from '@/lib/purchase-transaction-data';

interface StepProgressTrackerProps {
  steps: PurchaseStep[];
}

const STEP_LABELS: Record<StepType, string> = {
  APPLICATION: '買付申込',
  DOCUMENT: '契約書作成',
  LOAN_APPROVAL: '融資本承認',
  CONTRACT: '売買契約',
  PAYMENT: '決済',
  HANDOVER: '引き渡し',
};

const STEP_ORDER: StepType[] = [
  'APPLICATION',
  'DOCUMENT',
  'LOAN_APPROVAL',
  'CONTRACT',
  'PAYMENT',
  'HANDOVER',
];

export const StepProgressTracker: React.FC<StepProgressTrackerProps> = ({ steps }) => {
  return (
    <div className="w-full py-6 px-2">
      <div className="relative flex justify-between">
        {/* Background Line */}
        <div className="absolute top-5 left-0 w-full h-0.5 bg-slate-100 -z-10" />
        
        {STEP_ORDER.map((type, index) => {
          const step = steps.find(s => s.step_type === type);
          const isCompleted = step?.status === 'COMPLETED';
          const isCurrent = step?.status === 'IN_PROGRESS';
          
          return (
            <div key={type} className="flex flex-col items-center flex-1 relative">
              {/* Circle */}
              <div 
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                  isCompleted 
                    ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-100" 
                    : isCurrent 
                    ? "bg-white border-blue-500 text-blue-600 shadow-md ring-4 ring-blue-50" 
                    : "bg-white border-slate-200 text-slate-300"
                )}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5 stroke-[3]" />
                ) : (
                  <span className="text-sm font-bold">{index + 1}</span>
                )}
              </div>
              
              {/* Label */}
              <span 
                className={cn(
                  "mt-3 text-[11px] font-bold text-center px-1 whitespace-nowrap",
                  isCompleted ? "text-slate-800" : isCurrent ? "text-blue-600" : "text-slate-400"
                )}
              >
                {STEP_LABELS[type]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
