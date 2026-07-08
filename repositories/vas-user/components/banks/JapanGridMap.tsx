"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface JapanGridMapProps {
  selectedPrefectures: string[];
  onChange: (prefs: string[]) => void;
  bankCounts?: Record<string, number>;
}

type Region = "hokkaido" | "tohoku" | "kanto" | "chubu" | "kinki" | "chugoku" | "shikoku" | "kyushu";

interface PrefData {
  name: string;
  short: string;
  col: number;
  row: number;
  region: Region;
}

// ──────────────────────────────────────────────────────────────────
//  Dummy bank counts — applied when no external data is passed
//  Ensures all prefectures are colourful & visible
// ──────────────────────────────────────────────────────────────────
const DUMMY_COUNTS: Record<string, number> = {
  "北海道": 87, "青森県": 34, "岩手県": 29, "宮城県": 58, "秋田県": 22,
  "山形県": 19, "福島県": 43, "茨城県": 61, "栃木県": 47, "群馬県": 52,
  "埼玉県": 95, "千葉県": 88, "東京都": 148, "神奈川県": 112, "新潟県": 41,
  "富山県": 18, "石川県": 22, "福井県": 14, "山梨県": 16, "長野県": 37,
  "岐阜県": 33, "静岡県": 55, "愛知県": 103, "三重県": 28, "滋賀県": 24,
  "京都府": 66, "大阪府": 129, "兵庫県": 79, "奈良県": 21, "和歌山県": 17,
  "鳥取県": 11, "島根県": 9, "岡山県": 39, "広島県": 61, "山口県": 27,
  "徳島県": 13, "香川県": 18, "愛媛県": 23, "高知県": 11, "福岡県": 97,
  "佐賀県": 14, "長崎県": 21, "熊本県": 35, "大分県": 19, "宮崎県": 16,
  "鹿児島県": 24, "沖縄県": 31,
};

// ──────────────────────────────────────────────────────────────────
//  Grid layout: 12 columns × 14 rows, each cell = 80×76px with 6px gap
// ──────────────────────────────────────────────────────────────────
const PREFS: PrefData[] = [
  { name: "北海道",   short: "北海道",  col: 10, row: 1,  region: "hokkaido" },
  // 東北
  { name: "青森県",   short: "青森",    col: 10, row: 2,  region: "tohoku" },
  { name: "岩手県",   short: "岩手",    col: 11, row: 3,  region: "tohoku" },
  { name: "秋田県",   short: "秋田",    col: 10, row: 3,  region: "tohoku" },
  { name: "宮城県",   short: "宮城",    col: 11, row: 4,  region: "tohoku" },
  { name: "山形県",   short: "山形",    col: 10, row: 4,  region: "tohoku" },
  { name: "福島県",   short: "福島",    col: 10, row: 5,  region: "tohoku" },
  // 関東
  { name: "茨城県",   short: "茨城",    col: 11, row: 5,  region: "kanto" },
  { name: "栃木県",   short: "栃木",    col: 10, row: 6,  region: "kanto" },
  { name: "群馬県",   short: "群馬",    col: 9,  row: 6,  region: "kanto" },
  { name: "千葉県",   short: "千葉",    col: 12, row: 6,  region: "kanto" },
  { name: "埼玉県",   short: "埼玉",    col: 10, row: 7,  region: "kanto" },
  { name: "東京都",   short: "東京",    col: 11, row: 7,  region: "kanto" },
  { name: "神奈川県", short: "神奈川",  col: 11, row: 8,  region: "kanto" },
  // 中部
  { name: "新潟県",   short: "新潟",    col: 8,  row: 5,  region: "chubu" },
  { name: "長野県",   short: "長野",    col: 9,  row: 7,  region: "chubu" },
  { name: "山梨県",   short: "山梨",    col: 10, row: 8,  region: "chubu" },
  { name: "静岡県",   short: "静岡",    col: 10, row: 9,  region: "chubu" },
  { name: "富山県",   short: "富山",    col: 8,  row: 6,  region: "chubu" },
  { name: "石川県",   short: "石川",    col: 7,  row: 6,  region: "chubu" },
  { name: "福井県",   short: "福井",    col: 7,  row: 7,  region: "chubu" },
  { name: "岐阜県",   short: "岐阜",    col: 8,  row: 7,  region: "chubu" },
  { name: "愛知県",   short: "愛知",    col: 9,  row: 8,  region: "chubu" },
  // 近畿
  { name: "三重県",   short: "三重",    col: 8,  row: 9,  region: "kinki" },
  { name: "滋賀県",   short: "滋賀",    col: 7,  row: 8,  region: "kinki" },
  { name: "京都府",   short: "京都",    col: 6,  row: 8,  region: "kinki" },
  { name: "大阪府",   short: "大阪",    col: 6,  row: 9,  region: "kinki" },
  { name: "兵庫県",   short: "兵庫",    col: 5,  row: 9,  region: "kinki" },
  { name: "奈良県",   short: "奈良",    col: 7,  row: 9,  region: "kinki" },
  { name: "和歌山県", short: "和歌山",  col: 7,  row: 10, region: "kinki" },
  // 中国
  { name: "鳥取県",   short: "鳥取",    col: 5,  row: 8,  region: "chugoku" },
  { name: "島根県",   short: "島根",    col: 4,  row: 8,  region: "chugoku" },
  { name: "岡山県",   short: "岡山",    col: 5,  row: 9,  region: "chugoku" },
  { name: "広島県",   short: "広島",    col: 4,  row: 9,  region: "chugoku" },
  { name: "山口県",   short: "山口",    col: 3,  row: 9,  region: "chugoku" },
  // 四国
  { name: "徳島県",   short: "徳島",    col: 6,  row: 10, region: "shikoku" },
  { name: "香川県",   short: "香川",    col: 5,  row: 10, region: "shikoku" },
  { name: "愛媛県",   short: "愛媛",    col: 4,  row: 10, region: "shikoku" },
  { name: "高知県",   short: "高知",    col: 5,  row: 11, region: "shikoku" },
  // 九州・沖縄
  { name: "福岡県",   short: "福岡",    col: 2,  row: 9,  region: "kyushu" },
  { name: "佐賀県",   short: "佐賀",    col: 1,  row: 9,  region: "kyushu" },
  { name: "長崎県",   short: "長崎",    col: 1,  row: 10, region: "kyushu" },
  { name: "大分県",   short: "大分",    col: 3,  row: 10, region: "kyushu" },
  { name: "熊本県",   short: "熊本",    col: 2,  row: 10, region: "kyushu" },
  { name: "宮崎県",   short: "宮崎",    col: 3,  row: 11, region: "kyushu" },
  { name: "鹿児島県", short: "鹿児島",  col: 2,  row: 11, region: "kyushu" },
  { name: "沖縄県",   short: "沖縄",    col: 1,  row: 13, region: "kyushu" },
];

// ── Region palette ──────────────────────────────────────────────
type Palette = { lo: string; md: string; hi: string; text: string; selectedBg: string; selectedText: string; glow: string; label: string };

const PALETTE: Record<Region, Palette> = {
  hokkaido: { label: "北海道",    lo: "#dbeafe", md: "#60a5fa", hi: "#1d4ed8", text: "#1e3a8a", selectedBg: "#1d4ed8", selectedText: "#fff", glow: "#93c5fd" },
  tohoku:   { label: "東北",      lo: "#e0f2fe", md: "#38bdf8", hi: "#0369a1", text: "#0c4a6e", selectedBg: "#0369a1", selectedText: "#fff", glow: "#7dd3fc" },
  kanto:    { label: "関東",      lo: "#cffafe", md: "#22d3ee", hi: "#0e7490", text: "#164e63", selectedBg: "#0e7490", selectedText: "#fff", glow: "#67e8f9" },
  chubu:    { label: "中部",      lo: "#dcfce7", md: "#4ade80", hi: "#15803d", text: "#14532d", selectedBg: "#15803d", selectedText: "#fff", glow: "#86efac" },
  kinki:    { label: "関西",      lo: "#fef9c3", md: "#facc15", hi: "#a16207", text: "#713f12", selectedBg: "#ca8a04", selectedText: "#fff", glow: "#fde047" },
  chugoku:  { label: "中国",      lo: "#ffedd5", md: "#fb923c", hi: "#c2410c", text: "#7c2d12", selectedBg: "#c2410c", selectedText: "#fff", glow: "#fdba74" },
  shikoku:  { label: "四国",      lo: "#fef3c7", md: "#fbbf24", hi: "#b45309", text: "#78350f", selectedBg: "#b45309", selectedText: "#fff", glow: "#fcd34d" },
  kyushu:   { label: "九州・沖縄", lo: "#ffe4e6", md: "#fb7185", hi: "#be123c", text: "#881337", selectedBg: "#be123c", selectedText: "#fff", glow: "#fca5a5" },
};

function getCountColor(count: number, maxCount: number, palette: Palette): { bg: string; textColor: string } {
  const pct = count / maxCount;
  if (pct > 0.65) return { bg: palette.hi, textColor: "#fff" };
  if (pct > 0.3)  return { bg: palette.md, textColor: palette.text };
  return              { bg: palette.lo, textColor: palette.text };
}

export function JapanGridMap({ selectedPrefectures, onChange, bankCounts: externalCounts }: JapanGridMapProps) {
  // Merge passed counts with dummy data; dummy fills where external is missing
  const bankCounts: Record<string, number> = { ...DUMMY_COUNTS, ...(externalCounts ?? {}) };

  const maxCount = Math.max(1, ...PREFS.map((p) => bankCounts[p.name] ?? 0));

  const [hoveredRegion, setHoveredRegion] = useState<Region | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const toggle = (name: string) => {
    if (selectedPrefectures.includes(name)) {
      onChange(selectedPrefectures.filter((p) => p !== name));
    } else {
      onChange([...selectedPrefectures, name]);
    }
  };

  const removeOne = (name: string) => onChange(selectedPrefectures.filter((p) => p !== name));
  const clearAll  = ()             => onChange([]);

  return (
    <div
      className={cn(
        "w-full flex flex-col items-center gap-5 transition-all duration-700",
        mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}
    >
      {/* ── Selected chips ─────────────────────────────────── */}
      {selectedPrefectures.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 justify-center max-w-4xl w-full px-4">
          <span className="text-xs font-bold text-slate-400 shrink-0">選択中:</span>
          {selectedPrefectures.map((name) => {
            const region = PREFS.find((p) => p.name === name)?.region ?? "kanto";
            const pal    = PALETTE[region];
            return (
              <button
                key={name}
                onClick={() => removeOne(name)}
                className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold border-2 transition-all hover:opacity-80 active:scale-95"
                style={{ background: pal.selectedBg, color: pal.selectedText, borderColor: pal.glow, boxShadow: `0 0 0 3px ${pal.glow}44` }}
              >
                {name} ✕
              </button>
            );
          })}
          <button
            onClick={clearAll}
            className="text-xs text-slate-400 hover:text-slate-700 font-bold underline underline-offset-2"
          >
            すべて解除
          </button>
        </div>
      )}

      {/* ── Map container ──────────────────────────────────── */}
      <div className="w-full overflow-x-auto pb-3">
        <div className="mx-auto" style={{ maxWidth: 1080 }}>
          {/* Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(12, 80px)",
              gridTemplateRows: "repeat(14, 72px)",
              gap: "8px",
              margin: "0 auto",
              width: "fit-content",
            }}
          >
            {PREFS.map((pref) => {
              const count      = bankCounts[pref.name] ?? 0;
              const isSelected = selectedPrefectures.includes(pref.name);
              const isRegionHover = hoveredRegion === pref.region;
              const pal        = PALETTE[pref.region];
              const { bg, textColor } = getCountColor(count, maxCount, pal);

              // Selected overrides everything
              const cardBg   = isSelected ? pal.selectedBg : bg;
              const cardText = isSelected ? pal.selectedText : textColor;
              const shadow   = isSelected
                ? `0 0 0 3px ${pal.glow}, 0 8px 24px ${pal.glow}88`
                : isRegionHover
                  ? `0 4px 16px ${pal.glow}88`
                  : "0 2px 8px rgba(0,0,0,0.08)";

              return (
                <button
                  key={pref.name}
                  style={{
                    gridColumn: pref.col,
                    gridRow:    pref.row,
                    background: cardBg,
                    color:      cardText,
                    boxShadow:  shadow,
                    transform:  isSelected ? "scale(1.1)" : isRegionHover ? "scale(1.04)" : "scale(1)",
                    transition: "all 0.2s cubic-bezier(0.34,1.56,0.64,1)",
                    borderRadius: 16,
                    border: isSelected ? `2px solid ${pal.glow}` : "2px solid transparent",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "6px 4px",
                    zIndex: isSelected ? 10 : isRegionHover ? 5 : 1,
                    position: "relative",
                  }}
                  title={`${pref.name} — ${count}件`}
                  onClick={() => toggle(pref.name)}
                  onMouseEnter={() => setHoveredRegion(pref.region)}
                  onMouseLeave={() => setHoveredRegion(null)}
                >
                  <span style={{ fontSize: 13, fontWeight: 800, lineHeight: 1.2, letterSpacing: "-0.02em" }}>
                    {pref.short}
                  </span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      marginTop: 3,
                      opacity: isSelected ? 0.85 : 0.7,
                    }}
                  >
                    {count}件
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Heatmap legend + region chips ──────────────────── */}
      <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-2 max-w-4xl px-4">
        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
          <span>少</span>
          <div className="flex gap-0.5">
            {["#e0e7ff","#a5b4fc","#6366f1","#3730a3"].map((c) => (
              <span key={c} style={{ background: c }} className="w-5 h-3 rounded-sm block" />
            ))}
          </div>
          <span>多</span>
        </div>
        <div className="h-4 w-px bg-slate-200" />
        {(Object.entries(PALETTE) as [Region, Palette][]).map(([key, pal]) => (
          <span
            key={key}
            className="flex items-center gap-1.5 text-[11px] font-bold rounded-full px-2.5 py-1 border"
            style={{ background: pal.lo, color: pal.text, borderColor: pal.md }}
          >
            <span className="w-2 h-2 rounded-full inline-block" style={{ background: pal.hi }} />
            {pal.label}
          </span>
        ))}
      </div>
    </div>
  );
}
