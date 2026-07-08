"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { 
  Building2, 
  MapPin, 
  Train, 
  Calendar, 
  Maximize2, 
  Percent, 
  JapaneseYen,
  ArrowLeft,
  Calculator,
  ShoppingCart,
  Map as MapIcon,
  Share2,
  Heart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function PropertyDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [property, setProperty] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await fetch(`/api/properties`);
        const data = await response.json();
        const found = data.find((p: any) => p.id === id);
        if (found) {
          setProperty(found);
        } else {
          // Mock data if not found in DB (for demo)
          setProperty({
            id,
            title: "東京都新宿区一棟アパート (Sample)",
            price: 85000000,
            address: "東京都新宿区西新宿",
            nearest_station: "西新宿駅 徒歩5分",
            building_age: 15,
            floor_area: 156.4,
            yield: 7.2,
            source_platform: "RAKUMACHI",
            latitude: 35.6895,
            longitude: 139.6917
          });
        }
      } catch (error) {
        toast.error("物件情報の取得に失敗しました");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (isLoading) return <div className="flex items-center justify-center min-h-[400px]">読み込み中...</div>;
  if (!property) return <div>物件が見つかりませんでした</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.back()} className="gap-2 text-slate-600">
          <ArrowLeft className="w-4 h-4" />
          戻る
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" className="rounded-full">
            <Heart className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="icon" className="rounded-full">
            <Share2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Title & Badge */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100 border-none px-3 py-1">
                {property.source_platform}
              </Badge>
              <span className="text-sm text-slate-400 font-medium">追加日: {new Date(property.created_at || Date.now()).toLocaleDateString()}</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              {property.title}
            </h1>
          </div>

          {/* Photo Gallery (Mock) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="aspect-[16/10] bg-slate-100 rounded-[24px] overflow-hidden border border-slate-200 shadow-sm relative group">
              <img 
                src="https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&q=80&w=800" 
                alt="Property" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="grid grid-rows-2 gap-4">
               <div className="aspect-[16/10] bg-slate-100 rounded-[24px] overflow-hidden border border-slate-200">
                 <img src="https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover" />
               </div>
               <div className="aspect-[16/10] bg-slate-100 rounded-[24px] overflow-hidden border border-slate-200">
                 <img src="https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover" />
               </div>
            </div>
          </div>

          {/* Detailed Info Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y border-slate-100">
             <div className="space-y-1">
               <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">価格</p>
               <p className="text-2xl font-black text-slate-900 leading-none">
                 {property.price?.toLocaleString()}<span className="text-sm ml-1">円</span>
               </p>
             </div>
             <div className="space-y-1">
               <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">利回り</p>
               <p className="text-2xl font-black text-indigo-600 leading-none">
                 {property.yield}<span className="text-sm ml-1">%</span>
               </p>
             </div>
             <div className="space-y-1">
               <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">築年数</p>
               <p className="text-2xl font-black text-slate-900 leading-none">
                 築{property.building_age}<span className="text-sm ml-1">年</span>
               </p>
             </div>
             <div className="space-y-1">
               <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">面積</p>
               <p className="text-2xl font-black text-slate-900 leading-none">
                 {property.floor_area}<span className="text-sm ml-1">㎡</span>
               </p>
             </div>
          </div>

          {/* Map Integration Section */}
          <div className="space-y-4">
             <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
               <MapIcon className="w-5 h-5 text-indigo-500" />
               所在地・周辺環境
             </h2>
             <div className="aspect-video bg-slate-50 rounded-[32px] border border-slate-200 overflow-hidden relative shadow-inner">
               {/* Embed Google Maps or Placeholder */}
               <iframe 
                width="100%" 
                height="100%" 
                frameBorder="0" 
                style={{ border: 0 }}
                src={`https://www.google.com/maps/embed/v1/place?key=MOCK_KEY&q=${encodeURIComponent(property.address)}`}
                allowFullScreen
                className="grayscale-[20%] contrast-[1.1]"
              ></iframe>
              <div className="absolute inset-x-0 bottom-0 p-6 pointer-events-none">
                <div className="bg-white/90 backdrop-blur-sm p-4 rounded-2xl shadow-lg border border-white/20 inline-flex flex-col gap-1 pointer-events-auto">
                   <p className="text-sm font-bold text-slate-900">{property.address}</p>
                   <p className="text-xs text-slate-500 flex items-center gap-1">
                     <Train className="w-3 h-3" /> {property.nearest_station}
                   </p>
                </div>
              </div>
             </div>
          </div>
        </div>

        {/* Sidebar Actions */}
        <div className="space-y-6">
          <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-sm sticky top-24 space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-bold text-slate-500">販売価格</p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-slate-900 tracking-tight">{property.price?.toLocaleString()}</span>
                <span className="text-lg font-bold text-slate-700">円</span>
              </div>
            </div>

            <div className="space-y-3">
              <Button className="w-full h-14 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-lg gap-3 shadow-lg shadow-indigo-200 transition-all hover:-translate-y-1">
                <Calculator className="w-5 h-5" />
                ローンシミュレーション
              </Button>
              <Button variant="outline" className="w-full h-14 rounded-2xl border-slate-200 hover:bg-slate-50 font-bold text-lg gap-3 text-slate-900">
                <ShoppingCart className="w-5 h-5 text-indigo-500" />
                購入フロー開始
              </Button>
            </div>

            <div className="pt-6 border-t border-slate-100">
               <div className="flex items-center gap-4 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100/50">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                    <Building2 className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-bold text-indigo-600">専属アドバイザー</p>
                    <p className="text-sm font-bold text-slate-900 underline cursor-pointer">この物件を相談する</p>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
