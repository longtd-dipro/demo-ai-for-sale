"use client";

/**
 * Seminar Discovery Lab – experimental UI
 * Airbnb + Netflix + MasterClass hybrid. Prototype only.
 * Route: /mypage/seminar-discovery-lab
 */

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  Calendar,
  User,
  Users,
  ChevronLeft,
  ChevronRight,
  X,
  Grid3X3,
  List,
  Sparkles,
  Flame,
  Video,
  Clock,
  ShoppingCart,
  Trash2,
  CreditCard,
  Timer,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  DUMMY_SEMINARS,
  CATEGORY_NODES,
  type CategoryNode,
  type DummySeminar,
  type SeminarCategory,
  type SeminarFormat,
} from "@/lib/dummy-seminar-data";
import { useEventCart } from "@/contexts/event-cart-context";
import { mockEvents, mockUsers } from "@/lib/mock-event-data";
import { EventPricingEngine } from "@/lib/event-pricing-engine";

// ─── Countdown Hook ─────────────────────────────────────────────
function useCountdown(targetDate?: string) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    if (!targetDate) {
      setTimeLeft(null);
      return;
    }

    const calculateTimeLeft = () => {
      const difference = new Date(targetDate).getTime() - new Date().getTime();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft(null);
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return timeLeft;
}

// Mock level for filter: map category to シニア / ベーシック / VOC生
type SeminarLevel = "シニア" | "ベーシック" | "VOC生";
const CATEGORY_TO_LEVEL: Record<SeminarCategory, SeminarLevel> = {
  ビジネス: "ベーシック",
  ベーシック: "ベーシック",
  金融: "シニア",
  不動産: "VOC生",
};

// Tag options (exact labels from spec)
const TAG_OPTIONS = [
  "シニア",
  "ベーシック",
  "VOC生",
  "オンライン",
  "対面",
  "ハイブリッド",
  "無料講座",
  "有料講座",
] as const;
type TagValue = (typeof TAG_OPTIONS)[number];

// Filter panel state
interface FilterState {
  format: ("オンライン" | "対面" | "ハイブリッド")[];
  categoryIds: string[];
  priceMin: number;
  priceMax: number;
  trainer: string[];
  dateStart: string;
  dateEnd: string;
  courseType: ("無料講座" | "有料講座")[];
  audience: ("新規受講生" | "再受講生")[];
}

const defaultFilters: FilterState = {
  format: [],
  categoryIds: [],
  priceMin: 0,
  priceMax: 100000,
  trainer: [],
  dateStart: "",
  dateEnd: "",
  courseType: [],
  audience: [],
};

// Map seminar (dummy) to event_id for cart/checkout/register flow (same as mypage/cart/checkout)
const EVENT_IDS = mockEvents.slice(0, 5).map((e) => e.id); // event-001 ... event-005
function getEventIdForSeminar(seminar: DummySeminar): string {
  const i = parseInt(seminar.id.replace("seminar-", ""), 10) - 1;
  return EVENT_IDS[Math.abs(i) % EVENT_IDS.length];
}

// Section data (mock)
const CAMPAIGN_SEMINARS = DUMMY_SEMINARS.filter(s => s.discount_percentage).slice(0, 3);
const POPULAR = DUMMY_SEMINARS.slice(0, 8);
const NEW = DUMMY_SEMINARS.slice(4, 12);
const AI_RECOMMENDED = DUMMY_SEMINARS.slice(2, 8); // mock AI picks
const ONLINE = DUMMY_SEMINARS.filter((s) => s.format === "オンライン").slice(
  0,
  8,
);

// ─── Skeleton card ─────────────────────────────────────────────
function CardSkeleton({ list }: { list?: boolean }) {
  if (list) {
    return (
      <div className="flex gap-4 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-sm p-4">
        <Skeleton className="w-48 aspect-[4/3] rounded-2xl flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-20 rounded-full" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-full max-w-sm" />
          <div className="flex gap-4 mt-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-28" />
          </div>
          <Skeleton className="h-6 w-20 mt-2" />
          <Skeleton className="h-10 w-28 rounded-full mt-2" />
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-sm flex flex-col">
      <Skeleton className="aspect-[4/3] w-full rounded-t-2xl" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-20 rounded-full" />
        <Skeleton className="h-5 w-full" />
        <div className="flex gap-2 text-sm">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-10 w-full rounded-full mt-2" />
      </div>
    </div>
  );
}

// ─── Seminar card (Airbnb-style) ─────────────────────────────────
function SeminarCard({
  seminar,
  viewMode,
  showAiBadge,
  onDetail,
}: {
  seminar: DummySeminar;
  viewMode: "grid" | "list";
  showAiBadge?: boolean;
  onDetail: (s: DummySeminar) => void;
}) {
  const isOnline = seminar.format === "オンライン";
  const eventId = getEventIdForSeminar(seminar);
  const isCampaignActive = !!(
    seminar.discount_percentage &&
    seminar.discount_price &&
    seminar.discount_start_date &&
    seminar.discount_end_date &&
    new Date(seminar.discount_start_date) <= new Date() &&
    new Date(seminar.discount_end_date) >= new Date()
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onDetail(seminar)}
      onKeyDown={(e) => e.key === "Enter" && onDetail(seminar)}
      className={cn(
        "group/card cursor-pointer relative bg-white border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.06)] hover:shadow-lg transition-all duration-300 ease-out",
        viewMode === "list"
          ? "flex flex-col md:flex-row gap-0 md:gap-6 p-4 md:p-5 rounded-2xl hover:-translate-y-1"
          : "flex flex-col rounded-2xl overflow-hidden hover:-translate-y-[6px]",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden flex-shrink-0 bg-slate-200 transition-transform duration-500 ease-out group-hover/card:scale-[1.02]",
          viewMode === "list"
            ? "w-full aspect-[4/3] md:w-[240px] md:h-[160px] md:aspect-auto rounded-xl"
            : "w-full aspect-[4/3] rounded-t-2xl",
        )}
      >
        <img
          src={seminar.thumbnail}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
          onError={(e) => {
            const target = e.currentTarget;
            target.style.display = "none";
            if (target.nextElementSibling)
              (target.nextElementSibling as HTMLElement).style.display =
                "block";
          }}
        />
        {isCampaignActive && (
          <div className="absolute -top-3 -right-3 z-20 transform rotate-12 transition-transform duration-300 group-hover/card:scale-110 group-hover/card:rotate-6">
            <Badge className="bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 text-white font-bold px-3 py-1.5 shadow-xl border-2 border-white text-sm flex items-center gap-1">
              <Sparkles className="h-3 w-3" />
              {seminar.discount_percentage}% OFF
            </Badge>
          </div>
        )}

        <div
          className="absolute inset-0 bg-gradient-to-br from-slate-400 to-slate-600"
          style={{ display: "none" }}
          aria-hidden
        />

        <div className="absolute top-2 left-2 flex flex-wrap gap-1.5 z-10">
          <span
            className={cn(
              "px-2.5 py-1 rounded-full text-xs font-semibold text-white shadow backdrop-blur-md bg-opacity-90",
              isOnline ? "bg-teal-500" : "bg-slate-600",
            )}
          >
            {isOnline ? "ONLINE" : "OFFLINE"}
          </span>
          {showAiBadge && (
            <span
              className="px-2.5 py-1 rounded-full text-xs font-semibold text-white shadow backdrop-blur-md bg-opacity-90"
              style={{
                background: "linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)",
              }}
            >
              AIおすすめ
            </span>
          )}
        </div>

        {/* Animated Campaign Ribbon */}
        {isCampaignActive && (
          <div className="absolute -top-10 -right-10 w-24 h-24 overflow-hidden z-10">
            <div className="absolute top-0 left-0 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-[10px] font-bold py-1 w-full text-center transform rotate-45 translate-x-[22%] translate-y-[100%] shadow-md tracking-wider">
              EARLY BIRD
            </div>
          </div>
        )}
      </div>

      <div
        className={cn(
          "flex flex-col flex-1 min-w-0 bg-white relative z-10",
          viewMode === "list" ? "pt-4 md:pt-0" : "p-4",
        )}
      >
        <p className="text-xs text-slate-500">{seminar.category}</p>
        <h3 className="font-semibold text-slate-900 line-clamp-2 mt-0.5">
          {seminar.title}
        </h3>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm text-slate-600">
          <span className="flex items-center gap-1">
            <User className="h-3.5 w-3.5 flex-shrink-0" />
            {seminar.speaker}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 flex-shrink-0" />
            {seminar.date.replace(/-/g, "/")}
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5 flex-shrink-0" />
            残り{seminar.remainingSeats}席
          </span>
        </div>

        <div className="mt-2 flex items-baseline gap-2 flex-wrap">
          {isCampaignActive ? (
            <>
              <p className="text-sm font-medium text-slate-400 line-through decoration-slate-400">
                ¥{seminar.price.toLocaleString()}
              </p>
              <p className="text-lg font-bold text-pink-600 flex items-center gap-1">
                <Flame className="h-4 w-4 animate-pulse" />¥
                {seminar.discount_price?.toLocaleString()}
              </p>
            </>
          ) : (
            <p className="text-lg font-bold text-slate-900">
              {seminar.price === 0
                ? "無料"
                : `¥${seminar.price.toLocaleString()}`}
            </p>
          )}
        </div>

        <Button
          className="w-full rounded-full font-black bg-indigo-600 hover:bg-indigo-500 text-white hover:scale-[1.03] hover:shadow-xl transition-all duration-300 h-11"
          onClick={(e) => {
            e.stopPropagation();
            onDetail(seminar);
          }}
        >
          詳細を見る
        </Button>
      </div>

      {/* Glow effect on hover if campaign is active */}
      {isCampaignActive && (
        <div className="absolute inset-0 rounded-2xl ring-2 ring-pink-500/0 group-hover/card:ring-pink-500/50 transition-all duration-300 pointer-events-none" />
      )}
    </div>
  );
}

// ─── Horizontal carousel with arrows ──────────────────────────
function Carousel({
  title,
  icon: Icon,
  seminars,
  aiIndices,
  viewMode,
  onDetail,
}: {
  title: string;
  icon: React.ElementType;
  seminars: DummySeminar[];
  aiIndices?: Set<number>;
  viewMode: "grid" | "list";
  onDetail: (s: DummySeminar) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const step = 320;
    scrollRef.current.scrollBy({
      left: dir === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  if (seminars.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="h-5 w-5 text-slate-600" />
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      </div>
      <div className="relative group/carousel">
        <button
          type="button"
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 z-10 w-10 h-10 rounded-full bg-white shadow-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:scale-105 hover:shadow-xl transition-all duration-200 md:opacity-0 md:group-hover/carousel:opacity-100"
          aria-label="左にスクロール"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scroll-smooth pb-2 -mx-1 px-1 scrollbar-hide"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {seminars.map((s, i) => (
            <div key={s.id} className="flex-shrink-0 w-[280px] md:w-[300px]">
              <SeminarCard
                seminar={s}
                viewMode="grid"
                showAiBadge={aiIndices?.has(i)}
                onDetail={onDetail}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 z-10 w-10 h-10 rounded-full bg-white shadow-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:scale-105 hover:shadow-xl transition-all duration-200 md:opacity-0 md:group-hover/carousel:opacity-100"
          aria-label="右にスクロール"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}

// ─── Campaign Slider (Promotion Area) ────────────────────────
function CampaignSlider({
  seminars,
  onDetail,
}: {
  seminars: DummySeminar[];
  onDetail: (s: DummySeminar) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % seminars.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [seminars.length]);

  if (seminars.length === 0) return null;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-slate-900 group shadow-2xl mb-12 aspect-[21/9] md:aspect-[3/1]">
      {seminars.map((seminar, idx) => (
        <div
          key={seminar.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-1000 ease-in-out flex items-center p-6 md:p-12",
            idx === activeIndex ? "opacity-100 z-10" : "opacity-0 z-0"
          )}
        >
          {/* Background Image with Overlay */}
          <div className="absolute inset-0 z-0">
            <img
              src={seminar.thumbnail}
              alt=""
              className="w-full h-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent" />
          </div>

          <div className="relative z-10 flex-1 space-y-4 max-w-2xl">
            <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white font-bold px-3 py-1 border-none shadow-lg">
              SPECIAL OFFER
            </Badge>
            <h2 className="text-3xl md:text-5xl font-black text-white leading-tight drop-shadow-lg">
              {seminar.title}
            </h2>
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <span className="text-slate-400 text-sm line-through decoration-slate-400">
                  通常 ¥{seminar.price.toLocaleString()}
                </span>
                <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-orange-400">
                  今だけ ¥{seminar.discount_price?.toLocaleString()}
                </span>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl px-4 py-2 border border-white/20">
                <span className="text-white font-black text-xl">{seminar.discount_percentage}% OFF</span>
              </div>
            </div>
            <Button
              size="lg"
              className="h-14 px-10 rounded-full font-bold text-lg bg-white text-slate-900 hover:bg-slate-100 shadow-xl group/btn"
              onClick={() => onDetail(seminar)}
            >
              今すぐ予約する
              <ChevronRight className="h-5 w-5 ml-2 group-hover/btn:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>
      ))}

      {/* Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {seminars.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveIndex(i)}
            className={cn(
              "w-2 h-2 rounded-full transition-all duration-300",
              i === activeIndex ? "w-8 bg-white" : "bg-white/40"
            )}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Filter Sidebar (Persistent for v2) ────────────────────────
function FilterSidebar({
  filters,
  setFilters,
  trainers,
}: {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  trainers: string[];
}) {
  const [expandedParents, setExpandedParents] = useState<Set<string>>(new Set());

  const toggle = <K extends keyof FilterState>(
    key: K,
    value: FilterState[K] extends (infer U)[] ? U : never,
  ) => {
    setFilters((prev) => {
      const arr = prev[key] as unknown[];
      const next = arr.includes(value)
        ? arr.filter((x) => x !== value)
        : [...arr, value];
      return { ...prev, [key]: next };
    });
  };

  const toggleFormat = (v: "オンライン" | "対面" | "ハイブリッド") => toggle("format", v);
  const toggleAudience = (v: "新規受講生" | "再受講生") => toggle("audience", v);
  const toggleTrainer = (v: string) => toggle("trainer", v);

  const parentCategories = CATEGORY_NODES.filter(c => c.parent_id === null);

  const toggleParentExpand = (parentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedParents(prev => {
      const next = new Set(prev);
      if (next.has(parentId)) next.delete(parentId);
      else next.add(parentId);
      return next;
    });
  };

  const handleCategorySelect = (node: CategoryNode, e: React.MouseEvent) => {
    e.stopPropagation();
    const children = CATEGORY_NODES.filter(c => c.parent_id === node.id);
    const idsToToggle = children.length > 0 ? children.map(c => c.id) : [node.id];
      
    const allSelected = idsToToggle.every(id => filters.categoryIds.includes(id));
    
    setFilters(prev => {
      let nextCats = [...prev.categoryIds];
      if (allSelected) {
        nextCats = nextCats.filter(id => !idsToToggle.includes(id));
      } else {
        const toAdd = idsToToggle.filter(id => !nextCats.includes(id));
        nextCats = [...nextCats, ...toAdd];
      }
      return { ...prev, categoryIds: nextCats };
    });
  };

  return (
    <aside className="w-full space-y-8 pr-6 py-2">
      {/* 3.1 Target Filter (Disabled out of standard filter to move to hero, but keep standard filters just in case or remove from here. User asked to put it under search bar, so let's keep it here but we'll also add it to top) */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Users className="h-4 w-4" />
          ターゲット
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {["IVP限定", "VOC限定", "新規受講生", "再受講生"].map(v => (
            <button
              key={v}
              onClick={() => {
                if (v === "新規受講生" || v === "再受講生") toggleAudience(v);
                // Mock logic for IVP/VOC
              }}
              className={cn(
                "px-3 py-2 rounded-xl text-xs font-bold transition-all border text-center",
                filters.audience.includes(v as any)
                  ? "bg-slate-900 text-white border-slate-900 shadow-md translate-y-[1px]"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* 3.2 Category Filter */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Grid3X3 className="h-4 w-4" />
          カテゴリー
        </h3>
        <div className="flex flex-col gap-2 relative">
          {parentCategories.map(parent => {
            const children = CATEGORY_NODES.filter(c => c.parent_id === parent.id);
            const isExpanded = expandedParents.has(parent.id);
            const childrenIds = children.length > 0 ? children.map(c => c.id) : [parent.id];
            const isAllSelected = childrenIds.length > 0 && childrenIds.every(id => filters.categoryIds.includes(id));
            const isIndeterminate = !isAllSelected && childrenIds.some(id => filters.categoryIds.includes(id));

            return (
              <div key={parent.id} className="flex flex-col gap-1">
                <div 
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-xl transition-all cursor-pointer border",
                    isAllSelected 
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-md" 
                      : isIndeterminate
                        ? "bg-indigo-50 text-indigo-700 border-indigo-300"
                        : "bg-white text-slate-600 border-slate-200 hover:border-indigo-300"
                  )}
                  onClick={(e) => handleCategorySelect(parent, e)}
                >
                  <span className="text-xs font-bold">{parent.name}</span>
                  {children.length > 0 && (
                    <button 
                      onClick={(e) => toggleParentExpand(parent.id, e)}
                      className={cn("p-1 rounded-md transition-colors", isAllSelected ? "hover:bg-indigo-500 text-white" : "hover:bg-slate-100 text-slate-400")}
                    >
                      <ChevronRight className={cn("h-4 w-4 transition-transform", isExpanded ? "rotate-90" : "")} />
                    </button>
                  )}
                </div>
                {isExpanded && children.length > 0 && (
                  <div className="flex flex-col gap-1 pl-4 mt-1 border-l-2 border-slate-100 ml-2">
                    {children.map(child => {
                      const isChildSelected = filters.categoryIds.includes(child.id);
                      return (
                        <button
                          key={child.id}
                          onClick={(e) => handleCategorySelect(child, e)}
                          className={cn(
                            "text-left px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                            isChildSelected
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                              : "bg-transparent text-slate-500 border-transparent hover:bg-slate-50"
                          )}
                        >
                          {child.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3.3 Format Filter */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Video className="h-4 w-4" />
          開催形式
        </h3>
        <div className="flex flex-wrap gap-2">
          {["オンライン", "対面", "ハイブリッド"].map((v: any) => (
            <button
              key={v}
              onClick={() => toggleFormat(v)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-bold transition-all border",
                filters.format.includes(v)
                  ? "bg-teal-600 text-white border-teal-600 shadow-md"
                  : "bg-teal-50 text-teal-600 border-teal-100 hover:border-teal-300"
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* 3.4 Price Range Filter */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          ¥ 価格
        </h3>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <div className="flex justify-between text-xs font-bold text-slate-500 mb-4">
            <span>¥0</span>
            <span>¥{filters.priceMax.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100000}
            step={1000}
            value={filters.priceMax}
            onChange={(e) => setFilters(f => ({ ...f, priceMax: Number(e.target.value) }))}
            className="w-full h-1.5 rounded-full appearance-none bg-slate-100 accent-indigo-600 cursor-pointer"
          />
        </div>
      </div>

      {/* 3.5 Instructor Filter */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <User className="h-4 w-4" />
          講師
        </h3>
        <div className="space-y-2">
          {trainers.map(t => (
            <label key={t} className="flex items-center gap-3 cursor-pointer group">
              <div className={cn(
                "w-5 h-5 rounded border flex items-center justify-center transition-all",
                filters.trainer.includes(t)
                  ? "bg-indigo-600 border-indigo-600"
                  : "bg-white border-slate-300 group-hover:border-indigo-400"
              )}>
                {filters.trainer.includes(t) && <span className="text-white text-xs font-bold leading-none">✓</span>}
              </div>
              <input
                type="checkbox"
                className="hidden"
                checked={filters.trainer.includes(t)}
                onChange={() => toggleTrainer(t)}
              />
              <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900">{t}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 3.6 Date Range Filter */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          開催期間
        </h3>
        <div className="space-y-3">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400 uppercase">Start</span>
            <input
              type="date"
              value={filters.dateStart}
              onChange={(e) => setFilters(f => ({ ...f, dateStart: e.target.value }))}
              className="w-full rounded-2xl border border-slate-200 pl-14 pr-4 py-3 text-sm font-medium text-slate-900 bg-white"
            />
          </div>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400 uppercase">End</span>
            <input
              type="date"
              value={filters.dateEnd}
              onChange={(e) => setFilters(f => ({ ...f, dateEnd: e.target.value }))}
              className="w-full rounded-2xl border border-slate-200 pl-14 pr-4 py-3 text-sm font-medium text-slate-900 bg-white"
            />
          </div>
        </div>
      </div>

      <Button
        variant="ghost"
        onClick={() => setFilters(defaultFilters)}
        className="w-full rounded-2xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 font-bold text-sm"
      >
        <RotateCcw className="h-4 w-4 mr-2" />
        フィルターをリセット
      </Button>
    </aside>
  );
}

// ─── Detail drawer (with cart + register, same flow as cart/checkout + register) ───
function DetailDrawer({
  seminar,
  onClose,
  onOpenCart,
}: {
  seminar: DummySeminar | null;
  onClose: () => void;
  onOpenCart: () => void;
}) {
  const router = useRouter();
  if (!seminar) return null;
  const eventId = getEventIdForSeminar(seminar);
  const registerHref = `/mypage/events/${eventId}`;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-white shadow-2xl flex flex-col overflow-hidden rounded-l-2xl">
        <div className="relative h-52 flex-shrink-0">
          <img
            src={seminar.thumbnail}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const fallback = e.currentTarget
                .nextElementSibling as HTMLElement;
              if (fallback) fallback.style.display = "block";
            }}
          />
          <div
            className="absolute inset-0 bg-gradient-to-br from-slate-400 to-slate-600"
            style={{ display: "none" }}
            aria-hidden
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/40 flex items-center justify-center text-white hover:bg-black/60"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="text-xl font-bold text-white leading-tight">
              {seminar.title}
            </h2>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <p className="text-slate-600 text-sm">{seminar.description}</p>
          <div className="grid grid-cols-2 gap-3 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 flex-shrink-0" />
              {seminar.speaker}（{seminar.speakerTitle}）
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 flex-shrink-0" />
              {seminar.date.replace(/-/g, "/")} {seminar.time}
            </div>
            <div className="flex items-center gap-2 col-span-2">
              <Users className="h-4 w-4 flex-shrink-0" />
              残り{seminar.remainingSeats}席 / 定員{seminar.capacity}名
            </div>
          </div>
        </div>
        <div className="flex-shrink-0 border-t border-slate-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            {seminar.discount_percentage &&
              seminar.discount_price &&
              seminar.discount_start_date &&
              seminar.discount_end_date &&
              new Date(seminar.discount_start_date) <= new Date() &&
              new Date(seminar.discount_end_date) >= new Date() ? (
              <div className="flex flex-col">
                <p className="text-sm font-medium text-slate-400 line-through decoration-slate-400">
                  ¥{seminar.price.toLocaleString()}
                </p>
                <p className="text-2xl font-bold text-pink-600 flex items-center gap-1">
                  <Flame className="h-5 w-5 animate-pulse" />¥
                  {seminar.discount_price.toLocaleString()}
                </p>
              </div>
            ) : (
              <p className="text-2xl font-bold text-slate-900">
                {seminar.price === 0
                  ? "無料"
                  : `¥${seminar.price.toLocaleString()}`}
              </p>
            )}
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 h-3 rounded-xl border-slate-200"
              onClick={() => {
                onClose();
                onOpenCart();
              }}
            >
              カートを見る
            </Button>
            <Button
              className="flex-1 h-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold"
              onClick={() => {
                onClose();
                router.push(registerHref + '?source=discovery');
              }}
            >
              詳細を確認
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Lab-styled cart drawer (same flow → /mypage/cart/checkout) ───
function LabCartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { items, removeItem, updateItem } = useEventCart();
  const [currentUser] = useState(mockUsers[0]);

  const cartWithDetails = items.map((item) => {
    const event = mockEvents.find((e) => e.id === item.event_id);
    const priceInfo = event
      ? EventPricingEngine.calculatePrice(currentUser, event)
      : { price: 0 };
    const qty =
      item.participation_type === "グループ" && item.ticket_quantity != null
        ? item.ticket_quantity
        : Math.max(1, item.participants?.length || 1);
    const subtotal = item.subtotal ?? priceInfo.price * qty;
    return { item, event, subtotal };
  });
  const total = cartWithDetails.reduce((sum, x) => sum + x.subtotal, 0);

  if (!open) return null;
  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white/95 backdrop-blur-xl shadow-2xl flex flex-col overflow-hidden rounded-l-2xl border-l border-white/40">
        <div className="flex items-center justify-between p-5 border-b border-slate-200/80">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-slate-700" />
            カート（{items.length}件）
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5 text-slate-600" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <ShoppingCart className="h-12 w-12 text-slate-300 mb-3" />
              <p className="text-slate-600 font-medium">カートは空です</p>
              <p className="text-sm text-slate-500 mt-1">
                セミナーをカートに追加してください
              </p>
            </div>
          ) : (
            cartWithDetails.map(({ item, event, subtotal }) => {
              if (!event) return null;
              return (
                <div
                  key={item.event_id}
                  className="flex gap-3 p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80"
                >
                  <div
                    className="w-16 h-16 rounded-xl flex-shrink-0 overflow-hidden bg-cover bg-center"
                    style={
                      typeof event.thumbnail === "string" &&
                        event.thumbnail.startsWith("http")
                        ? { backgroundImage: `url(${event.thumbnail})` }
                        : {
                          background:
                            "linear-gradient(135deg, #94a3b8 0%, #64748b 100%)",
                        }
                    }
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-slate-900 text-sm line-clamp-2 leading-tight">
                      {event.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {event.startDate}
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-1">
                      ¥{subtotal.toLocaleString()}
                    </p>
                    <div className="mt-2">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">
                        決済区分
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: "now" as const, label: "今すぐ支払う" },
                          { id: "later" as const, label: "後で支払う" },
                          { id: "separate" as const, label: "別々に支払う" },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              updateItem(item.event_id, {
                                payment_timing: opt.id,
                              })
                            }
                            className={cn(
                              "px-2 py-1 rounded-md text-[10px] font-semibold transition-all border",
                              item.payment_timing === opt.id
                                ? "bg-slate-900 text-white border-slate-900"
                                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.event_id)}
                    className="flex-shrink-0 p-2 rounded-full hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                    aria-label="削除"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
        {items.length > 0 && (
          <div className="flex-shrink-0 border-t border-slate-200/80 p-5 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-600">
                合計（税込）
              </span>
              <span className="text-xl font-bold text-slate-900">
                ¥{total.toLocaleString()}
              </span>
            </div>
            <Button
              className="w-full rounded-full font-semibold h-12 bg-slate-900 hover:bg-slate-800 text-white gap-2"
              onClick={() => {
                onClose();
                router.push("/mypage/cart/checkout");
              }}
            >
              <CreditCard className="h-5 w-5" />
              レジに進む
            </Button>
            <p className="text-xs text-slate-500 text-center">
              お支払い・申込は次の画面で完了します
            </p>
          </div>
        )}
      </div>
    </>
  );
}

// ─── Apply filters to seminars ──────────────────────────────────
function applyFilters(
  seminars: DummySeminar[],
  filters: FilterState,
  activeTags: Set<TagValue>,
): DummySeminar[] {
  return seminars.filter((s) => {
    if (filters.format.length) {
      const formatMatch =
        (filters.format.includes("オンライン") && s.format === "オンライン") ||
        (filters.format.includes("対面") && s.format === "対面") ||
        (filters.format.includes("ハイブリッド") &&
          (s.format === "オンライン" || s.format === "対面")); // mock: hybrid = either
      if (!formatMatch) return false;
    }
    if (filters.categoryIds.length) {
      if (!filters.categoryIds.includes(s.categoryId)) return false;
    }
    if (filters.priceMax < 100000 && s.price > filters.priceMax) return false;
    if (filters.priceMin > 0 && s.price < filters.priceMin) return false;
    if (filters.trainer.length && !filters.trainer.includes(s.speaker)) return false;
    if (filters.dateStart && s.date < filters.dateStart) return false;
    if (filters.dateEnd && s.date > filters.dateEnd) return false;
    if (filters.courseType.length) {
      if (filters.courseType.includes("無料講座") && s.price !== 0)
        return false;
      if (filters.courseType.includes("有料講座") && s.price === 0)
        return false;
    }
    if (filters.audience.length) {
      const audienceMatch =
        (filters.audience.includes("新規受講生") && s.target === "新規向け") ||
        (filters.audience.includes("再受講生") && s.target === "既存向け");
      if (!audienceMatch) return false;
    }
    // Tag-based (from chip selection)
    if (activeTags.has("オンライン") && s.format !== "オンライン") return false;
    if (activeTags.has("対面") && s.format !== "対面") return false;
    if (activeTags.has("ベーシック") && s.category !== "ベーシック")
      return false;
    if (activeTags.has("シニア") && CATEGORY_TO_LEVEL[s.category] !== "シニア")
      return false;
    if (activeTags.has("VOC生") && CATEGORY_TO_LEVEL[s.category] !== "VOC生")
      return false;
    if (activeTags.has("有料講座") && s.price === 0) return false;
    return true;
  });
}

// ─── Calendar View Component ──────────────────────────────────
function CalendarView({
  events,
  currentMonth,
  setCurrentMonth,
  onOpenMore,
  onEventClick,
}: {
  events: DummySeminar[];
  currentMonth: Date;
  setCurrentMonth: (date: Date) => void;
  onOpenMore: (date: Date, events: DummySeminar[]) => void;
  onEventClick: (event: DummySeminar) => void;
}) {
  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
  
  const handlePrevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const handleToday = () => setCurrentMonth(new Date());

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  return (
    <div className="bg-white rounded-[32px] shadow-sm border border-slate-200 overflow-hidden">
      {/* Calendar Header */}
      <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100 bg-slate-50/50">
        <h3 className="text-2xl font-black text-slate-800 tracking-tight">
          {currentMonth.getFullYear()}年 {currentMonth.getMonth() + 1}月
        </h3>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleToday} className="mr-2 text-slate-600 font-bold rounded-full">
            今日
          </Button>
          <Button variant="outline" size="icon" onClick={handlePrevMonth} className="h-10 w-10 text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button variant="outline" size="icon" onClick={handleNextMonth} className="h-10 w-10 text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
      
      {/* Calendar Grid */}
      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/80">
        {['日', '月', '火', '水', '木', '金', '土'].map((day, i) => (
          <div key={day} className={cn("py-4 text-center text-sm font-black", i === 0 ? "text-red-500" : i === 6 ? "text-blue-500" : "text-slate-600")}>
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 auto-rows-[minmax(140px,auto)] bg-slate-100 gap-[1px] p-[1px]">
        {blanks.map((blank) => (
          <div key={`blank-${blank}`} className="bg-white min-h-[140px] p-2" />
        ))}
        {days.map((day) => {
          const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const dayEvents = events.filter(e => e.date === dateStr);
          const isToday = new Date().toISOString().split('T')[0] === dateStr;
          
          return (
            <div key={day} className="bg-white min-h-[140px] p-2 flex flex-col group/day relative hover:bg-slate-50 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <span className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-full text-sm font-black transition-colors",
                  isToday ? "bg-indigo-600 text-white shadow-md shadow-indigo-200" : "text-slate-700 group-hover/day:text-slate-900"
                )}>
                  {day}
                </span>
                {dayEvents.length > 0 && (
                  <span className="text-[10px] font-bold text-slate-400 mt-1 mr-1 px-2 py-0.5 bg-slate-100 rounded-full">
                    {dayEvents.length}件
                  </span>
                )}
              </div>
              
              <div className="flex flex-col gap-1.5 flex-1">
                {dayEvents.slice(0, 3).map(event => (
                  <button
                    key={event.id}
                    onClick={() => onEventClick(event)}
                    className="text-left group relative w-full overflow-hidden rounded-lg bg-slate-50 border border-slate-100 hover:border-slate-300 hover:shadow-sm px-2 py-1.5 transition-all"
                  >
                    <div className="flex items-center gap-2 max-w-full">
                      <span className={cn("flex-shrink-0 block w-2 h-2 rounded-full", event.format === "オンライン" ? "bg-teal-500" : "bg-slate-600")} />
                      <span className="text-[11px] text-slate-700 font-bold truncate group-hover:text-indigo-600 transition-colors">
                        {event.title}
                      </span>
                    </div>
                  </button>
                ))}
                {dayEvents.length > 3 && (
                  <button
                    onClick={() => onOpenMore(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day), dayEvents)}
                    className="text-xs font-bold text-slate-500 hover:text-indigo-600 text-left px-1.5 py-1 mt-auto mx-auto rounded-full hover:bg-indigo-50 transition-colors"
                  >
                    +他 {dayEvents.length - 3}件
                  </button>
                )}
                {dayEvents.length === 0 && (
                  <div className="flex-1 flex items-center justify-center">
                    <span className="text-xs font-bold text-slate-300 opacity-0 group-hover/day:opacity-100 transition-opacity">
                      予定なし
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SeminarDiscoveryLabPage() {
  const router = useRouter();
  const { addItem, isInCart: isEventInCart, count: cartCount } = useEventCart();
  const [currentUser] = useState(mockUsers[0]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [filterOpen, setFilterOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [activeTags, setActiveTags] = useState<Set<TagValue>>(new Set());
  const [selectedSeminar, setSelectedSeminar] = useState<DummySeminar | null>(
    null,
  );
  // Calendar states
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDayEvents, setSelectedDayEvents] = useState<{
    date: Date;
    events: DummySeminar[];
  } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const mainResultsRef = useRef<HTMLDivElement>(null);

  const trainers = Array.from(new Set(DUMMY_SEMINARS.map((s) => s.speaker)));

  const handleNavigateToDetail = (seminar: DummySeminar) => {
    router.push(`/mypage/events/${getEventIdForSeminar(seminar)}`);
  };

  const handleViewModeChange = (mode: "list" | "calendar") => {
    setViewMode(mode);
    requestAnimationFrame(() => {
      mainResultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const fn = () => setIsMobile(mq.matches);
    fn();
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);

  const toggleTag = (tag: TagValue) => {
    setActiveTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  const clearAllFilters = () => {
    setFilters(defaultFilters);
    setActiveTags(new Set());
  };

  const removeTag = (tag: TagValue) => {
    setActiveTags((prev) => {
      const next = new Set(prev);
      next.delete(tag);
      return next;
    });
  };

  const filtered = applyFilters(DUMMY_SEMINARS, filters, activeTags);
  const searchFiltered = searchQuery.trim()
    ? filtered.filter(
      (s) =>
        s.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        s.speaker.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        s.description
          .toLowerCase()
          .includes(searchQuery.trim().toLowerCase()),
    )
    : filtered;

  const hasActiveFilters =
    activeTags.size > 0 ||
    filters.format.length > 0 ||
    filters.categoryIds.length > 0 ||
    filters.courseType.length > 0 ||
    filters.audience.length > 0 ||
    filters.priceMax < 100000 ||
    filters.trainer.length > 0 ||
    filters.dateStart !== "" ||
    filters.dateEnd !== "";

  const aiBadgeIndices = new Set([0, 2, 4]); // mock: first, third, fifth in AI section

  return (
    <div className="min-h-screen relative font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Dynamic Animated Gradient Background */}
      <div
        className="fixed inset-0 -z-10 h-screen"
        style={{
          background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 30%, #312e81 100%)",
        }}
      />

      {/* Decorative Blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/30 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 px-4 md:px-6 overflow-hidden">
        <div className="max-w-[1440px] mx-auto relative z-10 space-y-12">
          {/* Main Campaign Slider (Moved Up) */}
          {!searchQuery.trim() && (
            <div className="mb-12">
              <CampaignSlider
                seminars={CAMPAIGN_SEMINARS}
                onDetail={handleNavigateToDetail}
              />
            </div>
          )}

          {/* New Premium Search Bar */}
          <div className="max-w-4xl mx-auto relative mb-12">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[34px] blur opacity-30 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative rounded-[32px] bg-slate-900/80 backdrop-blur-3xl shadow-2xl border border-white/10 p-2 flex items-center gap-4">
              <div className="flex-1 flex items-center gap-4 px-6 h-16">
                <Search className="h-6 w-6 text-indigo-400 flex-shrink-0" />
                <input
                  type="search"
                  placeholder="セミナータイトル、講師名、キーワードで探す..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none text-white placeholder:text-slate-500 text-lg font-medium"
                />
              </div>
              <Button className="rounded-full px-10 h-14 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg shadow-[0_0_20px_rgba(79,70,229,0.4)] transition-all hover:scale-[1.02]">
                検索する
              </Button>
            </div>

            {/* Target Labels Horizontal Row */}
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              {["IVP限定", "VOC限定", "新規受講生", "再受講生"].map((targetLabel) => (
                <button
                  key={targetLabel}
                  onClick={() => {
                    setFilters(prev => {
                      const audience = [...prev.audience];
                      if (targetLabel === "新規受講生" || targetLabel === "再受講生") {
                        if (audience.includes(targetLabel)) {
                          return { ...prev, audience: audience.filter(a => a !== targetLabel) };
                        } else {
                          return { ...prev, audience: [...audience, targetLabel] };
                        }
                      }
                      return prev;
                    });
                  }}
                  className={cn(
                    "px-6 py-2.5 rounded-full text-sm font-bold backdrop-blur-md transition-all border",
                    filters.audience.includes(targetLabel as any)
                      ? "bg-indigo-500 text-white border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.5)] scale-105"
                      : "bg-white/10 text-indigo-100 border-white/20 hover:bg-white/20 hover:text-white"
                  )}
                >
                  {targetLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Discovery Area: 2-Column Discovery Experience */}
      <div className="bg-slate-50 rounded-t-[64px] shadow-[-20px_0_60px_rgba(0,0,0,0.1)] relative z-20 mt-[-32px]">
        <main className="max-w-[1440px] mx-auto px-4 md:px-12 py-20 min-h-screen">
          <div className="flex flex-col lg:flex-row gap-16">

            {/* Left Column: Persistent Filter Sidebar */}
            {!isMobile && (
              <div className="w-full lg:w-80 flex-shrink-0">
                <div className="sticky top-12">
                  <div className="flex items-center gap-3 mb-8">
                    <SlidersHorizontal className="h-5 w-5 text-indigo-600" />
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">絞り込み</h2>
                  </div>
                  <FilterSidebar
                    filters={filters}
                    setFilters={setFilters}
                    trainers={trainers}
                  />
                </div>
              </div>
            )}

            {/* Right Column: Seminar Discovery Stream (Netflix Style Cards) */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-12">
                <div className="space-y-1">
                  <h2 className="text-3xl font-black text-slate-900 tracking-tighter">
                    {searchQuery.trim() ? "検索結果" : "すべてのセミナー"}
                  </h2>
                  <p className="text-slate-500 font-bold text-sm">
                    {searchFiltered.length} 件のコースが見つかりました
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {/* View Mode Switcher */}
                  <div className="hidden sm:flex items-center bg-white rounded-2xl shadow-sm border border-slate-200 p-1.5">
                    <button
                      onClick={() => handleViewModeChange("list")}
                      className={cn(
                        "p-2 rounded-xl transition-all duration-300",
                        viewMode === "list" ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                      )}
                      aria-label="リスト"
                    >
                      <List className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleViewModeChange("calendar")}
                      className={cn(
                        "p-2 rounded-xl transition-all duration-300",
                        viewMode === "calendar" ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                      )}
                      aria-label="カレンダー"
                    >
                      <Calendar className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Sort Dropdown (Mock) */}
                  <div className="bg-white px-4 py-2.5 rounded-2xl shadow-sm border border-slate-200 text-sm font-bold text-slate-700 flex items-center gap-2 cursor-pointer hover:border-slate-300 transition-colors">
                    <Clock className="h-4 w-4 text-indigo-500" />
                    <span>開催日順</span>
                  </div>

                  {isMobile && (
                    <Button onClick={() => setFilterOpen(true)} className="rounded-2xl gap-2 font-black shadow-lg">
                      <SlidersHorizontal className="h-5 w-5" />
                      フィルタ
                    </Button>
                  )}
                </div>
              </div>

              {loading ? (
                <div className={cn(
                  "grid gap-10",
                  viewMode === "list" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
                )}>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <CardSkeleton key={i} list={viewMode === "list"} />
                  ))}
                </div>
              ) : searchFiltered.length === 0 ? (
                <div className="bg-white rounded-[40px] p-24 text-center border-2 border-dashed border-slate-200 shadow-sm">
                  <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-8 text-indigo-300">
                    <Search className="h-12 w-12" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">該当するセミナーがありません</h3>
                  <p className="text-slate-500 font-medium mb-10 max-w-sm mx-auto">検索キーワードかフィルター条件を変更して、再試行してください。</p>
                  <Button
                    variant="outline"
                    onClick={clearAllFilters}
                    className="rounded-full font-black px-12 h-14 border-2 hover:bg-indigo-50 transition-colors"
                  >
                    条件を全リセット
                  </Button>
                </div>
              ) : viewMode === "calendar" ? (
                <CalendarView
                  events={searchFiltered}
                  currentMonth={currentMonth}
                  setCurrentMonth={setCurrentMonth}
                  onOpenMore={(date, events) => setSelectedDayEvents({ date, events })}
                  onEventClick={handleNavigateToDetail}
                />
              ) : (
                <div className={cn(
                  "grid gap-10 transition-[grid-template-columns] duration-300",
                  viewMode === "list" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
                )}>
                  {searchFiltered.map(s => (
                    <SeminarCard
                      key={s.id}
                      seminar={s}
                      viewMode="grid"
                      onDetail={handleNavigateToDetail}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Selected Day Events Modal (Calendar View) */}
      {selectedDayEvents && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedDayEvents(null)}
          />
          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur z-10">
              <h3 className="text-xl font-black text-slate-900">
                {selectedDayEvents.date.getFullYear()}年
                {selectedDayEvents.date.getMonth() + 1}月
                {selectedDayEvents.date.getDate()}日のセミナー
              </h3>
              <button
                type="button"
                onClick={() => setSelectedDayEvents(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3 bg-slate-50/50">
              {selectedDayEvents.events.map((event) => (
                <div
                  key={event.id}
                  onClick={() => {
                    setSelectedDayEvents(null);
                    handleNavigateToDetail(event);
                  }}
                  className="flex gap-4 p-4 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md cursor-pointer transition-all items-center group/item"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-[10px] font-black text-white",
                          event.format === "オンライン" ? "bg-teal-500" : "bg-slate-600"
                        )}
                      >
                        {event.format}
                      </span>
                      <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {event.time}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 line-clamp-2 group-hover/item:text-indigo-600 transition-colors">
                      {event.title}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300 group-hover/item:text-indigo-500 transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <DetailDrawer
        seminar={selectedSeminar}
        onClose={() => setSelectedSeminar(null)}
        onOpenCart={() => setCartDrawerOpen(true)}
      />

      <LabCartDrawer
        open={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
      />

      {/* Premium Floating Cart Button */}
      <button
        type="button"
        onClick={() => setCartDrawerOpen(true)}
        className="fixed bottom-8 right-8 z-40 flex items-center gap-3 h-16 px-6 rounded-full font-black text-white shadow-[0_20px_50px_rgba(0,0,0,0.3)] bg-slate-900 hover:bg-indigo-600 hover:scale-[1.05] hover:shadow-[0_25px_60px_rgba(79,70,229,0.4)] transition-all duration-300 border border-white/10 group"
      >
        <div className="relative">
          <ShoppingCart className="h-7 w-7 transition-transform group-hover:rotate-[-10deg]" />
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-white text-[10px] font-black border-2 border-slate-900 shadow-xl">
              {cartCount}
            </span>
          )}
        </div>
        <span className="text-lg">CART</span>
      </button>
    </div>
  );
}
