'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Search,
  Bell,
  MessageSquare,
  ChevronDown,
  AlertCircle,
  Calendar,
  Mail,
  Activity,
  ArrowRight,
  Settings,
  LogOut,
  Video,
  FileText,
} from 'lucide-react'
import { getTotalUnreadForMember } from '@/lib/messages-data'
import { CURRENT_USER } from '@/lib/coaching-booking-data'
import { cn } from '@/lib/utils'

export default function IVPMyPage() {
  const [isAvatarDropdownOpen, setIsAvatarDropdownOpen] = useState(false)

  const user = {
    name: '太陽 様',
    ivpId: '123456',
    memberType: 'IVP会員',
    type: '開発テスト',
    roles: ['VOCメンバー', 'IVPアドバイザー'],
    registrationDate: '2024年1月15日',
  }

  const [seminars] = useState([
    {
      id: 1,
      title: 'VAS 高度な活用法',
      date: '2024年2月15日',
      time: '14:00-15:30',
      isNew: true,
    },
    {
      id: 2,
      title: '新機能ウェビナー：AIシミュレーション',
      date: '2024年2月20日',
      time: '10:00-11:00',
      isNew: true,
      status: '面談日程確定待ち',
    },
  ])

  const features = [
    {
      category: 'イベント・学習',
      items: [
        { icon: '📅', title: '申込み済イベント', description: '参加予定および過去の申込履歴', href: '/mypage/events-tabs' },
        { icon: '📋', title: 'イベント一覧', description: '開催中イベント一覧・申込', href: '/mypage/events-list' },
        { icon: '📅', title: '申込み一覧', description: 'チケット・参加者情報の確認', href: '/mypage/events-tabs' },
      ],
    },
    {
      category: 'コンサル面談',
      items: [
        { icon: '🤝', title: 'アドバイザリー制度', description: '専門アドバイザーとの1対1相談サービス', href: '/mypage/consultation/coaching' },
        { icon: '💬', title: '無料個別面談', description: '無料コンサル面談の予約・履歴', href: '/mypage/consultations' },
        { icon: '💬', title: 'メッセージ', description: 'IVPアドバイザリーと直接メッセージ', href: '/mypage/messages' },
        ...(user.roles.includes('IVPアドバイザー')
          ? [
              { icon: '📋' as const, title: '自分が担当するセッション', description: '担当セッション一覧・チャット対応', href: '/mypage/advisory' },
              { icon: '💹' as const, title: '収益管理 / セッション履歴', description: 'コーチング報酬・実績・出金', href: '/mypage/advisory/earnings' },
            ]
          : []),
      ],
    },
    {
      category: '動画',
      items: [
        { icon: '💻', title: 'セミナーオンライン受講', description: 'Zoomでセミナーオンライン受講', href: '/mypage/online-events' },
        { icon: '🎬', title: '見逃し配信', description: 'アーカイブ配信を視聴', href: '/mypage/archive-events' },
        { icon: '📺', title: '動画コンテンツ', description: 'チュートリアル動画', href: '#' },
      ],
    },
    {
      category: '売却益シミュレーション',
      items: [
        { icon: '💰', title: 'VAS FLOW（収益シミュレーション）', description: '収益予測とシミュレーション', href: '/mypage/vas-hub' },
        { icon: '📋', title: 'VAS推薦物件', description: 'Admin推薦物件テンプレート', href: '/mypage/vas-recommend' },
        { icon: '⬇️', title: 'ダウンロード集', description: 'ファイル一括ダウンロード', href: '/mypage/downloads' },
        { icon: '🔗', title: 'リンク集', description: '関連リソースへのリンク', href: '/mypage/links' },
      ],
    },
    {
      category: '請求・決済',
      items: [
        { icon: '📄', title: '請求情報', description: '請求書の確認', href: '/mypage/billing' },
        { icon: '💳', title: '決済履歴', description: '決済履歴の確認', href: '/mypage/history' },
      ],
    },
    {
      category: '会員情報',
      items: [
        { icon: '📇', title: 'IVP会員情報', description: 'IVP会員の詳細情報', href: '/mypage/profile' },
        { icon: '👥', title: '共同利用者', description: '共同利用者の管理', href: '/mypage/joint-users' },
      ],
    },
    {
      category: 'お知らせ一覧',
      items: [
        { icon: '📢', title: '新着通知', description: '最新のお知らせを確認', href: '/mypage/notifications' },
      ],
    },
  ]

  const messageUnread = useMemo(() => getTotalUnreadForMember(CURRENT_USER.id), [])

  const upcomingEventsCount = 2
  const unreadNoticeCount = 1

  const activityItems = [
    { label: '新しいセミナーが追加されました', time: '今日 14:30', icon: Calendar, color: 'text-blue-600 bg-blue-50' },
    { label: 'メッセージが届きました', time: '昨日 10:15', icon: Mail, color: 'text-indigo-600 bg-indigo-50' },
  ]

  const quickActions = [
    { icon: Calendar, label: 'イベント一覧を見る', href: '/mypage/events-list' },
    { icon: Video, label: 'セミナーに申し込む', href: '/mypage/events-list' },
    { icon: FileText, label: '動画コンテンツを見る', href: '#' },
  ]

  const cardBase = 'rounded-2xl border border-slate-200/80 bg-white shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200'
  const sectionTitle = 'text-xl font-bold text-slate-900 mb-4 pb-2 border-b border-slate-200'

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex flex-col font-sans">
      {/* Header: [Logo] MyPage [Search] 🔔 💬 👤 */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="flex h-16 items-center px-4 md:px-8 max-w-7xl mx-auto gap-4">
          <Link
            href="/mypage/ivp"
            className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-900 mr-4"
          >
            <span className="bg-indigo-600 text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-sm font-black">
              I
            </span>
            MyPage
          </Link>

          <div className="flex-1 max-w-md hidden md:flex items-center relative">
            <Search className="absolute left-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="検索..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-slate-100/80 border-transparent focus:bg-white focus:border-slate-300 focus:ring-2 focus:ring-slate-100 transition-all text-sm outline-none"
            />
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-2 md:gap-4">
            <Link
              href="/mypage/notifications"
              className="relative p-2.5 rounded-full hover:bg-slate-100 transition-colors text-slate-600 group"
            >
              <Bell className="w-5 h-5 md:w-6 md:h-6" />
              {unreadNoticeCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1.5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  {unreadNoticeCount}
                </span>
              )}
            </Link>

            <Link
              href="/mypage/messages"
              className="relative p-2.5 rounded-full hover:bg-slate-100 transition-colors text-slate-600 group"
            >
              <MessageSquare className="w-5 h-5 md:w-6 md:h-6" />
              {messageUnread > 0 && (
                <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1.5 rounded-full bg-blue-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                  {messageUnread}
                </span>
              )}
            </Link>

            <div className="relative ml-2">
              <button
                onClick={() => setIsAvatarDropdownOpen(!isAvatarDropdownOpen)}
                className="flex items-center gap-2 p-1.5 pl-2.5 pr-3.5 rounded-full hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
                  <span className="text-indigo-700 text-sm">👤</span>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>

              {isAvatarDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsAvatarDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 z-50 py-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-slate-100 mb-1">
                      <p className="font-semibold text-slate-900 text-sm">{user.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{user.memberType}</p>
                    </div>
                    <Link href="/mypage/settings" className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                      <Settings className="w-4 h-4" /> アカウント設定
                    </Link>
                    <div className="h-px bg-slate-100 my-1" />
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
        {/* Left Column */}
        <div className="flex-1 space-y-8 min-w-0">
          {/* Welcome Section - IVP style */}
          <section className={cn(cardBase, 'p-6 md:p-8 bg-gradient-to-br from-indigo-50/80 to-white border-indigo-100/60')}>
            <div className="flex items-center gap-3 mb-3">
              <span className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                <Activity className="w-5 h-5 text-indigo-600" />
              </span>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-indigo-100 text-indigo-800 border-0">{user.memberType}</Badge>
                <Badge variant="secondary" className="bg-slate-100 text-slate-700">{user.type}</Badge>
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight mb-2">
              {user.name}、おかえりなさい
            </h1>
            <p className="text-base text-slate-600">
              今日の学習とイベントをチェックしましょう
            </p>
          </section>

          {/* Dashboard Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Link href="/mypage/events-tabs" className={cn(cardBase, 'p-5 group')}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-100 transition-colors">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">参加予定イベント</p>
                  <p className="text-2xl font-bold text-slate-900">{upcomingEventsCount}</p>
                </div>
              </div>
            </Link>
            <Link href="/mypage/messages" className={cn(cardBase, 'p-5 group')}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-100 transition-colors">
                  <Mail className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">未読メッセージ</p>
                  <p className="text-2xl font-bold text-slate-900">{messageUnread}</p>
                </div>
              </div>
            </Link>
          </div>

          {/* Activity Feed - Timeline style */}
          <section>
            <h2 className={sectionTitle}>最近のアクティビティ</h2>
            <div className={cn(cardBase, 'p-6')}>
              <ul className="space-y-4">
                {activityItems.map((item, i) => (
                  <li key={i} className="flex items-start gap-4">
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', item.color)}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900">{item.label}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{item.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Quick Actions */}
          <section>
            <h2 className={sectionTitle}>クイックアクション</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {quickActions.map((action, i) => (
                <Link
                  key={i}
                  href={action.href}
                  className={cn(cardBase, 'p-6 group flex flex-col items-center text-center')}
                >
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-3 group-hover:bg-indigo-50 transition-colors">
                    <action.icon className="w-7 h-7 text-slate-600 group-hover:text-indigo-600" />
                  </div>
                  <span className="font-semibold text-slate-900 text-sm">{action.label}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Seminar Alert (if any) */}
          {seminars.length > 0 && (
            <section className={cn(cardBase, 'p-6 border-l-4 border-l-blue-500')}>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900 mb-3">新しいセミナーが追加されました</h3>
                  <ul className="space-y-2">
                    {seminars.map(seminar => (
                      <li key={seminar.id} className="text-sm text-slate-700">
                        <span className="font-medium">{seminar.title}</span>
                        <span className="text-slate-500 ml-2">{seminar.date} {seminar.time}</span>
                        {seminar.status && <span className="ml-2 text-blue-600">{seminar.status}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* Feature Sections - IVP card pattern */}
          <div className="space-y-8">
            {features.map((featureGroup, groupIndex) => (
              <div key={groupIndex}>
                <h2 className={sectionTitle}>{featureGroup.category}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {featureGroup.items.map((item, itemIndex) => {
                    const content = (
                      <div className={cn(cardBase, 'p-6 group h-full flex items-start gap-4')}>
                        <span className="text-2xl flex-shrink-0 w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                          {item.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-slate-900 mb-1 flex items-center gap-2">
                            {item.title}
                            {item.href === '/mypage/messages' && messageUnread > 0 && (
                              <span className="inline-flex h-2 w-2 rounded-full bg-red-500 shrink-0" title={`未読 ${messageUnread}`} />
                            )}
                          </h3>
                          <p className="text-sm text-slate-500">{item.description}</p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 flex-shrink-0 mt-0.5" />
                      </div>
                    )
                    return item.href ? (
                      <Link key={itemIndex} href={item.href} className="block h-full">
                        {content}
                      </Link>
                    ) : (
                      <div key={itemIndex} className="h-full">{content}</div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar - User Profile (IVP style) */}
        <aside className="w-full lg:w-80 flex-shrink-0">
          <Card className="sticky top-24 rounded-2xl border-slate-200/80 shadow-sm overflow-hidden">
            <CardHeader className="text-center pb-2">
              <div className="flex justify-center mb-4">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 flex items-center justify-center border-4 border-white shadow-sm">
                  <span className="text-4xl text-indigo-600">👤</span>
                </div>
              </div>
              <CardTitle className="text-xl">{user.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-t pt-4">
                <p className="text-xs text-slate-500 mb-1">IVP会員ID</p>
                <p className="font-semibold text-slate-900">{user.ivpId}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-2">会員区分</p>
                <Badge className="bg-indigo-100 text-indigo-800 border-0">{user.memberType}</Badge>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-2">会員タイプ</p>
                <Badge variant="secondary" className="bg-slate-100 text-slate-800">{user.type}</Badge>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-2">ロール</p>
                <div className="space-y-1.5">
                  {user.roles.map((role, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full" />
                      {role}
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t pt-4">
                <p className="text-xs text-slate-500">登録日</p>
                <p className="text-sm font-medium text-slate-900">{user.registrationDate}</p>
              </div>
              <Link
                href="/mypage/profile"
                className="w-full mt-4 flex items-center justify-center gap-2 bg-indigo-600 text-white font-medium py-2.5 rounded-xl hover:bg-indigo-700 transition"
              >
                <Settings className="w-4 h-4" /> プロフィール編集
              </Link>
            </CardContent>
          </Card>
        </aside>
      </main>
    </div>
  )
}
