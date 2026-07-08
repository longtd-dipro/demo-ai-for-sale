"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ExternalLink, 
  Database, 
  Link as LinkIcon, 
  ChevronRight,
  ChevronLeft,
  Home,
  Plus,
  ArrowRight,
  FileText,
  Copy,
  LayoutList,
  Eye,
  MoreVertical
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UrlImportModal } from "@/components/property/url-import-modal";
import { PropertyPreviewModal } from "@/components/property/property-preview-modal";
import { PropertyDetailModal } from "@/components/property/property-detail-modal";
import { TranscriptionDrawer } from "@/components/property/transcription-drawer";
import { ConfirmModal } from "@/components/property/confirm-modal";
import { toast } from "sonner";

const PER_PAGE = 10;

const DUMMY_PROPERTIES: any[] = Array.from({ length: 15 }, (_, i) => {
  const titles = [
    "【高利回り】東京都新宿区一棟アパート",
    "中古マンション 新築未入居 横浜市",
    "収益用戸建 大阪市北区",
    "ワンルーム投資 名古屋市中区",
    "アパート経営 福岡市博多区",
    "築浅マンション 神戸市中央区",
    "一棟貸し さいたま市大宮区",
    "区分マンション 札幌市中央区",
    "店舗付き住宅 広島市中区",
    "中古アパート 仙台市青葉区",
    "新築一棟 千葉市中央区",
    "リノベーション戸建 川崎市川崎区",
    "収益マンション 京都市下京区",
    "アパート1棟 神奈川県藤沢市",
    "投資用マンション 埼玉県川口市",
  ];
  const addresses = [
    "東京都新宿区西新宿",
    "神奈川県横浜市中区",
    "大阪府大阪市北区",
    "愛知県名古屋市中区",
    "福岡県福岡市博多区",
    "兵庫県神戸市中央区",
    "埼玉県さいたま市大宮区",
    "北海道札幌市中央区",
    "広島県広島市中区",
    "宮城県仙台市青葉区",
    "千葉県千葉市中央区",
    "神奈川県川崎市川崎区",
    "京都府京都市下京区",
    "神奈川県藤沢市",
    "埼玉県川口市",
  ];
  const platforms = ["RAKUMACHI", "SUUMO", "HOMES"] as const;
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() - (14 - i));
  return {
    id: `dummy-${i + 1}`,
    property_code: `P-${String(i + 1).padStart(4, "0")}`,
    title: titles[i],
    price: 35000000 + i * 5000000,
    yield: 4.2 + i * 0.2,
    address: addresses[i],
    station: `${["新宿", "横浜", "梅田", "栄", "博多", "三宮", "大宮", "札幌", "広島", "仙台", "千葉", "川崎", "京都", "藤沢", "川口"][i]}駅 徒歩${(i % 10) + 1}分`,
    nearest_station: `${["新宿", "横浜", "梅田", "栄", "博多", "三宮", "大宮", "札幌", "広島", "仙台", "千葉", "川崎", "京都", "藤沢", "川口"][i]}駅 徒歩${(i % 10) + 1}分`,
    building_age: (i % 20) + 1,
    floor_area: 50 + i * 8.5,
    source_platform: platforms[i % 3],
    source_url: null,
    created_at: baseDate.toISOString(),
  };
});

const SOURCES = [
  {
    id: "rakumachi",
    name: "楽待",
    desc: "収益物件専門サイト",
    url: "https://www.rakumachi.jp/",
    color: "bg-red-50 text-red-600 border-red-100",
    icon: <Home className="w-6 h-6" />,
    type: "external"
  },
  {
    id: "suumo",
    name: "SUUMO",
    desc: "日本最大級の不動産サイト",
    url: "https://suumo.jp/",
    color: "bg-emerald-50 text-emerald-600 border-emerald-100",
    icon: <Home className="w-6 h-6" />,
    type: "external"
  },
  {
    id: "homes",
    name: "LIFULL HOME'S",
    desc: "充実した物件情報の不動産サイト",
    url: "https://www.homes.co.jp/",
    color: "bg-orange-50 text-orange-600 border-orange-100",
    icon: <Home className="w-6 h-6" />,
    type: "external"
  }
];

export default function PropertySearchPage() {
  const router = useRouter();
  
  // States for Modals/Drawers
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isTranscribeDrawerOpen, setIsTranscribeDrawerOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  
  // Data States
  const [scrapedProperty, setScrapedProperty] = useState<any>(null);
  const [selectedProperty, setSelectedProperty] = useState<any>(null);
  const [transcribeType, setTranscribeType] = useState<"FAST" | "FLOW" | null>(null);
  const [registeredProperties, setRegisteredProperties] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const allProperties = registeredProperties.length > 0 ? registeredProperties : DUMMY_PROPERTIES;
  const totalPages = Math.max(1, Math.ceil(allProperties.length / PER_PAGE));
  const paginatedProperties = allProperties.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE
  );

  useEffect(() => {
    fetchRegisteredProperties();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [registeredProperties.length]);

  const fetchRegisteredProperties = async () => {
    try {
      const response = await fetch("/api/properties");
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setRegisteredProperties(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch properties error:", error);
      setRegisteredProperties([]);
    }
  };

  const handleParseUrl = async (url: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/property/parse-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url })
      });

      if (!response.ok) throw new Error("解析に失敗しました");

      const data = await response.json();
      setScrapedProperty(data);
      setIsUrlModalOpen(false);
      setIsPreviewModalOpen(true);
    } catch (error) {
      toast.error("物件情報を取得できませんでした。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddProperty = async () => {
    if (!scrapedProperty) return;
    setIsSaving(true);
    try {
      const response = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scrapedProperty),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || "保存に失敗しました");
      }

      setIsPreviewModalOpen(false);
      setScrapedProperty(null);
      await fetchRegisteredProperties();
      toast.success("物件を追加しました");
    } catch (error) {
      toast.error("物件を保存できませんでした。");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTranscribeClick = (property: any) => {
    setSelectedProperty(property);
    setIsTranscribeDrawerOpen(true);
  };

  const handleTranscribeSelect = (type: "FAST" | "FLOW") => {
    setTranscribeType(type);
    setIsTranscribeDrawerOpen(false);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmTranscribe = async () => {
    if (!selectedProperty || !transcribeType) return;
    
    setIsLoading(true);
    try {
      const response = await fetch("/api/simulations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          property_id: selectedProperty.id,
          simulation_type: transcribeType
        })
      });

      if (!response.ok) throw new Error("転記に失敗しました");

      toast.success("シミュレーションを作成しました");
      router.push("/mypage/vas-simulations");
    } catch (error) {
      toast.error("転記できませんでした。");
    } finally {
      setIsLoading(false);
      setIsConfirmModalOpen(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-500 pb-20">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <Badge className="bg-indigo-50 text-indigo-600 hover:bg-indigo-50 border-none px-3 py-1 font-bold">
            Property Hub
          </Badge>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">物件検索</h1>
          <p className="text-slate-500 font-medium">外部サイトから物件を検索・管理して、投資分析に活用します</p>
        </div>
        
        <div className="flex items-center gap-3">
           <Button 
            variant="outline" 
            className="rounded-2xl border-slate-200 h-12 px-6 font-bold text-slate-700 bg-white hover:bg-slate-50"
            onClick={() => toast.info("自社DB検索は準備中です")}
          >
            <Database className="w-4 h-4 mr-2 text-indigo-500" />
            自社DB検索
          </Button>
          <Button 
            className="rounded-2xl bg-slate-900 hover:bg-slate-800 text-white h-12 px-8 font-bold gap-2 shadow-lg shadow-slate-200"
            onClick={() => setIsUrlModalOpen(true)}
          >
            <Plus className="w-5 h-5" />
            URLインポート
          </Button>
        </div>
      </div>

      {/* Section 1: Import Property Sources */}
      <section className="space-y-6">
        <div className="flex items-center gap-3">
           <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
           <h2 className="text-xl font-bold text-slate-900">Import Property</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SOURCES.map((source) => (
            <Card key={source.id} className="group overflow-hidden border-slate-200/60 hover:shadow-2xl hover:border-indigo-200 transition-all duration-500 rounded-[32px] bg-white">
              <CardContent className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div className={`w-14 h-14 rounded-2xl ${source.color} border flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-sm`}>
                    {source.icon}
                  </div>
                  <ExternalLink className="w-5 h-5 text-slate-200 group-hover:text-indigo-400 transition-colors" />
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">{source.name}</h3>
                  <p className="text-slate-500 text-sm font-medium leading-relaxed">{source.desc}</p>
                </div>

                <Button 
                  variant="outline" 
                  className="w-full rounded-2xl border-slate-100 bg-slate-50/50 hover:bg-slate-900 hover:text-white transition-all duration-300 h-12 font-bold group-hover:border-transparent"
                  onClick={() => window.open(source.url, "_blank")}
                >
                  サイトへ移動
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Section 2: Registered Property List */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
             <h2 className="text-xl font-bold text-slate-900">登録済み物件一覧</h2>
          </div>
          <span className="text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
            全 {allProperties.length} 件
            {allProperties.length > 0 && (
              <span className="text-slate-300 ml-1">
                （{((currentPage - 1) * PER_PAGE) + 1}–{Math.min(currentPage * PER_PAGE, allProperties.length)} 件目）
              </span>
            )}
          </span>
        </div>

        <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-xl shadow-slate-200/40 overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="hover:bg-transparent border-slate-100">
                <TableHead className="w-[100px] h-14 text-slate-500 font-bold px-6">管理番号</TableHead>
                <TableHead className="min-w-[240px] h-14 text-slate-500 font-bold">物件名</TableHead>
                <TableHead className="h-14 text-slate-500 font-bold text-right">価格</TableHead>
                <TableHead className="h-14 text-slate-500 font-bold text-center">表面利回り</TableHead>
                <TableHead className="h-14 text-slate-500 font-bold">所在地</TableHead>
                <TableHead className="h-14 text-slate-500 font-bold">作成日</TableHead>
                <TableHead className="w-[120px] h-14 text-slate-500 font-bold text-right px-6">アクション</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedProperties.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-40 text-center text-slate-400 font-medium">
                    物件が登録されていません
                  </TableCell>
                </TableRow>
              ) : (
                paginatedProperties.map((prop) => (
                  <TableRow key={prop.id} className="group hover:bg-slate-50/80 border-slate-50 transition-colors">
                    <TableCell className="px-6 font-mono text-xs font-bold text-slate-600">
                      {prop.property_code ?? `#${prop.id.slice(0, 8).toUpperCase()}`}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 truncate max-w-[200px]">{prop.title}</span>
                        <div className="flex items-center gap-2 mt-1">
                           <Badge variant="outline" className="text-[10px] h-4 px-1.5 font-bold border-slate-200 text-slate-500">
                            {prop.source_platform}
                           </Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-black text-slate-900">
                      {prop.price != null ? prop.price.toLocaleString() : "—"}
                      <span className="text-[10px] ml-0.5 text-slate-400">円</span>
                    </TableCell>
                    <TableCell className="text-center font-bold text-indigo-600">
                      {prop.yield != null ? `${prop.yield}%` : "—"}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-slate-600">
                      {prop.address}
                    </TableCell>
                    <TableCell className="text-xs text-slate-400 font-medium">
                      {prop.created_at ? new Date(prop.created_at).toLocaleDateString("ja-JP") : "—"}
                    </TableCell>
                    <TableCell className="px-6 text-right">
                       <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 px-2 rounded-lg hover:bg-white hover:shadow-sm text-slate-400 hover:text-indigo-600 text-xs font-bold"
                            onClick={() => {
                              setSelectedProperty(prop);
                              setIsDetailModalOpen(true);
                            }}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            詳細
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 px-2 rounded-lg hover:bg-white hover:shadow-sm text-slate-400 hover:text-orange-600 text-xs font-bold"
                            onClick={() => handleTranscribeClick(prop)}
                          >
                            <Copy className="w-4 h-4 mr-1" />
                            転記
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 px-2 rounded-lg hover:bg-slate-900 hover:text-white shadow-sm text-xs font-bold"
                            onClick={() => router.push(`/mypage/purchase-application/new?property_id=${prop.id}`)}
                          >
                            <FileText className="w-4 h-4 mr-1" />
                            買付申込
                          </Button>
                       </div>
                       <Button variant="ghost" size="sm" className="h-8 w-8 p-0 group-hover:hidden transition-all">
                          <MoreVertical className="w-4 h-4 text-slate-300" />
                       </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {allProperties.length > PER_PAGE && (
          <div className="flex items-center justify-between px-2 py-4">
            <p className="text-sm text-slate-500 font-medium">
              {((currentPage - 1) * PER_PAGE) + 1}–{Math.min(currentPage * PER_PAGE, allProperties.length)} / {allProperties.length} 件
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3 rounded-xl border-slate-200"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                前へ
              </Button>
              <span className="text-sm font-bold text-slate-600 px-3">
                {currentPage} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3 rounded-xl border-slate-200"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
              >
                次へ
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Modals & Overlays */}
      <UrlImportModal 
        isOpen={isUrlModalOpen} 
        onClose={() => setIsUrlModalOpen(false)} 
        onParse={handleParseUrl}
        isLoading={isLoading}
      />

      <PropertyPreviewModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        onConfirm={handleAddProperty}
        property={scrapedProperty}
        isLoading={isSaving}
      />

      <PropertyDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        property={selectedProperty}
      />

      <TranscriptionDrawer 
        isOpen={isTranscribeDrawerOpen}
        onClose={() => setIsTranscribeDrawerOpen(false)}
        onTranscribe={handleTranscribeSelect}
        property={selectedProperty}
      />

      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmTranscribe}
        title="転記確認"
        description={`この物件をVAS（${transcribeType}）に転記しますか？`}
        confirmText="転記する"
        isLoading={isLoading}
      />
    </div>
  );
}
