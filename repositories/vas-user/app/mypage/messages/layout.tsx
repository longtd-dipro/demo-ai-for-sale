'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Plus, Search, MessageSquare } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CURRENT_USER } from '@/lib/coaching-booking-data'
import {
  getThreadsForMember,
  getAllAdvisors,
  ThreadSummary,
} from '@/lib/messages-data'

export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [modalOpen, setModalOpen] = useState(false)
  const [modalSearch, setModalSearch] = useState('')

  const threads = getThreadsForMember(CURRENT_USER.id)
  
  const directThreads = threads.filter(t => t.type === 'direct')
  const groupThreads = threads.filter(t => t.type === 'group')

  const allAdvisors = useMemo(() => getAllAdvisors(), [])
  const filteredAdvisors = useMemo(() => {
    if (!modalSearch.trim()) return allAdvisors
    const q = modalSearch.trim().toLowerCase()
    return allAdvisors.filter(
      (a) => a.name.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)
    )
  }, [allAdvisors, modalSearch])

  const handleStartWithAdvisor = (advisorId: string) => {
    setModalOpen(false)
    router.push(`/mypage/messages/direct_${advisorId}`)
  }

  const getChatUrl = (t: ThreadSummary) => {
    return `/mypage/messages/${t.type}_${t.id}`
  }

  const isThreadActive = (url: string) =>
    pathname === url || pathname.startsWith(`${url}/`)

  return (
    <div className="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden bg-white md:flex-row">
      {/* Sidebar */}
      <div className="flex h-[min(42vh,320px)] w-full shrink-0 flex-col border-b border-slate-200 bg-slate-50/50 md:h-auto md:max-h-none md:w-[min(288px,40vw)] md:min-w-[240px] md:max-w-[320px] md:flex-shrink-0 md:border-b-0 md:border-r">
        {/* Sidebar Header */}
        <div className="p-4 flex items-center justify-between border-b border-slate-100">
          <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-600" />
            チャット
          </h2>
        </div>

        {/* New Chat Button */}
        <div className="p-4">
          <Button
            onClick={() => setModalOpen(true)}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-full flex items-center gap-2 font-medium shadow-sm transition-all hover:shadow"
          >
            <Plus className="w-4 h-4" />
            新しいチャット
          </Button>
        </div>

        {/* Thread Lists */}
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-2 pb-4 sm:px-3">
          {/* Direct Messages */}
          <div>
            <div className="px-2 mb-2 text-xs font-bold text-slate-500 flex items-center justify-between">
              <span>ダイレクトメッセージ</span>
              <span className="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full text-[10px]">{directThreads.length}</span>
            </div>
            <div className="space-y-0.5">
              {directThreads.map(t => {
                const url = getChatUrl(t)
                const isActive = isThreadActive(url)
                return (
                  <Link
                    key={t.id}
                    href={url}
                    className={cn(
                      "flex min-h-[3.25rem] items-start gap-2 rounded-lg px-2 py-2 transition-colors sm:gap-3",
                      isActive ? "bg-emerald-100/50 text-emerald-900" : "text-slate-700 hover:bg-slate-100"
                    )}
                  >
                    <div className="relative shrink-0 pt-0.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm sm:h-8 sm:w-8">
                        {t.profile.avatar}
                      </div>
                      <span className="absolute bottom-0 right-[-2px] h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={cn("line-clamp-2 text-sm leading-snug break-words", isActive ? "font-semibold text-emerald-900" : "font-medium")}>
                        {t.profile.name}
                      </p>
                      {t.last_message && (
                        <p className={cn("mt-0.5 line-clamp-2 text-[11px] leading-snug break-words", isActive ? "text-emerald-700/80" : "text-slate-500")}>
                          {t.last_message}
                        </p>
                      )}
                    </div>
                    {t.unread_count > 0 && (
                      <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                        {t.unread_count}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Group Chats */}
          <div>
            <div className="px-2 mb-2 text-xs font-bold text-slate-500 flex items-center justify-between">
              <span>スペース</span>
              <span className="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full text-[10px]">{groupThreads.length}</span>
            </div>
            <div className="space-y-0.5">
              {groupThreads.map(t => {
                const url = getChatUrl(t)
                const isActive = isThreadActive(url)
                return (
                  <Link
                    key={t.id}
                    href={url}
                    className={cn(
                      "flex min-h-[3.25rem] items-start gap-2 rounded-lg px-2 py-2 transition-colors sm:gap-3",
                      isActive ? "bg-emerald-100/50 text-emerald-900" : "text-slate-700 hover:bg-slate-100"
                    )}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-200/50 bg-indigo-100 text-sm text-indigo-600 sm:h-8 sm:w-8">
                      {t.profile.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className={cn("line-clamp-2 text-sm leading-snug break-words", isActive ? "font-semibold text-emerald-900" : "font-medium")}>
                        {t.profile.name}
                      </p>
                      {t.last_message && (
                        <p className={cn("mt-0.5 line-clamp-2 text-[11px] leading-snug break-words", isActive ? "text-emerald-700/80" : "text-slate-500")}>
                          {t.last_message}
                        </p>
                      )}
                    </div>
                    {t.unread_count > 0 && (
                      <span className="bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0">
                        {t.unread_count}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
        {children}
      </div>

      {/* Modal: New Chat */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>アドバイザーを選択</DialogTitle>
          </DialogHeader>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="検索..."
              value={modalSearch}
              onChange={(e) => setModalSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="max-h-[280px] overflow-y-auto space-y-1 pr-1">
            {filteredAdvisors.map((advisor) => (
              <button
                key={advisor.id}
                type="button"
                onClick={() => handleStartWithAdvisor(advisor.id)}
                className={cn(
                  'w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors',
                  'hover:bg-slate-100 border border-transparent hover:border-slate-200'
                )}
              >
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-lg shrink-0">
                  {advisor.avatar}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900 truncate">{advisor.name}</p>
                  <p className="text-xs text-slate-500 truncate">{advisor.role}</p>
                </div>
                <span className="text-sm text-emerald-600 font-medium whitespace-nowrap">メッセージ開始</span>
              </button>
            ))}
            {filteredAdvisors.length === 0 && (
              <p className="text-sm text-slate-500 py-4 text-center">該当するアドバイザーがいません</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
