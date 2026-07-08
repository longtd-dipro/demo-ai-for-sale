'use client'

import { useState, useMemo } from 'react'
import { ArrowRight, BellDot, CheckCheck, Filter } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

type NotificationType =
    | 'event'
    | 'announcement'
    | 'system_update'
    | 'maintenance'
    | 'policy'

interface Notification {
    id: string
    isRead: boolean
    date: string
    time: string
    title: string
    description: string
    type: NotificationType
}

// ─── Badge config ─────────────────────────────────────────────────────────────

const BADGE_CONFIG: Record<NotificationType, { label: string; bg: string; text: string }> = {
    event: { label: 'イベント', bg: 'bg-pink-50', text: 'text-pink-700' },
    announcement: { label: 'お知らせ', bg: 'bg-indigo-50', text: 'text-indigo-700' },
    system_update: { label: 'システム更新', bg: 'bg-blue-50', text: 'text-blue-700' },
    maintenance: { label: 'メンテナンス', bg: 'bg-orange-50', text: 'text-orange-700' },
    policy: { label: 'ポリシー変更', bg: 'bg-violet-50', text: 'text-violet-700' },
}

// ─── Dummy data (announcement-type only — no transactional notifications) ─────

const RAW_DATA: Omit<Notification, 'id'>[] = [
    { isRead: false, date: '2026.03.10', time: '09:00', type: 'event', title: '春の投資セミナーが公開されました', description: '2026年4月開催「春の資産形成セミナー」の参加受付を開始しました。' },
    { isRead: false, date: '2026.03.08', time: '10:30', type: 'announcement', title: '新しい資料ダウンロード機能を追加しました', description: '運営からのお知らせ：マイページのダウンロード集に新機能が追加されました。' },
    { isRead: false, date: '2026.03.05', time: '18:00', type: 'maintenance', title: 'システムメンテナンスのお知らせ', description: '2026年3月11日(水) 深夜2:00〜4:00にメンテナンスを実施します。この間はサービスをご利用いただけません。' },
    { isRead: false, date: '2026.03.03', time: '09:00', type: 'event', title: '第21回IVPイベントの募集を開始しました', description: 'テーマ「資産形成の新常識2026」。定員80名・先着順となります。お早めにお申し込みください。' },
    { isRead: false, date: '2026.02.26', time: '12:00', type: 'policy', title: '利用規約を一部改定しました', description: '2026年3月1日より適用される利用規約の改定内容をご確認ください。' },
    { isRead: true, date: '2026.02.20', time: '10:00', type: 'event', title: '第20回IVPイベント 見逃し配信を開始しました', description: '「IVP10周年記念 特別セミナー」のアーカイブ動画が視聴可能になりました。' },
    { isRead: true, date: '2026.02.17', time: '09:00', type: 'announcement', title: 'ダウンロード資料が追加されました', description: '「不動産投資の基礎2026年版」および「税金と不動産投資2026」が追加されました。' },
    { isRead: true, date: '2026.02.13', time: '15:00', type: 'system_update', title: 'マイページダッシュボードが刷新されました', description: 'より使いやすいデザインにリニューアルしました。ぜひご確認ください。' },
    { isRead: true, date: '2026.02.10', time: '11:00', type: 'event', title: '第20回IVPイベント 参加者募集のお知らせ', description: '定員120名（過去最大規模）。テーマ「IVP10周年と資産形成の未来」。受付を開始しました。' },
    { isRead: true, date: '2026.02.05', time: '09:30', type: 'announcement', title: 'リンク集を更新しました', description: '各種外部サービスへのリンクが追加・整理されました。ご活用ください。' },
    { isRead: true, date: '2026.01.29', time: '18:00', type: 'maintenance', title: 'システムメンテナンス完了のお知らせ', description: '1月29日のメンテナンスが完了しました。ご不便をおかけしました。' },
    { isRead: true, date: '2026.01.22', time: '10:00', type: 'policy', title: 'プライバシーポリシーを改定しました', description: '個人情報の取り扱いに関するポリシーが更新されました。2026年2月1日より適用されます。' },
    { isRead: true, date: '2026.01.15', time: '09:00', type: 'system_update', title: 'カレンダー機能が追加されました', description: 'マイページにイベント・面談の予約カレンダー機能が追加されました。' },
    { isRead: true, date: '2026.01.10', time: '14:00', type: 'event', title: '第19回IVP勉強会 見逃し配信を開始しました', description: '「収益物件の選び方・実践編」のアーカイブ動画が視聴可能になりました。' },
    { isRead: true, date: '2026.01.06', time: '09:00', type: 'announcement', title: '2026年の運営方針についてのお知らせ', description: '代表 高橋より2026年の活動方針・新サービス展開についてご案内します。' },
    { isRead: true, date: '2025.12.25', time: '10:00', type: 'announcement', title: '年末年始のサービス休止について', description: '2025年12月29日(月)〜2026年1月4日(日)の期間、一部サービスを休止します。' },
    { isRead: true, date: '2025.12.18', time: '11:00', type: 'event', title: '第19回IVP勉強会 参加者募集のお知らせ', description: '2026年1月開催「収益物件の選び方・実践編」の受付を開始しました。' },
    { isRead: true, date: '2025.12.10', time: '09:00', type: 'system_update', title: 'メッセージ機能がリニューアルされました', description: 'アドバイザーとのチャット機能のデザイン・操作性が向上しました。' },
    { isRead: true, date: '2025.12.03', time: '16:00', type: 'maintenance', title: 'システムメンテナンスのお知らせ', description: '2025年12月5日(金) 深夜0:00〜2:00にメンテナンスを実施します。' },
    { isRead: true, date: '2025.11.28', time: '10:00', type: 'announcement', title: '新しい動画コンテンツが公開されました', description: '「はじめての不動産投資」シリーズ全10本が視聴可能になりました。' },
]

const NOTIFICATIONS: Notification[] = RAW_DATA.map((n, i) => ({ ...n, id: `notif-${i}` }))

const ITEMS_PER_PAGE = 10

// ─── Component ────────────────────────────────────────────────────────────────

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>(NOTIFICATIONS)
    const [filterUnreadOnly, setFilterUnreadOnly] = useState(false)
    const [currentPage, setCurrentPage] = useState(1)

    // Filter
    const filtered = useMemo(() => {
        if (filterUnreadOnly) return notifications.filter(n => !n.isRead)
        return notifications
    }, [notifications, filterUnreadOnly])

    // Pagination
    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
    const pageData = filtered.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE,
    )

    const unreadCount = notifications.filter(n => !n.isRead).length

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
        setCurrentPage(1)
    }

    const toggleRead = (id: string) => {
        setNotifications(prev =>
            prev.map(n => (n.id === id ? { ...n, isRead: !n.isRead } : n)),
        )
    }

    const handleFilterToggle = () => {
        setFilterUnreadOnly(v => !v)
        setCurrentPage(1)
    }

    // Derived page numbers for pagination
    const pageNumbers = (() => {
        const delta = 2
        const range: number[] = []
        const left = Math.max(1, currentPage - delta)
        const right = Math.min(totalPages, currentPage + delta)
        for (let i = left; i <= right; i++) range.push(i)
        return range
    })()

    return (
        <div className="min-h-screen bg-[#F7F8FA] font-sans">
            <div className="max-w-4xl mx-auto px-4 md:px-8 py-10 md:py-14">

                {/* ── Top toolbar ──────────────────────────────────────────────── */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <div className="flex items-center gap-2.5 mb-1">
                            <BellDot className="w-6 h-6 text-indigo-500" />
                            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">お知らせ一覧</h1>
                            {unreadCount > 0 && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-600 text-white">
                                    {unreadCount}
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-slate-500 ml-8.5">イベント・運営情報・システム通知の一覧</p>
                    </div>

                    {/* Toolbar actions */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                        {/* Unread filter toggle */}
                        <button
                            onClick={handleFilterToggle}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${filterUnreadOnly
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                                }`}
                        >
                            <Filter className="w-3.5 h-3.5" />
                            未読のみ表示
                        </button>

                        {/* Mark all read */}
                        <button
                            onClick={markAllRead}
                            disabled={unreadCount === 0}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:border-emerald-300 hover:text-emerald-700 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <CheckCheck className="w-3.5 h-3.5" />
                            すべて既読にする
                        </button>
                    </div>
                </div>

                {/* ── Notification feed ─────────────────────────────────────────── */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                    {pageData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-24 text-center px-4">
                            <BellDot className="w-10 h-10 text-slate-200 mb-4" />
                            <p className="text-slate-400 font-medium">該当するお知らせはありません</p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {pageData.map((item) => {
                                const badge = BADGE_CONFIG[item.type] ?? BADGE_CONFIG['announcement']
                                return (
                                    <li key={item.id}>
                                        <button
                                            onClick={() => toggleRead(item.id)}
                                            className={`w-full text-left group flex items-start gap-4 px-6 py-5 transition-colors duration-150 ${item.isRead
                                                ? 'hover:bg-slate-50'
                                                : 'hover:bg-indigo-50/40 bg-indigo-50/20'
                                                }`}
                                        >
                                            {/* Unread dot */}
                                            <div className="flex-shrink-0 mt-2.5 w-2 h-2">
                                                {!item.isRead && (
                                                    <span className="block w-2 h-2 rounded-full bg-indigo-500 shadow-sm shadow-indigo-300" />
                                                )}
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                {/* Top line: date + badge */}
                                                <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                                                    <span className="text-xs font-mono text-slate-400">
                                                        {item.date}&nbsp;&nbsp;{item.time}
                                                    </span>
                                                    <span
                                                        className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${badge.bg} ${badge.text}`}
                                                    >
                                                        {badge.label}
                                                    </span>
                                                </div>

                                                {/* Title */}
                                                <p
                                                    className={`text-sm leading-snug mb-1 ${item.isRead
                                                        ? 'font-medium text-slate-500'
                                                        : 'font-bold text-slate-900'
                                                        }`}
                                                >
                                                    {item.title}
                                                </p>

                                                {/* Description */}
                                                <p className="text-xs text-slate-400 leading-relaxed line-clamp-1">
                                                    {item.description}
                                                </p>
                                            </div>

                                            {/* Removed right action */}
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    )}

                    {/* ── Pagination ──────────────────────────────────────────────── */}
                    {totalPages > 1 && (
                        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-4">
                            <span className="text-xs text-slate-400 hidden sm:block">
                                {filtered.length} 件中 {(currentPage - 1) * ITEMS_PER_PAGE + 1}〜{Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} 件を表示
                            </span>

                            <div className="flex items-center gap-1 mx-auto sm:mx-0">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                >
                                    ‹ 前へ
                                </button>

                                {pageNumbers[0] > 1 && (
                                    <>
                                        <button onClick={() => setCurrentPage(1)} className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-100 transition-colors">1</button>
                                        {pageNumbers[0] > 2 && <span className="px-1 text-slate-300 text-sm">…</span>}
                                    </>
                                )}

                                {pageNumbers.map(p => (
                                    <button
                                        key={p}
                                        onClick={() => setCurrentPage(p)}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${p === currentPage
                                            ? 'bg-indigo-600 text-white shadow-sm'
                                            : 'text-slate-500 hover:bg-slate-100'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                ))}

                                {pageNumbers[pageNumbers.length - 1] < totalPages && (
                                    <>
                                        {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && <span className="px-1 text-slate-300 text-sm">…</span>}
                                        <button onClick={() => setCurrentPage(totalPages)} className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-100 transition-colors">{totalPages}</button>
                                    </>
                                )}

                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                >
                                    次へ ›
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Result count ─────────────────────────────────────────────── */}
                <p className="mt-4 text-center text-xs text-slate-400">
                    全 {filtered.length} 件のお知らせ
                </p>
            </div>
        </div>
    )
}
