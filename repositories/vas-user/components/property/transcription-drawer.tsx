"use client";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Building2, X, ChevronRight, Zap, ListChecks } from "lucide-react";

interface TranscriptionDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscribe: (type: "FAST" | "FLOW") => void;
  property: any;
}

export function TranscriptionDrawer({ isOpen, onClose, onTranscribe, property }: TranscriptionDrawerProps) {
  if (!property) return null;

  return (
    <Drawer open={isOpen} onOpenChange={onClose}>
      <DrawerContent className="max-w-2xl mx-auto rounded-t-[32px] p-0 border-none">
        <div className="bg-white rounded-t-[32px] p-8 space-y-8 h-full">
          <DrawerHeader className="p-0 flex items-center justify-between">
            <DrawerTitle className="text-2xl font-bold text-slate-900">物件転記</DrawerTitle>
            <DrawerClose asChild>
              <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </DrawerClose>
          </DrawerHeader>

          <div className="flex items-start gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-indigo-500 shadow-sm">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 leading-snug">{property.title}</h3>
              <div className="flex items-center gap-3 text-xs font-bold text-slate-500 whitespace-nowrap">
                <span>{property.price?.toLocaleString()}円</span>
                <span className="w-1 h-1 rounded-full bg-slate-300" />
                <span>利回り {property.yield}%</span>
                <span className="w-1 h-1 rounded-full bg-slate-300" />
                <span>{property.address}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 pb-8">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">転記アクション</p>
            
            <button 
              onClick={() => onTranscribe("FAST")}
              className="group w-full flex items-center gap-4 p-6 rounded-[24px] bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 text-left"
            >
              <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center group-hover:bg-orange-500 group-hover:text-white transition-colors">
                <Zap className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold text-slate-900">FASTに転記</h4>
                <p className="text-sm text-slate-500 font-medium">クイックな収益シミュレーションを開始します</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transform group-hover:translate-x-1 transition-all" />
            </button>

            <button 
              onClick={() => onTranscribe("FLOW")}
              className="group w-full flex items-center gap-4 p-6 rounded-[24px] bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 text-left"
            >
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                <ListChecks className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-bold text-slate-900">FLOWに転記</h4>
                <p className="text-sm text-slate-500 font-medium">詳細な投資シミュレーションフローを開始します</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transform group-hover:translate-x-1 transition-all" />
            </button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
