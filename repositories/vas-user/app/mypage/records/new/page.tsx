"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, Save, Building2, MapPin, User, Banknote, Briefcase, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const PREFECTURES = ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県", "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県", "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"];

function RecordRegistrationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bankIdParam = searchParams.get("bank_id");
  const branchIdParam = searchParams.get("branch_id");

  const [banks, setBanks] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    // Section 1
    bank_id: bankIdParam || "",
    bank_name: "",
    branch_name: branchIdParam || "",
    
    // Section 2 / 5 (Merged structurally to fit DB, but UI keeps them separate conceptually)
    home_pref: "",
    home_city: "",
    corporate_pref: "",
    corporate_city: "",
    property_pref: "",
    property_city: "",
    
    // Section 3
    branch_manager_name: "",
    person_in_charge: "",

    // Section 4
    loan_status: "",
    approval_date: "", // YYYY-MM
    is_vas_brokerage: false,
    structure: "",
    building_date: "", // YYYY-MM
    property_price: "",
    loan_amount: "",
    interest_rate: "",
    loan_term: "",
    own_capital: "",

    // Section 6
    department: "",
    title: "",

    // Section 7
    body: "",
  });

  useEffect(() => {
    fetchBanks();
  }, []);

  useEffect(() => {
    if (banks.length > 0 && bankIdParam) {
      const b = banks.find(bank => bank.id === bankIdParam);
      if (b) {
        setForm(f => ({ ...f, bank_name: b.bank_name }));
      }
    }
  }, [banks, bankIdParam]);

  const fetchBanks = async () => {
    try {
      const res = await fetch("/api/banks");
      if (res.ok) {
        setBanks(await res.json());
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleChange = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleBankSelect = (val: string) => {
    const bank = banks.find(b => b.id === val);
    if (bank) {
      handleChange("bank_id", bank.id);
      handleChange("bank_name", bank.bank_name);
    } else {
      handleChange("bank_name", val);
      handleChange("bank_id", "");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.bank_name) {
      toast.error("金融機関名を入力してください");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!res.ok) throw new Error("Failed to submit");
      
      toast.success("実績を登録・共有しました");
      router.push("/mypage/banks");
    } catch (e) {
      toast.error("登録に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8 pb-32 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-6 sticky top-0 bg-slate-50/80 backdrop-blur-md z-20 pt-6 -mt-6">
        <div className="flex items-center gap-4">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full bg-white shadow-sm border border-slate-200 hover:bg-slate-100 h-10 w-10"
            onClick={() => router.back()}
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </Button>
          <div>
            <h1 className="text-2xl font-black text-slate-900">実績登録</h1>
            <p className="text-sm font-medium text-slate-500 mt-1">金融機関ごとの融資実績やアタック結果を共有します</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            className="rounded-xl border-slate-200 font-bold bg-white h-11 px-6 shadow-sm hover:bg-slate-50 text-slate-600"
            onClick={() => router.back()}
          >
            キャンセル
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-11 px-8 shadow-md shadow-indigo-200"
          >
            <Save className="w-4 h-4 mr-2" />
            {isSubmitting ? "送信中..." : "登録・共有する"}
          </Button>
        </div>
      </div>

      <div className="space-y-8">
        {/* Section 1 */}
        <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
          <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-500" />
              ① 基本情報
            </h2>
          </div>
          <CardContent className="p-6 grid grid-cols-2 gap-6">
            <div className="space-y-2">
               <Label className="font-bold text-slate-700 text-sm">金融機関名 <span className="text-red-500">*</span></Label>
               {banks.length > 0 ? (
                 <Select value={form.bank_id || form.bank_name} onValueChange={handleBankSelect}>
                   <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-slate-200">
                     <SelectValue placeholder="選択または入力" />
                   </SelectTrigger>
                   <SelectContent>
                     {banks.map(b => (
                       <SelectItem key={b.id} value={b.id}>{b.bank_name}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
               ) : (
                 <Input 
                  value={form.bank_name} 
                  onChange={e => handleChange("bank_name", e.target.value)} 
                  className="h-12 rounded-xl bg-slate-50 border-slate-200"
                  placeholder="金融機関名"
                  required
                 />
               )}
            </div>
            <div className="space-y-2">
               <Label className="font-bold text-slate-700 text-sm">店舗名</Label>
               <Input 
                value={form.branch_name} 
                onChange={e => handleChange("branch_name", e.target.value)} 
                className="h-12 rounded-xl bg-slate-50 border-slate-200"
                placeholder="例: 渋谷支店"
               />
            </div>
          </CardContent>
        </Card>

        {/* Section 2 & 5 (Location) */}
        <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
          <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-500" />
              ② & ⑤ エリア・所在地
            </h2>
          </div>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                 <Label className="font-bold text-slate-700 text-sm">自宅 (都道府県)</Label>
                 <Select value={form.home_pref} onValueChange={v => handleChange("home_pref", v)}>
                   <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="選択" /></SelectTrigger>
                   <SelectContent>{PREFECTURES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                 </Select>
              </div>
              <div className="space-y-2">
                 <Label className="font-bold text-slate-700 text-sm">自宅 (市区町村詳細)</Label>
                 <Input className="h-11 rounded-xl" value={form.home_city} onChange={e => handleChange("home_city", e.target.value)} />
              </div>

              <div className="space-y-2">
                 <Label className="font-bold text-slate-700 text-sm">法人所在地 (都道府県)</Label>
                 <Select value={form.corporate_pref} onValueChange={v => handleChange("corporate_pref", v)}>
                   <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="選択" /></SelectTrigger>
                   <SelectContent>{PREFECTURES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                 </Select>
              </div>
              <div className="space-y-2">
                 <Label className="font-bold text-slate-700 text-sm">法人所在地 (市区町村詳細)</Label>
                 <Input className="h-11 rounded-xl" value={form.corporate_city} onChange={e => handleChange("corporate_city", e.target.value)} />
              </div>

              <div className="space-y-2">
                 <Label className="font-bold text-slate-700 text-sm">物件 (都道府県)</Label>
                 <Select value={form.property_pref} onValueChange={v => handleChange("property_pref", v)}>
                   <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="選択" /></SelectTrigger>
                   <SelectContent>{PREFECTURES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                 </Select>
              </div>
              <div className="space-y-2">
                 <Label className="font-bold text-slate-700 text-sm">物件 (市区町村詳細)</Label>
                 <Input className="h-11 rounded-xl" value={form.property_city} onChange={e => handleChange("property_city", e.target.value)} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 3 */}
        <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
          <div className="bg-amber-50/50 px-6 py-4 border-b border-amber-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-amber-900 flex items-center gap-2">
              <User className="w-5 h-5 text-amber-500" />
              ③ 担当者情報
            </h2>
            <Badge className="bg-red-50 text-red-600 border-none">VASコンサルタント以外非公開</Badge>
          </div>
          <CardContent className="p-6 grid grid-cols-2 gap-6 bg-amber-50/10">
            <div className="space-y-2">
               <Label className="font-bold text-amber-900 text-sm">支店長名</Label>
               <Input className="h-11 rounded-xl bg-white focus-visible:ring-amber-200" value={form.branch_manager_name} onChange={e => handleChange("branch_manager_name", e.target.value)} />
            </div>
            <div className="space-y-2">
               <Label className="font-bold text-amber-900 text-sm">担当者名</Label>
               <Input className="h-11 rounded-xl bg-white focus-visible:ring-amber-200" value={form.person_in_charge} onChange={e => handleChange("person_in_charge", e.target.value)} />
            </div>
          </CardContent>
        </Card>

        {/* Section 4 */}
        <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
          <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Banknote className="w-5 h-5 text-blue-500" />
              ④ 融資条件
            </h2>
          </div>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              
              <div className="space-y-3 col-span-2 lg:col-span-3">
                <Label className="font-bold text-slate-700 text-sm">融資評価</Label>
                <RadioGroup
                  value={form.loan_status}
                  onValueChange={(val) => handleChange("loan_status", val)}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="融資OK" id="form-status-ok" />
                    <Label htmlFor="form-status-ok" className="text-sm font-bold text-emerald-600 cursor-pointer">融資OK</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="融資NG" id="form-status-ng" />
                    <Label htmlFor="form-status-ng" className="text-sm font-bold text-red-600 cursor-pointer">融資NG</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="判断待ち" id="form-status-wait" />
                    <Label htmlFor="form-status-wait" className="text-sm font-bold text-orange-600 cursor-pointer">判断待ち</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700 text-sm">融資承認時期 (年・月)</Label>
                <Input type="month" className="h-11 rounded-xl" value={form.approval_date} onChange={e => handleChange("approval_date", e.target.value)} />
              </div>

              <div className="space-y-2 pt-8">
                 <div className="flex items-center space-x-2">
                    <Checkbox id="is_vas" checked={form.is_vas_brokerage} onCheckedChange={c => handleChange("is_vas_brokerage", c)} />
                    <Label htmlFor="is_vas" className="text-sm font-bold text-slate-700 cursor-pointer">VAS仲介物件</Label>
                 </div>
              </div>

              <div className="space-y-2">
                 <Label className="font-bold text-slate-700 text-sm">構造</Label>
                 <Select value={form.structure} onValueChange={v => handleChange("structure", v)}>
                   <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="選択" /></SelectTrigger>
                   <SelectContent>
                    <SelectItem value="木造">木造</SelectItem>
                    <SelectItem value="鉄骨造">鉄骨造</SelectItem>
                    <SelectItem value="RC造">RC造</SelectItem>
                    <SelectItem value="SRC造">SRC造</SelectItem>
                   </SelectContent>
                 </Select>
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700 text-sm">建築年月</Label>
                <Input type="month" className="h-11 rounded-xl" value={form.building_date} onChange={e => handleChange("building_date", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700 text-sm">物件価格 (万円)</Label>
                <Input type="number" className="h-11 rounded-xl" value={form.property_price} onChange={e => handleChange("property_price", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700 text-sm">融資金額 (万円)</Label>
                <Input type="number" className="h-11 rounded-xl" value={form.loan_amount} onChange={e => handleChange("loan_amount", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700 text-sm">自己資金額 (万円)</Label>
                <Input type="number" className="h-11 rounded-xl" value={form.own_capital} onChange={e => handleChange("own_capital", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700 text-sm">借入金利 (%)</Label>
                <Input type="number" step="0.01" className="h-11 rounded-xl" value={form.interest_rate} onChange={e => handleChange("interest_rate", e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label className="font-bold text-slate-700 text-sm">借入期間 (年)</Label>
                <Input type="number" className="h-11 rounded-xl" value={form.loan_term} onChange={e => handleChange("loan_term", e.target.value)} />
              </div>

            </div>
          </CardContent>
        </Card>

        {/* Section 6 */}
        <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
          <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-purple-500" />
              ⑥ 属性
            </h2>
          </div>
          <CardContent className="p-6 grid grid-cols-2 gap-6">
            <div className="space-y-2">
               <Label className="font-bold text-slate-700 text-sm">所属</Label>
               <Select value={form.department} onValueChange={v => handleChange("department", v)}>
                 <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="選択" /></SelectTrigger>
                 <SelectContent>
                  <SelectItem value="会社員">会社員</SelectItem>
                  <SelectItem value="公務員">公務員</SelectItem>
                  <SelectItem value="自営業">自営業</SelectItem>
                  <SelectItem value="法人">法人</SelectItem>
                 </SelectContent>
               </Select>
            </div>
            <div className="space-y-2">
               <Label className="font-bold text-slate-700 text-sm">役職</Label>
               <Select value={form.title} onValueChange={v => handleChange("title", v)}>
                 <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="選択" /></SelectTrigger>
                 <SelectContent>
                  <SelectItem value="一般">一般</SelectItem>
                  <SelectItem value="管理職">管理職</SelectItem>
                  <SelectItem value="役員">役員</SelectItem>
                  <SelectItem value="代表">代表</SelectItem>
                 </SelectContent>
               </Select>
            </div>
          </CardContent>
        </Card>

        {/* Section 7 */}
        <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
          <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-500" />
              ⑦ 本文・共有事項
            </h2>
            <Badge className="bg-red-50 text-red-600 border-none">個人特定情報NG</Badge>
          </div>
          <CardContent className="p-6 space-y-4">
            <Textarea 
              className="resize-none h-40 rounded-xl"
              placeholder="有益な情報、注意点、所感などを入力してください。&#13;&#10;※個人を特定できる情報（氏名、詳細な住所等）の記載はお控えください。"
              value={form.body}
              onChange={e => handleChange("body", e.target.value)}
            />
          </CardContent>
        </Card>
      </div>

    </form>
  );
}

export default function RecordRegistrationPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-slate-400">Loading...</div>}>
      <RecordRegistrationForm />
    </Suspense>
  );
}
