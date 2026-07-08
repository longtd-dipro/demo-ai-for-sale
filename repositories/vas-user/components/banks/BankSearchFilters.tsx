"use client";

import { useState } from "react";
import { Search, Map as MapIcon, RotateCcw, Building2, Banknote, MapPin, Building, Briefcase } from "lucide-react";
import { JapanGridMap } from "./JapanGridMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const BANK_TYPES = [
  { id: "mega", label: "メガ" },
  { id: "regional", label: "地銀" },
  { id: "shinkin", label: "信金" },
  { id: "credit_coop", label: "信用組合" },
  { id: "other", label: "その他" },
];

export interface BankSearchParams {
  prefectures: string[];
  freeWord: string;
  freeWordLogic: "AND" | "OR";
  bankTypes: string[];
  loanStatus: string | null;
  structure: string;
  propertyPriceMin: string;
  propertyPriceMax: string;
  interestRateMin: string;
  interestRateMax: string;
  loanTermMin: string;
  loanTermMax: string;
  location: string;
  attribute: string;
}

interface BankSearchFiltersProps {
  onSearch: (params: BankSearchParams) => void;
  onReset: () => void;
  bankCounts?: Record<string, number>;
}

export function BankSearchFilters({ onSearch, onReset, bankCounts = {} }: BankSearchFiltersProps) {
  const [params, setParams] = useState<BankSearchParams>({
    prefectures: [],
    freeWord: "",
    freeWordLogic: "AND",
    bankTypes: [],
    loanStatus: null,
    structure: "",
    propertyPriceMin: "",
    propertyPriceMax: "",
    interestRateMin: "",
    interestRateMax: "",
    loanTermMin: "",
    loanTermMax: "",
    location: "",
    attribute: "",
  });

  const handleBankTypeChange = (typeId: string, checked: boolean) => {
    setParams((prev) => ({
      ...prev,
      bankTypes: checked
        ? [...prev.bankTypes, typeId]
        : prev.bankTypes.filter((t) => t !== typeId),
    }));
  };

  const handleReset = () => {
    setParams({
      prefectures: [],
      freeWord: "",
      freeWordLogic: "AND",
      bankTypes: [],
      loanStatus: null,
      structure: "",
      propertyPriceMin: "",
      propertyPriceMax: "",
      interestRateMin: "",
      interestRateMax: "",
      loanTermMin: "",
      loanTermMax: "",
      location: "",
      attribute: "",
    });
    onReset();
  };

  const handleSearch = () => {
    onSearch(params);
  };

  const handlePrefectureChange = (prefs: string[]) => {
    const nextParams = { ...params, prefectures: prefs };
    setParams(nextParams);
    // Instant reload per user requirement (simulate debounce API reload)
    setTimeout(() => {
      onSearch(nextParams);
    }, 100);
  };

  return (
    <div className="space-y-6">
      {/* 2.1 Prefecture Map – Position-based Japan Grid */}
      <JapanGridMap
        selectedPrefectures={params.prefectures}
        onChange={handlePrefectureChange}
        bankCounts={bankCounts}
      />

      {/* 2.2 Free Word Search */}
      <div className="bg-white p-6 rounded-[24px] border border-slate-200/60 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            フリーワード検索
          </Label>
          <RadioGroup
            value={params.freeWordLogic}
            onValueChange={(val: "AND" | "OR") => setParams({ ...params, freeWordLogic: val })}
            className="flex items-center gap-4"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="AND" id="and" />
              <Label htmlFor="and" className="text-xs font-medium cursor-pointer">AND</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="OR" id="or" />
              <Label htmlFor="or" className="text-xs font-medium cursor-pointer">OR</Label>
            </div>
          </RadioGroup>
        </div>
        <Input
          value={params.freeWord}
          onChange={(e) => setParams({ ...params, freeWord: e.target.value })}
          placeholder="金融機関コード、店舗コード、金融機関名、店舗名、郵便番号、所在地、電話番号"
          className="h-12 rounded-xl bg-slate-50 border-slate-200"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 2.3 Bank Types */}
        <div className="bg-white p-6 rounded-[24px] border border-slate-200/60 shadow-sm space-y-4">
          <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-400" />
            金融機関種別
          </Label>
          <div className="flex flex-wrap gap-4">
            {BANK_TYPES.map((type) => (
              <div key={type.id} className="flex items-center space-x-2">
                <Checkbox
                  id={`type-${type.id}`}
                  checked={params.bankTypes.includes(type.id)}
                  onCheckedChange={(c) => handleBankTypeChange(type.id, c as boolean)}
                />
                <Label htmlFor={`type-${type.id}`} className="text-sm font-medium cursor-pointer">
                  {type.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* 2.4 Loan/Attack Conditions */}
        <div className="bg-white p-6 rounded-[24px] border border-slate-200/60 shadow-sm space-y-4">
           <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Banknote className="w-4 h-4 text-slate-400" />
            融資・アタック実績条件
          </Label>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="conditions" className="border-none">
              <AccordionTrigger className="hover:no-underline py-2 rounded-xl bg-slate-50 px-4 text-sm font-bold text-slate-600 border border-slate-200 data-[state=open]:bg-indigo-50 data-[state=open]:text-indigo-700 data-[state=open]:border-indigo-100 transition-colors">
                詳細条件を設定する
              </AccordionTrigger>
              <AccordionContent className="pt-4 space-y-4">
                
                <div className="space-y-3">
                  <Label className="text-xs font-bold text-slate-500">融資評価</Label>
                  <RadioGroup
                    value={params.loanStatus || ""}
                    onValueChange={(val) => setParams({ ...params, loanStatus: val })}
                    className="flex flex-wrap gap-4"
                  >
                    {[
                      { id: "status-ok", value: "融資OK", color: "text-emerald-600" },
                      { id: "status-ng", value: "融資NG", color: "text-red-600" },
                      { id: "status-wait", value: "判断待ち", color: "text-orange-600" },
                    ].map((item) => (
                      <div key={item.id} className="flex items-center space-x-2">
                        <RadioGroupItem value={item.value} id={item.id} />
                        <Label htmlFor={item.id} className={cn("text-sm font-bold cursor-pointer", item.color)}>
                          {item.value}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-500">物件価格 (万円/億)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        className="h-9 rounded-lg text-sm"
                        value={params.propertyPriceMin}
                        onChange={(e) => setParams({ ...params, propertyPriceMin: e.target.value })}
                      />
                      <span className="text-slate-400">~</span>
                      <Input
                        type="number"
                        placeholder="Max"
                        className="h-9 rounded-lg text-sm"
                        value={params.propertyPriceMax}
                        onChange={(e) => setParams({ ...params, propertyPriceMax: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-500">構造</Label>
                    <Select value={params.structure} onValueChange={(val) => setParams({ ...params, structure: val })}>
                      <SelectTrigger className="h-9 rounded-lg">
                        <SelectValue placeholder="選択" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">RC（鉄筋コンクリート造）</SelectItem>
                        <SelectItem value="2">SRC（鉄骨鉄筋コンクリート造）</SelectItem>
                        <SelectItem value="3">S（重量鉄骨造）</SelectItem>
                        <SelectItem value="4">W（木造）</SelectItem>
                        <SelectItem value="5">W（木造 劣化対策等級）</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-500">借入金利 (%)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="Min"
                        className="h-9 rounded-lg text-sm"
                        value={params.interestRateMin}
                        onChange={(e) => setParams({ ...params, interestRateMin: e.target.value })}
                      />
                      <span className="text-slate-400">~</span>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="Max"
                        className="h-9 rounded-lg text-sm"
                        value={params.interestRateMax}
                        onChange={(e) => setParams({ ...params, interestRateMax: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-500">借入期間 (年)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        className="h-9 rounded-lg text-sm"
                        value={params.loanTermMin}
                        onChange={(e) => setParams({ ...params, loanTermMin: e.target.value })}
                      />
                      <span className="text-slate-400">~</span>
                      <Input
                        type="number"
                        placeholder="Max"
                        className="h-9 rounded-lg text-sm"
                        value={params.loanTermMax}
                        onChange={(e) => setParams({ ...params, loanTermMax: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold text-slate-500">自宅・法人所在地</Label>
                    <Input
                      placeholder="エリア名を入力"
                      className="h-9 rounded-lg text-sm"
                      value={params.location}
                      onChange={(e) => setParams({ ...params, location: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label className="text-xs font-bold text-slate-500">属性</Label>
                    <Select value={params.attribute} onValueChange={(val) => setParams({ ...params, attribute: val })}>
                      <SelectTrigger className="h-9 rounded-lg">
                        <SelectValue placeholder="属性を選択" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">上場企業（東証一部）</SelectItem>
                        <SelectItem value="2">上場企業（東証一部以外）</SelectItem>
                        <SelectItem value="3">外資系・グローバル企業</SelectItem>
                        <SelectItem value="4">非上場の大手企業</SelectItem>
                        <SelectItem value="5">非上場の中小企業</SelectItem>
                        <SelectItem value="6">小規模企業</SelectItem>
                        <SelectItem value="7">自営業者（士業）</SelectItem>
                        <SelectItem value="8">自営業者（士業以外）</SelectItem>
                        <SelectItem value="9">公務員（国家公務員）</SelectItem>
                        <SelectItem value="10">公務員（地方公務員）</SelectItem>
                        <SelectItem value="11">国内金融機関（メガバンク）</SelectItem>
                        <SelectItem value="12">国内金融機関（メガバンク以外）</SelectItem>
                        <SelectItem value="13">外資系金融機関（メガバンク）</SelectItem>
                        <SelectItem value="14">外資系金融機関（メガバンク以外）</SelectItem>
                        <SelectItem value="15">医療機関（病院）</SelectItem>
                        <SelectItem value="16">医療機関（診療所）</SelectItem>
                        <SelectItem value="17">治療院</SelectItem>
                        <SelectItem value="18">国内保険代理店</SelectItem>
                        <SelectItem value="19">外資系保険代理店</SelectItem>
                        <SelectItem value="20">不動産（仲介業）</SelectItem>
                        <SelectItem value="21">不動産（管理業）</SelectItem>
                        <SelectItem value="22">不動産（投資業）</SelectItem>
                        <SelectItem value="23">機関投資家</SelectItem>
                        <SelectItem value="99">その他</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* 2.5 Buttons */}
      <div className="flex items-center justify-center gap-4 pt-4">
        <Button
          variant="outline"
          className="h-12 px-8 rounded-xl font-bold border-slate-200 hover:bg-slate-50 text-slate-600"
          onClick={handleReset}
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          条件をリセット
        </Button>
        <Button
          className="h-12 px-12 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200"
          onClick={handleSearch}
        >
          <Search className="w-5 h-5 mr-2" />
          この条件で検索する
        </Button>
      </div>

    </div>
  );
}
