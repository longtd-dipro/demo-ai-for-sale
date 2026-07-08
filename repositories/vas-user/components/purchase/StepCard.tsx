import React, { useState } from 'react';
import { Calendar, CheckCircle2, Circle, Clock, Edit2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from './StatusBadge';
import { PurchaseStep, StepType } from '@/lib/purchase-transaction-data';
import { cn } from '@/lib/utils';

interface StepCardProps {
  step: PurchaseStep;
  onUpdate: (stepId: string, updates: Partial<PurchaseStep>) => void;
}

const STEP_LABELS: Record<StepType, string> = {
  APPLICATION: '買付申込',
  DOCUMENT: '契約書作成',
  LOAN_APPROVAL: '融資本承認',
  CONTRACT: '売買契約',
  PAYMENT: '決済',
  HANDOVER: '引き渡し',
};

const STEP_DESCRIPTIONS: Record<StepType, string> = {
  APPLICATION: '物件の購入希望を正式に表明し、売主へ申し込みを行います。',
  DOCUMENT: '重要事項説明書や売買契約書など、契約に必要な書類を準備します。',
  LOAN_APPROVAL: '金融機関による住宅ローンの本審査・承認手続きです。',
  CONTRACT: '売主・買主双方が合意し、正式に売買契約を締結します。',
  PAYMENT: '購入代金の支払い、諸費用の精算、残代金の決済を行います。',
  HANDOVER: '鍵の受け取り、現地確認を行い、物件の引き渡しを完了します。',
};

export const StepCard: React.FC<StepCardProps> = ({ step, onUpdate }) => {
  const [isEditingDate, setIsEditingDate] = useState(false);
  const [expectedDate, setExpectedDate] = useState(step.expected_date || '');

  const isCompleted = step.status === 'COMPLETED';
  const isInProgress = step.status === 'IN_PROGRESS';

  const handleDateUpdate = () => {
    onUpdate(step.id, { expected_date: expectedDate });
    setIsEditingDate(false);
  };

  const handleMarkComplete = () => {
    onUpdate(step.id, { 
      status: 'COMPLETED',
      completed_date: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <Card className={cn(
      "border-l-4 transition-all duration-300",
      isCompleted ? "border-l-emerald-500 bg-emerald-50/10" : 
      isInProgress ? "border-l-blue-500 bg-blue-50/10 shadow-md" : 
      "border-l-slate-200"
    )}>
      <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2 rounded-lg",
            isCompleted ? "bg-emerald-100 text-emerald-600" : 
            isInProgress ? "bg-blue-100 text-blue-600" : 
            "bg-slate-100 text-slate-400"
          )}>
            {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
          </div>
          <div>
            <CardTitle className="text-lg font-bold text-slate-900">
              {STEP_LABELS[step.step_type]}
            </CardTitle>
            <StatusBadge status={step.status} className="mt-1" />
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          {STEP_DESCRIPTIONS[step.step_type]}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between pt-4 border-t border-slate-100">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
              予定日
            </div>
            {isEditingDate ? (
              <div className="flex items-center gap-2">
                <Input 
                  type="date" 
                  value={expectedDate} 
                  onChange={(e) => setExpectedDate(e.target.value)}
                  className="h-8 w-40 text-sm"
                />
                <Button size="sm" variant="ghost" className="h-8 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={handleDateUpdate}>
                  保存
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group cursor-pointer" onClick={() => !isCompleted && setIsEditingDate(true)}>
                <span className="text-sm font-bold text-slate-800">
                  {step.expected_date || '未設定'}
                </span>
                {!isCompleted && <Edit2 className="w-3 h-3 text-slate-300 group-hover:text-slate-500 transition-colors" />}
              </div>
            )}
          </div>
          
          {isCompleted && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                完了日
              </div>
              <div className="text-sm font-bold text-emerald-600">
                {step.completed_date}
              </div>
            </div>
          )}
          
          {!isCompleted && (
            <div className="flex gap-2">
              <Button 
                variant={isInProgress ? "default" : "outline"}
                className={cn(
                  "h-9 px-4 font-bold text-xs ring-offset-background transition-all",
                  isInProgress ? "bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-100" : "text-slate-600"
                )}
                onClick={handleMarkComplete}
              >
                完了にする
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
