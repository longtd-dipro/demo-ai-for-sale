"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowRight, FileText, ListChecks, Zap } from "lucide-react";

interface Simulation {
  id: string;
  property_id: string;
  simulation_type: "FAST" | "FLOW";
  status: string;
  created_at: string;
  property: {
    id: string;
    property_code: string | null;
    title: string;
    price: number;
    yield: number | null;
    address: string;
  };
}

export default function VasSimulationsPage() {
  const router = useRouter();
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSimulations = async () => {
    try {
      const res = await fetch("/api/simulations");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setSimulations(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Fetch simulations error:", e);
      setSimulations([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSimulations();
  }, []);

  const handleViewResult = (sim: Simulation) => {
    const base = "/mypage/vas-hub";
    if (sim.simulation_type === "FLOW") {
      router.push(`${base}/result/${sim.id}`);
    } else {
      router.push(`${base}/${sim.simulation_type.toLowerCase()}/result/${sim.id}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div className="space-y-2">
          <Badge className="bg-indigo-50 text-indigo-600 hover:bg-indigo-50 border-none px-3 py-1 font-bold">
            VAS
          </Badge>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">
            VASシミュレーション一覧
          </h1>
          <p className="text-slate-500 font-medium">
            物件から転記したFAST・FLOWシミュレーションを管理します
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="rounded-2xl border-slate-200 h-12 px-6 font-bold text-slate-700"
            onClick={() => router.push("/mypage/search-house")}
          >
            物件検索へ
          </Button>
          <Button
            className="rounded-2xl bg-slate-900 hover:bg-slate-800 text-white h-12 px-8 font-bold"
            onClick={() => router.push("/mypage/vas-hub")}
          >
            <ArrowRight className="w-5 h-5 mr-2" />
            VAS FLOW
          </Button>
        </div>
      </div>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
            <h2 className="text-xl font-bold text-slate-900">登録済みシミュレーション</h2>
          </div>
          <span className="text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
            全 {simulations.length} 件
          </span>
        </div>

        <Card className="rounded-[32px] border border-slate-200/60 shadow-xl shadow-slate-200/40 overflow-hidden">
          {isLoading ? (
            <CardContent className="py-20 text-center text-slate-500 font-medium">
              読み込み中...
            </CardContent>
          ) : simulations.length === 0 ? (
            <CardContent className="py-20 text-center text-slate-500 font-medium">
              シミュレーションがありません。物件検索から「転記」で作成できます。
            </CardContent>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="hover:bg-transparent border-slate-100">
                  <TableHead className="h-14 text-slate-500 font-bold px-6">管理番号</TableHead>
                  <TableHead className="min-w-[200px] h-14 text-slate-500 font-bold">物件名</TableHead>
                  <TableHead className="h-14 text-slate-500 font-bold">種別</TableHead>
                  <TableHead className="h-14 text-slate-500 font-bold text-right">価格</TableHead>
                  <TableHead className="h-14 text-slate-500 font-bold">ステータス</TableHead>
                  <TableHead className="h-14 text-slate-500 font-bold">作成日</TableHead>
                  <TableHead className="w-[120px] h-14 text-slate-500 font-bold text-right px-6">アクション</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {simulations.map((sim) => (
                  <TableRow
                    key={sim.id}
                    className="group hover:bg-slate-50/80 border-slate-50 transition-colors"
                  >
                    <TableCell className="px-6 font-mono text-xs font-bold text-slate-600">
                      {sim.property?.property_code ?? `#${sim.id.slice(0, 8)}`}
                    </TableCell>
                    <TableCell>
                      <span className="font-bold text-slate-900 truncate block max-w-[220px]">
                        {sim.property?.title ?? "—"}
                      </span>
                    </TableCell>
                    <TableCell>
                      {sim.simulation_type === "FAST" ? (
                        <Badge className="bg-orange-50 text-orange-600 border-orange-100 gap-1">
                          <Zap className="w-3 h-3" /> FAST
                        </Badge>
                      ) : (
                        <Badge className="bg-indigo-50 text-indigo-600 border-indigo-100 gap-1">
                          <ListChecks className="w-3 h-3" /> FLOW
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-bold text-slate-900">
                      {sim.property?.price != null
                        ? `${(sim.property.price / 1_0000).toLocaleString()}万円`
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-slate-200 text-slate-600">
                        {sim.status === "OPEN" ? "未完了" : sim.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {sim.created_at
                        ? new Date(sim.created_at).toLocaleDateString("ja-JP")
                        : "—"}
                    </TableCell>
                    <TableCell className="px-6 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-lg font-bold text-indigo-600 hover:bg-indigo-50"
                        onClick={() => handleViewResult(sim)}
                      >
                        <FileText className="w-4 h-4 mr-1" />
                        結果
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </section>
    </div>
  );
}
