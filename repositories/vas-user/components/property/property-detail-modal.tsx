"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Building2, MapPin, Train, Calendar, Maximize2, Percent, JapaneseYen, X } from "lucide-react";

interface PropertyDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: any;
}

export function PropertyDetailModal({ isOpen, onClose, property }: PropertyDetailModalProps) {
  if (!property) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto p-0 border-none bg-transparent shadow-none">
        <div className="bg-white rounded-[32px] overflow-hidden shadow-2xl border border-slate-200">
          <div className="relative h-64 bg-slate-100">
            {(property.image_urls as string[] | undefined)?.[0] ? (
              <img 
                src={(property.image_urls as string[])[0]} 
                alt={property.title} 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <Building2 className="w-16 h-16" />
              </div>
            )}
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-8 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-slate-900">{property.title}</h2>
              <p className="text-slate-500 flex items-center gap-1 text-sm font-medium">
                <MapPin className="w-4 h-4" /> {property.address}
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 font-bold mb-1">価格</p>
                <p className="text-lg font-bold text-slate-900 leading-none">
                  {property.price?.toLocaleString()}<span className="text-xs ml-0.5">円</span>
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-100">
                <p className="text-xs text-indigo-600 font-bold mb-1">表面利回り</p>
                <p className="text-lg font-bold text-indigo-700 leading-none">
                  {property.yield}<span className="text-xs ml-0.5">%</span>
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 font-bold mb-1">築年数</p>
                <p className="text-lg font-bold text-slate-900 leading-none">
                  築{property.building_age}<span className="text-xs ml-0.5">年</span>
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-xs text-slate-500 font-bold mb-1">面積</p>
                <p className="text-lg font-bold text-slate-900 leading-none">
                  {(property.floor_area ?? (property as { area?: number }).area) ?? "—"}
                  <span className="text-xs ml-0.5">㎡</span>
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 col-span-2">
                <p className="text-xs text-slate-500 font-bold mb-1">最寄り駅</p>
                <p className="text-sm font-semibold text-slate-700 leading-none flex items-center gap-1">
                  <Train className="w-3.5 h-3.5" /> {property.nearest_station ?? (property as { station?: string }).station ?? "—"}
                </p>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button onClick={onClose} className="rounded-xl px-8 h-12 bg-slate-900 hover:bg-slate-800 text-white font-bold">
                閉じる
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
