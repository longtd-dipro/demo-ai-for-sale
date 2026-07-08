'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Building2, 
  Calendar, 
  CheckCircle2, 
  FileText, 
  HelpCircle, 
  Info, 
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { StepProgressTracker } from '@/components/purchase/StepProgressTracker';
import { StepCard } from '@/components/purchase/StepCard';
import { DocumentSection } from '@/components/purchase/DocumentSection';
import { StatusBadge } from '@/components/purchase/StatusBadge';
import { PurchaseTransaction, PurchaseStep, DocumentType } from '@/lib/purchase-transaction-data';

export default function TransactionDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [tx, setTx] = useState<PurchaseTransaction | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isContractInfoOpen, setIsContractInfoOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');

  const fetchDetail = async () => {
    if (!id) return;
    try {
      const res = await fetch(`/api/purchase-transactions/${id}`);
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(`Failed to fetch: ${res.status} ${errorData.error || res.statusText}`);
      }
      const data = await res.json();
      setTx(data);
    } catch (error) {
      console.error('Fetch detail error:', error);
      // Only redirect if it's a 404
      if (error instanceof Error && error.message.includes('404')) {
        router.push('/mypage/purchase-transactions');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleUpdateStep = async (stepId: string, updates: Partial<PurchaseStep>) => {
    try {
      const res = await fetch(`/api/purchase-steps/${stepId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        // Refresh detail to get updated transaction status & steps
        fetchDetail();
        
        // Mock Asset Registration if HANDOVER is completed
        const updatedStep = await res.json();
        if (updatedStep.step_type === 'HANDOVER' && updatedStep.status === 'COMPLETED') {
           console.log('Property handed over! Registering asset...');
           // In a real app, this would trigger asset registration
        }
      }
    } catch (error) {
      console.error('Failed to update step:', error);
    }
  };

  const handleUploadDocument = async (type: DocumentType, file: File) => {
    try {
      const formData = new FormData();
      formData.append('transaction_id', id as string);
      formData.append('document_type', type);
      formData.append('file', file);

      const res = await fetch('/api/purchase-documents', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        fetchDetail();
      }
    } catch (error) {
      console.error('Failed to upload document:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 font-bold animate-pulse">データを読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!tx) return null;

  const currentStep = tx.steps?.find(s => s.status === 'IN_PROGRESS') || 
                      tx.steps?.find(s => s.status === 'PENDING');

  return (
    <div className="min-h-screen bg-[#F7F8FA] p-4 md:p-8">
      {/* Top Navigation */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/mypage/purchase-transactions" className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">{tx.property_name}</h1>
              <StatusBadge status={tx.status} />
            </div>
            <p className="text-[13px] text-slate-400 font-semibold flex items-center gap-2">
              取引ID: {tx.id} ・ 申込者: {tx.buyer_name} ・ 担当: 山田 コンサルタント
            </p>
          </div>
        </div>
        
        <div className="flex gap-3">
          <Sheet open={isChatOpen} onOpenChange={setIsChatOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="h-11 px-5 border-slate-200 bg-white text-slate-600 font-bold rounded-xl shadow-sm hover:bg-slate-50 gap-2">
                <MessageSquare className="w-4.5 h-4.5" />
                担当者にチャット
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:max-w-md flex flex-col p-0 rounded-l-3xl">
              <SheetHeader className="p-6 border-b border-slate-100 bg-slate-50/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xl font-bold">Y</div>
                  <div>
                    <SheetTitle className="text-lg font-black text-slate-800">山田 コンサルタント</SheetTitle>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">専任担当エージェント</p>
                  </div>
                </div>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="bg-slate-50 rounded-2xl p-4 max-w-[85%]">
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    こんにちは。現在「{currentStep?.step_type === 'APPLICATION' ? '買付申込' : 
                                 currentStep?.step_type === 'DOCUMENT' ? '契約書作成' : 
                                 currentStep?.step_type === 'LOAN_APPROVAL' ? '融資本承認' : 
                                 currentStep?.step_type === 'CONTRACT' ? '売買契約' : 
                                 currentStep?.step_type === 'PAYMENT' ? '決済' : '引き渡し'}」の段階ですね。
                    進捗についてご不明点はありますか？
                  </p>
                  <span className="text-[10px] text-slate-300 font-bold mt-2 block">16:45</span>
                </div>
              </div>
              <SheetFooter className="p-6 border-t border-slate-100 flex-col gap-3">
                <Textarea 
                  placeholder="メッセージを入力..." 
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="resize-none border-slate-200 rounded-2xl min-h-[100px]" 
                />
                <Button className="w-full h-11 bg-blue-600 hover:bg-blue-700 font-black rounded-xl">送信する</Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <Dialog open={isContractInfoOpen} onOpenChange={setIsContractInfoOpen}>
            <DialogTrigger asChild>
              <Button className="h-11 px-6 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-lg transition-all gap-2">
                <ShieldCheck className="w-4.5 h-4.5" />
                契約情報確認
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] rounded-[32px] overflow-hidden p-0">
              <div className="bg-slate-900 p-8 text-white">
                <DialogTitle className="text-xl font-black mb-1">契約サマリー</DialogTitle>
                <p className="text-sm opacity-60 font-medium">物件名: {tx.property_name}</p>
              </div>
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">売買価格</p>
                    <p className="text-xl font-black text-slate-900">¥{tx.purchase_price.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">住宅ローン</p>
                    <p className="text-xl font-black text-slate-900">¥{tx.loan_amount.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">金利プラン</p>
                    <p className="text-xl font-black text-emerald-600">{tx.interest_rate}%</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">利用銀行</p>
                    <p className="text-xl font-black text-slate-900">{tx.bank_name}</p>
                  </div>
                </div>
                
                <div className="pt-6 border-t border-slate-100">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">契約スケジュール</p>
                  <div className="space-y-3">
                    {tx.steps?.filter(s => s.status === 'COMPLETED').map(s => (
                      <div key={s.id} className="flex items-center justify-between text-sm">
                        <span className="font-bold text-slate-600">{s.step_type === 'APPLICATION' ? '買付申込' : s.step_type === 'DOCUMENT' ? '書類準備' : s.step_type}</span>
                        <span className="font-black text-slate-900">{s.completed_date} 完了</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100">
                <Button onClick={() => setIsContractInfoOpen(false)} className="w-full h-11 bg-slate-900 font-bold rounded-xl">閉じる</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Workflow and Steps */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Progress Overview Card */}
          <Card className="border-slate-200 shadow-xl shadow-slate-200/20 overflow-hidden rounded-[24px] bg-white">
            <CardHeader className="border-b border-slate-50 pb-4">
              <CardTitle className="text-base font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <LayoutDashboard className="w-5 h-5 text-blue-500" />
                取引プログレス
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-8 pb-10">
              <StepProgressTracker steps={tx.steps || []} />
              
              {currentStep && (
                <Alert className="mt-8 bg-blue-50/50 border-blue-100 rounded-2xl py-5 px-6">
                  <div className="flex items-start gap-4 w-full">
                    <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-100">
                      <Info className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <AlertTitle className="text-blue-900 font-black text-base mb-1">現在進行中のステップ</AlertTitle>
                      <AlertDescription className="text-blue-700 font-medium leading-relaxed">
                        「<strong>{currentStep.step_type === 'APPLICATION' ? '買付申込' : 
                                 currentStep.step_type === 'DOCUMENT' ? '契約書作成' : 
                                 currentStep.step_type === 'LOAN_APPROVAL' ? '融資本承認' : 
                                 currentStep.step_type === 'CONTRACT' ? '売買契約' : 
                                 currentStep.step_type === 'PAYMENT' ? '決済' : '引き渡し'}</strong>」が現在進行中です。
                        <span className="block mt-1">
                          {currentStep.expected_date ? `完了予定日は ${currentStep.expected_date} です。` : '予定日を入力してください。'}
                        </span>
                      </AlertDescription>
                    </div>
                  </div>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* Detailed Steps List */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-base font-black text-slate-800 uppercase tracking-widest">詳細スケジュール</h2>
              <Link href="#" className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" />
                全体フローを確認
              </Link>
            </div>
            
            <div className="space-y-4">
              {tx.steps?.map((step) => (
                <StepCard 
                  key={step.id} 
                  step={step} 
                  onUpdate={handleUpdateStep} 
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Transaction Info and Documents */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Summary Card */}
          <Card className="border-slate-200 shadow-xl shadow-slate-200/20 rounded-[24px] overflow-hidden bg-white">
            <CardHeader className="bg-slate-900 text-white p-6">
              <CardTitle className="text-sm font-black uppercase tracking-widest opacity-80 mb-1">取引サマリー</CardTitle>
              <div className="flex items-baseline gap-2">
                <p className="text-3xl font-black">¥{tx.purchase_price.toLocaleString()}</p>
                <span className="text-xs font-bold opacity-60">（税込）</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-[13px] font-bold text-slate-400 uppercase tracking-wider">借入希望額</span>
                  <span className="text-base font-black text-slate-800">¥{tx.loan_amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-[13px] font-bold text-slate-400 uppercase tracking-wider">金利（予定）</span>
                  <span className="text-base font-black text-emerald-600">{tx.interest_rate}% <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 ml-1">優遇適用</Badge></span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-[13px] font-bold text-slate-400 uppercase tracking-wider">利用金融機関</span>
                  <span className="text-base font-black text-slate-800">{tx.bank_name}</span>
                </div>
              </div>
              
              <div className="rounded-2xl bg-slate-50 p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 text-indigo-500 mt-1" />
                  <div>
                    <p className="text-sm font-bold text-slate-800 mb-1">シミュレーション済み</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                      現在の金利プランで35年返済の場合、月々の支払額は約¥{(tx.loan_amount * 0.003).toLocaleString()}です。
                    </p>
                  </div>
                </div>
                <Button variant="outline" className="w-full h-10 border-slate-200 bg-white text-xs font-black rounded-xl">
                  シミュレーション結果を再確認
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Document Section */}
          <DocumentSection 
            documents={tx.documents || []} 
            onUpload={handleUploadDocument} 
          />

          {/* Quick Help */}
          <Card className="border-dashed border-2 border-slate-200 bg-transparent shadow-none rounded-[24px]">
            <CardContent className="p-6">
              <h3 className="font-black text-slate-800 mb-2 flex items-center gap-2">
                <Info className="w-4 h-4 text-blue-500" />
                お困りですか？
              </h3>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed font-semibold">
                書類の書き方やローンの手順など、不明な点はいつでも専任担当者へお問い合わせいただけます。
              </p>
              <Button variant="link" className="p-0 h-auto text-blue-600 font-bold text-xs">
                購入ガイドを確認する →
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
