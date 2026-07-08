"use client";

import React, { useMemo } from "react";
import { cn } from "@/lib/utils";
import { X, CheckSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface PrefectureGridSelectorProps {
  selectedPrefectures: string[];
  onChange: (prefs: string[]) => void;
  bankCounts?: Record<string, number>;
}

const REGIONS = [
  {
    name: "北海道・東北",
    color: "indigo",
    prefectures: ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県"],
  },
  {
    name: "関東",
    color: "blue",
    prefectures: ["茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県"],
  },
  {
    name: "中部",
    color: "green",
    prefectures: ["新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県"],
  },
  {
    name: "関西",
    color: "yellow",
    prefectures: ["三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県"],
  },
  {
    name: "中国・四国",
    color: "orange",
    prefectures: ["鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県"],
  },
  {
    name: "九州・沖縄",
    color: "red",
    prefectures: ["福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"],
  },
];

const colorStyles: Record<string, { base: string; hover: string; selected: string }> = {
  indigo: {
    base: "bg-indigo-50 text-indigo-900 border-indigo-100",
    hover: "hover:bg-indigo-100 hover:border-indigo-300 hover:shadow-md",
    selected: "bg-indigo-600 text-white border-indigo-600 shadow-indigo-200 shadow-lg ring-2 ring-indigo-200",
  },
  blue: {
    base: "bg-blue-50 text-blue-900 border-blue-100",
    hover: "hover:bg-blue-100 hover:border-blue-300 hover:shadow-md",
    selected: "bg-blue-600 text-white border-blue-600 shadow-blue-200 shadow-lg ring-2 ring-blue-200",
  },
  green: {
    base: "bg-emerald-50 text-emerald-900 border-emerald-100",
    hover: "hover:bg-emerald-100 hover:border-emerald-300 hover:shadow-md",
    selected: "bg-emerald-600 text-white border-emerald-600 shadow-emerald-200 shadow-lg ring-2 ring-emerald-200",
  },
  yellow: {
    base: "bg-amber-50 text-amber-900 border-amber-100",
    hover: "hover:bg-amber-100 hover:border-amber-300 hover:shadow-md",
    selected: "bg-amber-500 text-white border-amber-500 shadow-amber-200 shadow-lg ring-2 ring-amber-200",
  },
  orange: {
    base: "bg-orange-50 text-orange-900 border-orange-100",
    hover: "hover:bg-orange-100 hover:border-orange-300 hover:shadow-md",
    selected: "bg-orange-500 text-white border-orange-500 shadow-orange-200 shadow-lg ring-2 ring-orange-200",
  },
  red: {
    base: "bg-rose-50 text-rose-900 border-rose-100",
    hover: "hover:bg-rose-100 hover:border-rose-300 hover:shadow-md",
    selected: "bg-rose-600 text-white border-rose-600 shadow-rose-200 shadow-lg ring-2 ring-rose-200",
  },
};

export function PrefectureGridSelector({
  selectedPrefectures,
  onChange,
  bankCounts = {},
}: PrefectureGridSelectorProps) {
  
  const togglePrefecture = (pref: string) => {
    if (selectedPrefectures.includes(pref)) {
      onChange(selectedPrefectures.filter((p) => p !== pref));
    } else {
      onChange([...selectedPrefectures, pref]);
    }
  };

  const removePrefecture = (pref: string) => {
    onChange(selectedPrefectures.filter((p) => p !== pref));
  };

  const toggleRegion = (regionPrefectures: string[]) => {
    const allSelected = regionPrefectures.every((p) => selectedPrefectures.includes(p));
    if (allSelected) {
      // Remove all elements of this region
      onChange(selectedPrefectures.filter((p) => !regionPrefectures.includes(p)));
    } else {
      // Add missing elements of this region
      const newSelected = [...selectedPrefectures];
      regionPrefectures.forEach((p) => {
        if (!newSelected.includes(p)) {
          newSelected.push(p);
        }
      });
      onChange(newSelected);
    }
  };

  const clearAll = () => {
    onChange([]);
  };

  return (
    <div className="space-y-6">
      {/* Selected Chips Area */}
      {selectedPrefectures.length > 0 && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-600">選択中の都道府県 ({selectedPrefectures.length})</span>
            <button
              onClick={clearAll}
              className="text-xs font-bold text-slate-400 hover:text-slate-700 underline decoration-slate-300 underline-offset-2"
            >
              すべて解除
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedPrefectures.map((pref) => {
              // Find region color for the chip
              const region = REGIONS.find((r) => r.prefectures.includes(pref));
              const colorBase = region ? region.color : "indigo";
              return (
                <Badge
                  key={pref}
                  variant="secondary"
                  className={cn(
                    "px-3 py-1.5 text-sm cursor-pointer shadow-sm hover:opacity-80 transition-opacity flex items-center gap-1",
                    colorStyles[colorBase].selected
                  )}
                  onClick={() => removePrefecture(pref)}
                >
                  {pref}
                  <X className="w-3.5 h-3.5 ml-1 opacity-70" />
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      {/* Grid Area */}
      <div className="bg-white border text-center border-slate-200 rounded-[28px] p-6 shadow-sm space-y-8">
        {REGIONS.map((region) => {
          const regionSelectedAll = region.prefectures.every((p) => selectedPrefectures.includes(p));
          
          return (
            <div key={region.name} className="space-y-3 text-left">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h3 className="font-bold text-slate-700">{region.name}</h3>
                <button
                  onClick={() => toggleRegion(region.prefectures)}
                  className="text-xs font-bold text-slate-400 hover:text-indigo-600 flex items-center gap-1 transition-colors"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  {regionSelectedAll ? "すべて解除" : "すべて選択"}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 xl:gap-3">
                {region.prefectures.map((pref) => {
                  const count = bankCounts[pref] || 0;
                  const isSelected = selectedPrefectures.includes(pref);
                  const hasData = count > 0;
                  
                  // Styles
                  const cStyles = colorStyles[region.color];
                  const stateStyles = isSelected
                    ? cStyles.selected
                    : hasData
                    ? cn(cStyles.base, cStyles.hover)
                    : "bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed opacity-60";

                  return (
                    <button
                      key={pref}
                      onClick={() => hasData && togglePrefecture(pref)}
                      disabled={!hasData}
                      className={cn(
                        "relative flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-300",
                        "hover:scale-[1.03] active:scale-[0.98]",
                        stateStyles
                      )}
                      title={hasData ? `${pref}\n銀行数: ${count}件` : `${pref}\n該当データなし`}
                    >
                      <span className={cn("font-bold text-sm", isSelected ? "text-white" : hasData ? "text-slate-800": "")}>
                        {pref}
                      </span>
                      <span className={cn(
                        "text-xs font-bold mt-1",
                        isSelected ? "text-white/80" : hasData ? "text-slate-500" : "text-slate-300"
                      )}>
                        {count}件
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
