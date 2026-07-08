import { useEffect, useState } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import { Banknote, Calendar, BadgeIcon as IdCard, Navigation, ExternalLink, MapPin, Building, Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface PublicRecordsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bank: any;
}

export function PublicRecordsDrawer({ isOpen, onClose, bank }: PublicRecordsDrawerProps) {
  const router = useRouter();
  const [records, setRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && bank?.id) {
      fetchRecords();
    }
  }, [isOpen, bank?.id]);

  const fetchRecords = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/banks/${bank.id}/records`);
      if (res.ok) {
        setRecords(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "融資OK":
        return "bg-emerald-100 text-emerald-700";
      case "融資NG":
        return "bg-red-100 text-red-700";
      case "判断待ち":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="max-h-[85vh] h-full flex flex-col bg-slate-50/50">
        <DrawerHeader className="border-b border-slate-200 bg-white sticky top-0 z-10 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <Badge className="bg-indigo-50 text-indigo-600 hover:bg-indigo-100 mb-2 border-none">
              公開実績
            </Badge>
            <DrawerTitle className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <Building className="w-6 h-6 text-slate-400" />
              {bank?.bank_name}
              {bank?.branch_name && (
                <span className="text-lg font-bold text-slate-400 ml-2">
                  {bank.branch_name}
                </span>
              )}
            </DrawerTitle>
            <DrawerDescription className="text-slate-500 font-medium">
              この金融機関の過去の融資・アタック実績を確認できます。
            </DrawerDescription>
          </div>
          <Button
            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-11 px-6 shadow-md shadow-indigo-200"
            onClick={() => {
              onClose();
              router.push(`/mypage/records/new?bank_id=${bank?.id}&branch_id=${bank?.branch_name || ""}`);
            }}
          >
            実績を登録する
          </Button>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-6 pb-20">
            {isLoading ? (
              <div className="py-20 text-center text-slate-500 font-medium animate-pulse">
                実績を読み込んでいます...
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/60 shadow-sm">
                <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-700 mb-2">該当データがありません</h3>
                <p className="text-slate-500 font-medium">
                  まだ公開されている実績はありません。
                </p>
                <Button
                  variant="outline"
                  className="mt-6 rounded-xl font-bold h-11"
                  onClick={() => {
                    onClose();
                    router.push(`/mypage/records/new?bank_id=${bank?.id}&branch_id=${bank?.branch_name || ""}`);
                  }}
                >
                  最初に追加する
                </Button>
              </div>
            ) : (
              <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-1">
                {records.map((record) => (
                  <div key={record.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6 hover:shadow-md transition-shadow">
                    {/* Header */}
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <Badge className="font-bold border-none px-3 py-1 bg-slate-100 text-slate-600">
                          {record.approval_date ? `${record.approval_date} 承認` : "日付未入力"}
                        </Badge>
                        <Badge className={`font-bold border-none px-3 py-1 ${statusColor(record.loan_status)}`}>
                          {record.loan_status || "未評価"}
                        </Badge>
                        {record.is_vas_brokerage && (
                          <Badge className="bg-orange-50 text-orange-600 border-none font-bold">
                            VAS仲介物件
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs font-bold text-slate-400">ID: #{record.id.slice(0, 8)}</span>
                    </div>

                    {/* Content Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-8">
                      {/* Loan Details */}
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><Banknote className="w-3.5 h-3.5" /> 融資金額 / 金利</div>
                        <div className="font-black text-slate-900 text-base lg:text-lg">
                          {record.loan_amount != null ? `${record.loan_amount}万` : "—"} / {record.interest_rate != null ? `${record.interest_rate}%` : "—"}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> 借入期間</div>
                        <div className="font-bold text-slate-800 text-lg">
                          {record.loan_term != null ? `${record.loan_term}年` : "—"}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><Building className="w-3.5 h-3.5" /> 物件価格 / 自己資金</div>
                        <div className="font-bold text-slate-800 text-sm lg:text-base">
                          {record.property_price != null ? `${record.property_price}万` : "—"} / {record.own_capital != null ? `${record.own_capital}万` : "—"}
                        </div>
                      </div>
                      
                      {/* Property/Location */}
                      <div className="space-y-1 col-span-2 md:col-span-3">
                         <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> 所在地・物件エリア</div>
                         <div className="font-medium text-slate-700 text-sm grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
                           <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                             <span className="text-xs text-slate-400 block mb-0.5">物件</span>
                             {record.property_pref} {record.property_city}
                           </div>
                           <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                             <span className="text-xs text-slate-400 block mb-0.5">自宅</span>
                             {record.home_pref} {record.home_city}
                           </div>
                         </div>
                      </div>

                      {/* Attributes */}
                      <div className="space-y-1 col-span-2 md:col-span-3 pb-2">
                        <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5"><IdCard className="w-3.5 h-3.5" /> 属性</div>
                        <div className="font-bold text-slate-800 bg-slate-50 border border-slate-100 rounded-lg px-3 py-2 mt-1 inline-block text-sm">
                          {record.attribute || "未入力"}
                        </div>
                      </div>
                    </div>

                    {/* Text body */}
                    {record.body && (
                      <div className="pt-4 border-t border-slate-100">
                        <div className="text-xs font-bold text-slate-400 mb-2">詳細・備考</div>
                        <p className="text-sm text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">
                          {record.body}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
