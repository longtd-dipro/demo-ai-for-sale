'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Building2, 
  ChevronRight, 
  Home, 
  Plus, 
  Search, 
  ArrowLeft,
  Clock,
  CheckCircle2,
  Bell,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/purchase/StatusBadge';
import { PurchaseTransaction, MOCK_PROPERTIES } from '@/lib/purchase-transaction-data';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function TransactionListPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<PurchaseTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTxData, setNewTxData] = useState({
    property_id: '',
    purchase_price: 35000000,
    loan_amount: 30000000,
    bank_name: '第一銀行',
  });

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await fetch('/api/purchase-transactions');
        const data = await res.json();
        setTransactions(data);
      } catch (error) {
        console.error('Failed to fetch transactions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  const getNextAction = (status: PurchaseTransaction['status']) => {
    switch (status) {
      case 'APPLICATION_SUBMITTED': return '契約書類の準備';
      case 'DOCUMENT_PREPARATION': return '融資本審査の申し込み';
      case 'LOAN_APPROVAL_PENDING': return '融資承認結果の入力';
      case 'CONTRACT_SCHEDULED': return '売買契約の締結';
      case 'PAYMENT_PENDING': return '決済予定日の確定';
      case 'HANDOVER_SCHEDULED': return '物件の引き渡しと確認';
      case 'COMPLETED': return '資産登録の確認';
      default: return 'ステータス確認';
    }
  };

  const handleCreateTransaction = async () => {
    try {
      const selectedProp = MOCK_PROPERTIES.find(p => p.id === newTxData.property_id);
      if (!selectedProp) return;

      const res = await fetch('/api/purchase-transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: newTxData.property_id,
          property_name: selectedProp.name,
          buyer_name: '田中 太郎', // Mocked
          bank_id: 'bank-1', // Mocked
          bank_name: newTxData.bank_name,
          purchase_price: newTxData.purchase_price,
          loan_amount: newTxData.loan_amount,
          interest_rate: 0.5, // Mocked
          user_id: 'user-1', // Mocked
        }),
      });

      if (res.ok) {
        setIsCreateOpen(false);
        const fetchTransactions = async () => {
          const res = await fetch('/api/purchase-transactions');
          const data = await res.json();
          setTransactions(data);
        };
        fetchTransactions();
      }
    } catch (error) {
      console.error('Failed to create transaction:', error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/mypage" className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors shadow-sm">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Building2 className="w-7 h-7 text-blue-600" />
              購入進捗管理
            </h1>
            <p className="text-sm text-slate-400 font-medium">物件購入から引き渡しまでのステップを管理します</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <Input 
              placeholder="物件名で検索..." 
              className="pl-10 h-11 w-64 bg-white border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-100 transition-all font-medium text-sm"
            />
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="h-11 px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-100 transition-all gap-2">
                <Plus className="w-4 h-4" />
                新規申込
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-black text-slate-900">新規購入申込</DialogTitle>
              </DialogHeader>
              <div className="grid gap-6 py-4">
                <div className="space-y-2">
                  <Label htmlFor="property" className="text-xs font-bold text-slate-400 uppercase tracking-wider">物件選択</Label>
                  <Select onValueChange={(v) => setNewTxData({...newTxData, property_id: v})}>
                    <SelectTrigger className="h-11 rounded-xl border-slate-200">
                      <SelectValue placeholder="物件を選択してください" />
                    </SelectTrigger>
                    <SelectContent>
                      {MOCK_PROPERTIES.map(p => (
                        <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price" className="text-xs font-bold text-slate-400 uppercase tracking-wider">物件参考価格</Label>
                  <Input 
                    type="number" 
                    value={newTxData.purchase_price} 
                    onChange={(e) => setNewTxData({...newTxData, purchase_price: Number(e.target.value)})}
                    className="h-11 rounded-xl border-slate-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="loan" className="text-xs font-bold text-slate-400 uppercase tracking-wider">融資希望額</Label>
                  <Input 
                    type="number" 
                    value={newTxData.loan_amount} 
                    onChange={(e) => setNewTxData({...newTxData, loan_amount: Number(e.target.value)})}
                    className="h-11 rounded-xl border-slate-200"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)} className="rounded-xl h-11 px-6 font-bold">キャンセル</Button>
                <Button onClick={handleCreateTransaction} className="rounded-xl h-11 px-8 bg-blue-600 hover:bg-blue-700 font-bold">申込を送信</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: '進行中の案件', value: isLoading ? '...' : transactions.filter(t => t.status !== 'COMPLETED').length, icon: <Clock className="w-5 h-5" />, color: 'blue' },
          { label: '完了した案件', value: isLoading ? '...' : transactions.filter(t => t.status === 'COMPLETED').length, icon: <CheckCircle2 className="w-5 h-5" />, color: 'emerald' },
          { label: '重要スタンプ', value: '2', icon: <Bell className="w-5 h-5" />, color: 'amber' },
          { label: '最新のアクション', value: '融資承認', icon: <ChevronRight className="w-5 h-5" />, color: 'indigo' },
        ].map((stat, i) => (
          <Card key={i} className="border-slate-200/60 shadow-sm overflow-hidden group hover:shadow-md transition-shadow">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${
                stat.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                stat.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                stat.color === 'amber' ? 'bg-amber-50 text-amber-600' :
                'bg-indigo-50 text-indigo-600'
              }`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                <p className="text-xl font-extrabold text-slate-900">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Transaction List Table */}
      <div className="max-w-7xl mx-auto">
        <Card className="border-slate-200/70 shadow-xl shadow-slate-200/20 overflow-hidden rounded-2xl bg-white">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-800 uppercase tracking-widest">取引一覧</h2>
            <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-400 font-bold px-3 py-1">
              {transactions.length}件の取引を表示中
            </Badge>
          </div>
          
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/50 hover:bg-slate-50/50 border-b border-slate-100">
                <TableHead className="font-bold text-[10px] text-slate-400 uppercase tracking-widest py-4 pl-6">物件情報</TableHead>
                <TableHead className="font-bold text-[10px] text-slate-400 uppercase tracking-widest">購入者</TableHead>
                <TableHead className="font-bold text-[10px] text-slate-400 uppercase tracking-widest">価格 / 融資銀行</TableHead>
                <TableHead className="font-bold text-[10px] text-slate-400 uppercase tracking-widest text-center">ステータス</TableHead>
                <TableHead className="font-bold text-[10px] text-slate-400 uppercase tracking-widest">次のアクション</TableHead>
                <TableHead className="font-bold text-[10px] text-slate-400 uppercase tracking-widest text-right pr-6">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i} className="animate-pulse">
                    <TableCell colSpan={6} className="h-20 bg-slate-50/30" />
                  </TableRow>
                ))
              ) : transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-64 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400 space-y-3">
                      <Home className="w-12 h-12 opacity-20" />
                      <p className="font-bold">取引履歴がありません</p>
                      <Button variant="outline" className="mt-2 font-bold text-xs rounded-lg">
                        新規物件の購入申込を行う
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((tx) => (
                  <TableRow 
                    key={tx.id} 
                    className="group hover:bg-slate-50/70 transition-colors border-b border-slate-50 cursor-pointer"
                    onClick={() => router.push(`/mypage/purchase-transactions/${tx.id}`)}
                  >
                    <TableCell className="py-5 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-inner">
                          <Home className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 leading-tight mb-1 group-hover:text-blue-600 transition-colors">{tx.property_name}</p>
                          <p className="text-[11px] text-slate-400 font-medium">ID: {tx.id} ・ 申込日: {new Date(tx.created_at).toLocaleDateString('ja-JP')}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                          {tx.buyer_name?.[0]}
                        </div>
                        <span className="text-sm font-bold text-slate-700">{tx.buyer_name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <p className="text-sm font-extrabold text-slate-900">¥{tx.purchase_price.toLocaleString()}</p>
                        <p className="text-[11px] text-slate-400 font-medium">{tx.bank_name}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <StatusBadge status={tx.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 group/action">
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                        <span className="text-xs font-bold text-slate-600 group-hover/action:text-blue-600 transition-colors">
                          {getNextAction(tx.status)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="font-bold text-[11px] text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all gap-1 rounded-lg"
                      >
                        詳細を見る
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
