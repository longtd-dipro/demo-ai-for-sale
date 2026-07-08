"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Bell,
  MessageSquare,
  ChevronDown,
  Calendar,
  Users,
  MonitorPlay,
  LogOut,
  ArrowRight,
  Settings,
  User,
  IdCard,
  Megaphone,
  FileText,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { VasflowDashboardCard } from "@/components/dashboard/vasflow-dashboard-card";

// Notification preview data
const notifications = [
  {
    id: 1,
    date: "2026.03.03",
    label: "お知らせ",
    title: "【Group News】第20回IVPが過去最高700名超の参加者を記録しました",
    isNew: true,
  },
  {
    id: 2,
    date: "2026.02.26",
    label: "最新記事",
    title: "【代表 高橋の最新記事】「IVP10周年。資産形成の本質とは何か」",
    isNew: false,
  },
  {
    id: 3,
    date: "2026.02.13",
    label: "お知らせ",
    title: "【代表 高橋の最新記事】「成果は成長の果実―継続と実践が生むもの」",
    isNew: false,
  },
];

export default function UnifiedDashboardPage() {
  const [isAvatarDropdownOpen, setIsAvatarDropdownOpen] = useState(false);

  // Main Dashboard Sections
  const featureGroups = [
    {
      title: "会員情報",
      accent: "slate",
      items: [
        {
          title: "IVP会員情報",
          desc: "IVP会員の詳細情報",
          href: "/mypage/profile",
          icon: "IdCard",
        },
        {
          title: "IVP共同利用者",
          desc: "共同利用者の管理",
          href: "/mypage/joint-users",
          icon: "Users",
        },
      ],
    },
    {
      title: "イベント・学習",
      accent: "blue",
      items: [
        {
          title: "イベント一覧",
          desc: "開催中のイベントを確認",
          href: "/mypage/seminar-discovery-lab/v2",
        },
        {
          title: "オンラインセミナー",
          desc: "Zoomセミナーに参加",
          href: "/mypage/online-events",
        },
        {
          title: "申込済イベント",
          desc: "参加予定イベントの管理",
          href: "/mypage/events-tabs",
        },
      ],
    },
    {
      title: "コンサル・アドバイザー",
      accent: "purple",
      items: [
        {
          title: "アドバイザー制度",
          desc: "専門アドバイザーと相談",
          href: "/mypage/consultation/coaching",
        },
        {
          title: "無料個別面談",
          desc: "個別面談の予約",
          href: "/mypage/consultations",
        },
        {
          title: "メッセージ",
          desc: "アドバイザーとチャット",
          href: "/mypage/messages",
        },
        {
          title: "担当セッション",
          desc: "担当セッションの管理",
          href: "/mypage/advisory",
        },
      ],
    },
    {
      title: "動画学習",
      accent: "orange",
      items: [
        {
          title: "見逃し配信",
          desc: "録画セミナーを視聴",
          href: "/mypage/archive-events",
        },
        { title: "動画コンテンツ", desc: "学習動画ライブラリ", href: "#" },
      ],
    },
    {
      title: "投資シミュレーション",
      accent: "green",
      items: [
        {
          title: "VAS FLOW",
          desc: "収益シミュレーション",
          href: "/mypage/vas-hub",
        },
        {
          title: "物件シミュレーション",
          desc: "投資物件の分析",
          href: "/mypage/vas-recommend",
        },
        {
          title: "物件検索",
          desc: "外部サイトから物件を検索してシステムに追加します",
          href: "/mypage/search-house",
        },
      ],
    },
    {
      title: "買付管理",
      accent: "indigo",
      items: [
        {
          title: "買付一覧",
          desc: "買付申込の進捗を管理",
          href: "/mypage/purchases",
        },
        {
          title: "金融機関一覧",
          desc: "融資先銀行の管理",
          href: "/mypage/banks",
        },
        {
          title: "公開実績一覧",
          desc: "融資・アタック実績の共有データベース",
          href: "/mypage/publish",
        },
      ],
    },
    {
      title: "リソース",
      accent: "slate",
      items: [
        {
          title: "ダウンロード集",
          desc: "資料をダウンロード",
          href: "/mypage/downloads",
        },
        {
          title: "リンク集",
          desc: "関連リソースを確認",
          href: "/mypage/links",
        },
      ],
    },
    {
      title: "請求・決済",
      accent: "slate",
      items: [
        { title: "請求情報", desc: "請求書の確認", href: "/mypage/billing" },
        {
          title: "決済履歴",
          desc: "支払い履歴の確認",
          href: "/mypage/history",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col font-sans">
      {/* 1. Global Header Redesign */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="flex h-16 items-center px-4 md:px-8 max-w-7xl mx-auto gap-4">
          {/* Logo */}
          <Link
            href="/mypage"
            className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-900 mr-4"
          >
            <span className="bg-slate-900 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm">
              M
            </span>
            MyPage
          </Link>

          {/* Global Search */}
          <div className="flex-1 max-w-md hidden md:flex items-center relative">
            <Search className="absolute left-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="検索..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-slate-100/80 border-transparent focus:bg-white focus:border-slate-300 focus:ring-2 focus:ring-slate-100 transition-all text-sm outline-none"
            />
          </div>

          <div className="flex-1" />

          {/* Navigation Actions */}
          <div className="flex items-center gap-2 md:gap-4">
            <Link
              href="/mypage/notifications"
              className="relative p-2.5 rounded-full hover:bg-slate-100 transition-colors text-slate-600 group"
            >
              <Bell className="w-7 h-7 group-hover:animate-bell-shake" />
              <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1.5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                3
              </span>
            </Link>

            <Link
              href="/mypage/messages"
              className="relative p-2.5 rounded-full hover:bg-slate-100 transition-colors text-slate-600 group"
            >
              <MessageSquare className="w-7 h-7 group-hover:scale-110 transition-transform" />
              <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1.5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                2
              </span>
            </Link>

            {/* Avatar Menu */}
            <div className="relative ml-2">
              <button
                onClick={() => setIsAvatarDropdownOpen(!isAvatarDropdownOpen)}
                className="flex items-center gap-2 p-1.5 pl-2.5 pr-3.5 rounded-full hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
              >
                <img
                  src="https://i.pravatar.cc/150?img=47"
                  alt="アバター"
                  className="w-9 h-9 rounded-full object-cover shadow-sm border-2 border-white"
                />
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>

              {isAvatarDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsAvatarDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 z-50 py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-slate-100 mb-1">
                      <p className="font-semibold text-slate-900 text-sm">
                        太陽 様
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        taiyou@example.com
                      </p>
                    </div>
                    <Link
                      href="/mypage/profile"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                    >
                      <User className="w-4 h-4" /> プロフィール
                    </Link>
                    <Link
                      href="/mypage/settings"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                    >
                      <Settings className="w-4 h-4" /> アカウント設定
                    </Link>
                    <div className="h-px bg-slate-100 my-1 pb-1" />
                    <button className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors text-left">
                      <LogOut className="w-4 h-4" /> ログアウト
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 flex flex-col lg:flex-row gap-8 lg:gap-12">
        {/* Left Column -> Main Dashboard Areas */}
        <div className="flex-1 space-y-12 min-w-0">
          {/* 3. Welcome Section -> Hero Card */}
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 bg-gradient-to-br from-[#EEF2FF] to-[#F8FAFF] rounded-[20px] p-7 md:p-8 shadow-sm border border-indigo-100/50">
            <h1 className="text-3xl md:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
              太陽様、おかえりなさい{" "}
              <span className="inline-block animate-wave origin-bottom-right">
                👋
              </span>
            </h1>
            <p className="text-base text-slate-600 mb-8 font-medium">
              今日の学習とイベントをチェックしましょう。
            </p>

            <div className="flex flex-wrap gap-4">
              {/* 参加予定イベント card — clickable */}
              <Link
                href="/mypage/events-tabs"
                className="group bg-white rounded-2xl p-5 border border-slate-200/60 shadow-sm hover:shadow-md hover:-translate-y-1 hover:border-blue-200 transition-all duration-300 flex items-center gap-4 min-w-[200px] flex-1"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                  <Calendar className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-500">
                    参加予定イベント
                  </p>
                  <p className="text-2xl font-bold text-slate-900">3</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
              </Link>

              {/* 未読メッセージ card — clickable */}
              <Link
                href="/mypage/messages"
                className="group bg-white rounded-2xl p-5 border border-slate-200/60 shadow-sm hover:shadow-md hover:-translate-y-1 hover:border-indigo-200 transition-all duration-300 flex items-center gap-4 min-w-[200px] flex-1"
              >
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-500">
                    未読メッセージ
                  </p>
                  <p className="text-2xl font-bold text-slate-900">2</p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
          </section>

          {/* お知らせ Notification Preview Section */}
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-75 fill-mode-both">
            <div className="bg-white rounded-[20px] border border-slate-200/70 shadow-sm p-6">
              {/* Section header */}
              <div className="flex items-center gap-2 mb-4">
                <Megaphone className="w-5 h-5 text-indigo-500" />
                <h2 className="text-base font-bold text-slate-900">お知らせ</h2>
              </div>

              {/* Notification rows */}
              <ul className="divide-y divide-slate-100">
                {notifications.map((n) => (
                  <li key={n.id}>
                    <Link
                      href="/mypage/notifications"
                      className="flex items-center gap-3 py-3 rounded-lg hover:bg-slate-50 transition-colors duration-200 group px-2 -mx-2"
                    >
                      {/* date */}
                      <span className="text-xs text-slate-400 whitespace-nowrap font-mono w-[78px] flex-shrink-0">
                        {n.date}
                      </span>

                      {/* label */}
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${n.label === "最新記事"
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-indigo-50 text-indigo-600"
                          }`}
                      >
                        {n.label}
                      </span>

                      {/* NEW badge */}
                      {n.isNew && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-500 text-white flex-shrink-0">
                          NEW
                        </span>
                      )}

                      {/* title preview — one line */}
                      <span className="text-sm text-slate-700 truncate group-hover:text-indigo-600 transition-colors">
                        {n.title}
                      </span>

                      <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all flex-shrink-0 ml-auto" />
                    </Link>
                  </li>
                ))}
              </ul>

              {/* View-all link */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <Link
                  href="/mypage/notifications"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors group"
                >
                  お知らせ一覧を見る
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </section>

          {/* 5. Main Feature Grid */}
          <section className="animate-in fade-in slide-in-from-bottom-8 duration-500 delay-200 fill-mode-both">
            <div className="space-y-6">
              {featureGroups.map((group, idx) => {
                const accentColors = {
                  blue: "bg-blue-50 text-blue-600 group-hover:bg-blue-600",
                  purple: "bg-purple-50 text-purple-600 group-hover:bg-purple-600",
                  orange: "bg-orange-50 text-orange-600 group-hover:bg-orange-600",
                  green: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600",
                  indigo: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600",
                  slate: "bg-slate-100 text-slate-600 group-hover:bg-slate-600",
                };
                //@ts-ignore
                const colorClass = accentColors[group.accent] || accentColors.slate;

                return (
                  <div key={idx} className="bg-slate-50/50 rounded-[20px] p-6 border border-slate-200/40">
                    <h3 className="text-base font-bold text-slate-900 pb-3 mb-4 border-b border-slate-200/60">
                      {group.title}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {group.items.map((item, itemIdx) => (
                        <Link
                          key={itemIdx}
                          href={item.href}
                          className="group bg-white rounded-2xl p-5 border border-slate-200/60 shadow-sm hover:shadow-md hover:border-slate-300 hover:-translate-y-1 transition-all duration-300 flex flex-col"
                        >
                          <div className="flex items-start gap-4 mb-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300 group-hover:text-white ${colorClass}`}>
                              {/* Setting a specific fallback icon per category just to mock */}
                              {(item as any).icon === 'IdCard' ? <IdCard className="w-5 h-5 flex-shrink-0" /> :
                               (item as any).icon === 'Users' ? <Users className="w-5 h-5 flex-shrink-0" /> :
                               group.accent === 'blue' ? <Calendar className="w-5 h-5 flex-shrink-0" /> :
                               group.accent === 'purple' ? <Users className="w-5 h-5 flex-shrink-0" /> :
                               group.accent === 'orange' ? <MonitorPlay className="w-5 h-5 flex-shrink-0" /> :
                               group.accent === 'green' ? <Search className="w-5 h-5 flex-shrink-0" /> :
                               group.accent === 'indigo' ? <FileText className="w-5 h-5 flex-shrink-0" /> :
                               group.accent === 'slate' ? <Settings className="w-5 h-5 flex-shrink-0" /> : null}
                            </div>
                            <div className="flex-1 mt-1">
                              <h4 className="font-bold text-slate-900 transition-colors">
                                {item.title}
                              </h4>
                            </div>
                          </div>

                          <div className="flex items-end justify-between mt-auto pt-2">
                            <p className="text-sm text-slate-500">
                              {item.desc}
                            </p>
                            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:translate-x-1 transition-all" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column -> VASFLOW Dashboard */}
        <aside className="w-full lg:w-80 flex-shrink-0 animate-in fade-in slide-in-from-bottom-8 duration-500 delay-300 fill-mode-both">
          <div className="sticky top-24">
            <VasflowDashboardCard />
          </div>
        </aside>
      </main >
    </div >
  );
}
