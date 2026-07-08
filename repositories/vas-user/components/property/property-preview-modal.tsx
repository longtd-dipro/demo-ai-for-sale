"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Building2, MapPin, Train, Calendar, Maximize2, Percent, JapaneseYen, Loader2 } from "lucide-react";

interface PropertyPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  property: any;
  isLoading: boolean;
}

export function PropertyPreviewModal({ isOpen, onClose, onConfirm, property, isLoading }: PropertyPreviewModalProps) {
  if (!property) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>物件情報確認</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 pt-4">
          {/* Photos */}
          <div className="grid grid-cols-2 gap-2">
            {property.image_urls?.slice(0, 2).map((url: string, i: number) => (
              <img 
                key={i} 
                src={url} 
                alt={`Property ${i + 1}`} 
                className="w-full h-48 object-cover rounded-lg border border-slate-200"
              />
            ))}
          </div>

          {/* Details */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-indigo-500" />
              {property.title}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <JapaneseYen className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium font-sans">価格</p>
                  <p className="text-lg font-bold text-slate-900">
                    {property.price?.toLocaleString()}円
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <Percent className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium font-sans">利回り</p>
                  <p className="text-lg font-bold text-slate-900">
                    {property.yield}%
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 col-span-1 md:col-span-2">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium font-sans">住所</p>
                  <p className="text-sm font-semibold text-slate-700">
                    {property.address}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                  <Train className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium font-sans">最寄り駅</p>
                  <p className="text-sm font-semibold text-slate-700">
                    {property.nearest_station}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium font-sans">築年数</p>
                  <p className="text-sm font-semibold text-slate-700">
                    築{property.building_age}年
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                  <Maximize2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium font-sans">面積</p>
                  <p className="text-sm font-semibold text-slate-700">
                    {property.floor_area}㎡
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={onClose} disabled={isLoading}>
              キャンセル
            </Button>
            <Button onClick={onConfirm} disabled={isLoading} className="bg-indigo-600 hover:bg-indigo-700 min-w-[140px]">
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  追加中...
                </>
              ) : (
                "この物件を追加"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
