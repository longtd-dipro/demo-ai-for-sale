'use client'

import React, { useMemo } from 'react'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, Video, Calendar, Clock, ChevronRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  upcomingOnlineEvents,
  archiveOnlineEvents,
  shouldDisplayEvent,
  getEventStatus,
  shouldShowArchiveButton,
  formatArchivePeriod,
  type OnlineEventRegistration
} from '@/lib/online-events-data'

const categoryColors: Record<string, string> = {
  'VAS': 'from-cyan-500 to-blue-600',
  '投資': 'from-emerald-500 to-teal-600',
  'IVP': 'from-violet-500 to-purple-600',
  'default': 'from-blue-500 to-indigo-600'
}

function getEventCategory(title: string): string {
  if (title.includes('VAS')) return 'VAS'
  if (title.includes('投資')) return '投資'
  if (title.includes('IVP')) return 'IVP'
  return 'default'
}

function ArchiveEventCard({ event }: { event: OnlineEventRegistration }) {
  const status = getEventStatus(event)
  const showArchive = shouldShowArchiveButton(event)
  const category = getEventCategory(event.eventName)
  const categoryGradient = categoryColors[category]

  const handleArchiveAccess = () => {
    window.open(event.archiveUrl, '_blank', 'noopener,noreferrer')
  }

  if (!showArchive) return null

  return (
    <Card className="overflow-hidden border-slate-200 shadow-md hover:shadow-lg transition-all">
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-0">
        <div className="relative aspect-[16/9] lg:aspect-auto lg:h-full min-h-[180px]">
          <div className={cn("absolute inset-0 bg-gradient-to-br", categoryGradient)}>
            <div className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
              }}
            />
          </div>
          <div className="relative h-full flex flex-col items-center justify-center p-6">
            <div className="text-6xl mb-3">🎬</div>
            <Badge className="bg-white/90 text-slate-900 backdrop-blur-sm text-xs font-bold">
              {event.eventType}
            </Badge>
          </div>
          <div className="absolute top-3 left-3">
            <Badge className={cn("font-bold text-white", status.color)}>
              {status.label}
            </Badge>
          </div>
        </div>

        <CardContent className="p-6 flex flex-col justify-between">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-slate-900 mb-3 leading-tight">
              {event.eventName}
            </h3>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Calendar className="h-4 w-4 text-blue-600 flex-shrink-0" />
                <span className="font-medium">
                  {event.eventDate} ({new Date(event.eventDate).toLocaleDateString('ja-JP', { weekday: 'short' })})
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Clock className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                <span>{event.eventStartTime} 〜 {event.eventEndTime} (JST)</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <Button
                onClick={handleArchiveAccess}
                disabled={status.type === 'expired'}
                className={cn(
                  "w-full h-12 font-bold gap-2",
                  status.type === 'expired'
                    ? "bg-slate-300 cursor-not-allowed"
                    : "bg-purple-600 hover:bg-purple-700 text-white"
                )}
              >
                <Video className="h-5 w-5" />
                {status.type === 'expired' ? '配信期間終了' : 'アーカイブ配信を視聴'}
                {status.type !== 'expired' && <ExternalLink className="h-4 w-4 ml-auto" />}
              </Button>
              <div className="mt-2 text-xs text-slate-600 bg-purple-50 p-2 rounded border border-purple-200">
                <p className="font-semibold text-purple-900 mb-1">アーカイブ配信期間：</p>
                <p className="font-mono">{formatArchivePeriod(event)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  )
}

export default function ArchiveEventsPage() {
  const archiveEvents = useMemo(() => {
    const combined = [...upcomingOnlineEvents, ...archiveOnlineEvents]
    return combined.filter((e) => shouldDisplayEvent(e) && shouldShowArchiveButton(e))
  }, [])

  const sortedEvents = useMemo(() => {
    return [...archiveEvents].sort((a, b) => {
      const statusA = getEventStatus(a)
      const statusB = getEventStatus(b)
      if (statusA.type === 'expired' && statusB.type !== 'expired') return 1
      if (statusA.type !== 'expired' && statusB.type === 'expired') return -1
      return new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime()
    })
  }, [archiveEvents])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50 pb-24">
      <div className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
        <div className="px-4 py-4 max-w-6xl mx-auto">
          <Link href="/mypage/ivp" className="inline-flex items-center text-sm text-slate-500 hover:text-purple-600 transition-colors font-medium mb-3">
            <ArrowLeft className="w-4 h-4 mr-1" />
            マイページに戻る
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">見逃し配信</h1>
          <p className="text-sm text-slate-600">
            アーカイブ配信を視聴できるイベント一覧。
            <Link href="/mypage/events-tabs" className="text-purple-600 hover:text-purple-800 font-medium hover:underline mx-1">
              申込み履歴
            </Link>
            よりご確認ください。
          </p>
        </div>
      </div>

      <div className="p-4 md:p-6 max-w-6xl mx-auto">
        {sortedEvents.length === 0 ? (
          <Card className="border-slate-200 shadow-lg">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Video className="h-10 w-10 text-slate-400" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">
                視聴可能な見逃し配信はありません
              </h2>
              <p className="text-slate-600 mb-6">
                アーカイブ配信が利用可能なイベントはここに表示されます
              </p>
              <Button asChild className="bg-purple-600 hover:bg-purple-700">
                <Link href="/mypage/online-events">
                  セミナーオンライン受講を見る
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {sortedEvents.map((event) => (
              <ArchiveEventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
