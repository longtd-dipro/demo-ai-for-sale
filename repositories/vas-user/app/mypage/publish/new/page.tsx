"use client";

import { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft, Save, Building2, MapPin, Banknote, FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const PREFECTURES = [
  "北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県",
  "茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県",
  "新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県",
  "三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県",
  "鳥取県","島根県","岡山県","広島県","山口県",
  "徳島県","香川県","愛媛県","高知県",
  "福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県",
];

function PublishNewForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    bank_name: "", branch_name: "",
    property_pref: "", property_city: "",
    home_pref: "", home_city: "",
    corporate_pref: "", corporate_city: "",
    loan_status: "",
    approval_date: "",
    is_vas_brokerage: false,
    structure: "",
    building_date: "",
    property_price: "", loan_amount: "", own_capital: "",
    interest_rate: "", loan_term: "",
    department: "", title: "",
    body: "",
  });

  const set = (k: string, v: any) => setForm((prev) => ({ ...prev, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.bank_name) { toast.error("金融機関名を入力してください"); return; }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      toast.success("公開実績を登録・共有しました");
      router.push("/mypage/publish");
    } catch {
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
          <Button type="button" variant="ghost" size="icon"
            className="rounded-full bg-white shadow-sm border border-slate-200 hover:bg-slate-100 h-10 w-10"
            onClick={() => router.back()}
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </Button>
          <div>
            <h1 className="text-2xl font-black text-slate-900">新規公開実績を作成</h1>
            <p className="text-sm font-medium text-slate-500 mt-1">融資実績・アタック結果を共有します</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" className="rounded-xl border-slate-200 font-bold bg-white h-11 px-6 shadow-sm" onClick={() => router.back()}>
            キャンセル
          </Button>
          <Button type="submit" disabled={isSubmitting}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold h-11 px-8 shadow-md shadow-indigo-200"
          >
            <Save className="w-4 h-4 mr-2" />{isSubmitting ? "送信中..." : "登録・共有する"}
          </Button>
        </div>
      </div>

      {/* Section 1: Basic Info */}
      <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-indigo-500" />
          <h2 className="text-lg font-bold text-slate-800">① 基本情報</h2>
        </div>
        <CardContent className="p-6 grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="font-bold text-slate-700 text-sm">金融機関名 <span className="text-red-500">*</span></Label>
            <Input value={form.bank_name} onChange={(e) => set("bank_name", e.target.value)} className="h-12 rounded-xl bg-slate-50" placeholder="例: 三井住友銀行" required />
          </div>
          <div className="space-y-2">
            <Label className="font-bold text-slate-700 text-sm">店舗名</Label>
            <Input value={form.branch_name} onChange={(e) => set("branch_name", e.target.value)} className="h-12 rounded-xl bg-slate-50" placeholder="例: 渋谷支店" />
          </div>
        </CardContent>
      </Card>

      {/* Section 2: Location */}
      <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-emerald-500" />
          <h2 className="text-lg font-bold text-slate-800">② エリア・所在地</h2>
        </div>
        <CardContent className="p-6 grid grid-cols-2 gap-6">
          {[
            { label: "物件", prefKey: "property_pref", cityKey: "property_city" },
            { label: "自宅", prefKey: "home_pref", cityKey: "home_city" },
            { label: "法人所在地", prefKey: "corporate_pref", cityKey: "corporate_city" },
          ].map(({ label, prefKey, cityKey }) => (
            <>
              <div className="space-y-2" key={`${prefKey}-pref`}>
                <Label className="font-bold text-slate-700 text-sm">{label}（都道府県）</Label>
                <Select value={(form as any)[prefKey]} onValueChange={(v) => set(prefKey, v)}>
                  <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="選択" /></SelectTrigger>
                  <SelectContent>{PREFECTURES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2" key={`${cityKey}-city`}>
                <Label className="font-bold text-slate-700 text-sm">{label}（市区町村詳細）</Label>
                <Input className="h-11 rounded-xl bg-slate-50" value={(form as any)[cityKey]} onChange={(e) => set(cityKey, e.target.value)} />
              </div>
            </>
          ))}
        </CardContent>
      </Card>

      {/* Section 3: Loan Conditions */}
      <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Banknote className="w-5 h-5 text-blue-500" />
          <h2 className="text-lg font-bold text-slate-800">③ 融資条件</h2>
        </div>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-3">
            <Label className="font-bold text-slate-700 text-sm">融資評価</Label>
            <RadioGroup value={form.loan_status} onValueChange={(v) => set("loan_status", v)} className="flex gap-6">
              {[["融資OK", "text-emerald-600"], ["融資NG", "text-red-600"], ["判断待ち", "text-orange-600"]].map(([val, cls]) => (
                <div className="flex items-center space-x-2" key={val}>
                  <RadioGroupItem value={val} id={`ls-${val}`} />
                  <Label htmlFor={`ls-${val}`} className={`text-sm font-bold cursor-pointer ${cls}`}>{val}</Label>
                </div>
              ))}
            </RadioGroup>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="font-bold text-slate-700 text-sm">融資承認時期</Label>
              <Input type="month" className="h-11 rounded-xl" value={form.approval_date} onChange={(e) => set("approval_date", e.target.value)} />
            </div>
            <div className="space-y-2 pt-8">
              <div className="flex items-center space-x-2">
                <Checkbox id="vas" checked={form.is_vas_brokerage} onCheckedChange={(c) => set("is_vas_brokerage", c)} />
                <Label htmlFor="vas" className="text-sm font-bold text-slate-700 cursor-pointer">VAS仲介物件</Label>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-700 text-sm">構造</Label>
              <Select value={form.structure} onValueChange={(v) => set("structure", v)}>
                <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="選択" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="RC">RC（鉄筋コンクリート造）</SelectItem>
                  <SelectItem value="SRC">SRC（鉄骨鉄筋コンクリート造）</SelectItem>
                  <SelectItem value="S">S（重量鉄骨造）</SelectItem>
                  <SelectItem value="W">W（木造）</SelectItem>
                  <SelectItem value="W-ext">W（木造 劣化対策等級）</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-700 text-sm">建築年月</Label>
              <Input type="month" className="h-11 rounded-xl" value={form.building_date} onChange={(e) => set("building_date", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-700 text-sm">物件価格（万円）</Label>
              <Input type="number" className="h-11 rounded-xl" value={form.property_price} onChange={(e) => set("property_price", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-700 text-sm">融資金額（万円）</Label>
              <Input type="number" className="h-11 rounded-xl" value={form.loan_amount} onChange={(e) => set("loan_amount", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-700 text-sm">自己資金額（万円）</Label>
              <Input type="number" className="h-11 rounded-xl" value={form.own_capital} onChange={(e) => set("own_capital", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-700 text-sm">借入金利（%）</Label>
              <Input type="number" step="0.01" className="h-11 rounded-xl" value={form.interest_rate} onChange={(e) => set("interest_rate", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-slate-700 text-sm">借入期間（年）</Label>
              <Input type="number" className="h-11 rounded-xl" value={form.loan_term} onChange={(e) => set("loan_term", e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section 4: Attribute */}
      <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-800">④ 属性</h2>
        </div>
        <CardContent className="p-6 grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="font-bold text-slate-700 text-sm">所属</Label>
            <Select value={form.department} onValueChange={(v) => set("department", v)}>
              <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="選択" /></SelectTrigger>
              <SelectContent>
                {[["1","上場企業（東証一部）"],["2","上場企業（東証一部以外）"],["3","外資系・グローバル企業"],["4","非上場の大手企業"],["5","非上場の中小企業"],["6","小規模企業"],["7","自営業者（士業）"],["8","自営業者（士業以外）"],["9","公務員（国家公務員）"],["10","公務員（地方公務員）"],["11","国内金融機関（メガバンク）"],["12","国内金融機関（メガバンク以外）"],["13","外資系金融機関（メガバンク）"],["14","外資系金融機関（メガバンク以外）"],["15","医療機関（病院）"],["16","医療機関（診療所）"],["17","治療院"],["18","国内保険代理店"],["19","外資系保険代理店"],["20","不動産（仲介業）"],["21","不動産（管理業）"],["22","不動産（投資業）"],["23","機関投資家"],["99","その他"]].map(([v, l]) => (
                  <SelectItem key={v} value={v}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label className="font-bold text-slate-700 text-sm">役職</Label>
            <Select value={form.title} onValueChange={(v) => set("title", v)}>
              <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="選択" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="general">一般</SelectItem>
                <SelectItem value="manager">管理職</SelectItem>
                <SelectItem value="officer">役員</SelectItem>
                <SelectItem value="president">代表</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Section 5: Body */}
      <Card className="rounded-3xl border-slate-200 shadow-sm overflow-hidden bg-white">
        <div className="bg-slate-50/50 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-slate-500" />⑤ 本文・共有事項
          </h2>
          <Badge className="bg-red-50 text-red-600 border-none">個人特定情報NG</Badge>
        </div>
        <CardContent className="p-6">
          <Textarea
            className="resize-none h-40 rounded-xl"
            placeholder={`有益な情報、注意点、所感などを入力してください。\n※個人を特定できる情報の記載はお控えください。`}
            value={form.body}
            onChange={(e) => set("body", e.target.value)}
          />
        </CardContent>
      </Card>
    </form>
  );
}

export default function PublishNewPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-slate-400">Loading...</div>}>
      <PublishNewForm />
    </Suspense>
  );
}
