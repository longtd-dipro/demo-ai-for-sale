'use client'
import Link from 'next/link'
import { useAppDispatch } from '@/store'
import { setSelectedEvent } from '@/store/bookingSlice'
import { Event } from '@/lib/mock/events'

export default function EventCard({ event }: { event: Event }) {
  const dispatch = useAppDispatch()
  const fmt = (n: number) => `¥${n.toLocaleString()}`

  return (
    <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.08)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Thumbnail */}
      <div style={{ background: `linear-gradient(to bottom, ${event.gradientStart}, ${event.gradientEnd})`, height: 180, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14, fontWeight: 500 }}>{event.category}</span>
        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
          {event.isGroup && <span style={{ background: 'rgba(109,40,217,0.88)', color: '#fff', fontSize: 10, fontWeight: 500, padding: '3px 10px', borderRadius: 9999 }}>グループ申し込み</span>}
          {event.isOnline && <span style={{ background: 'rgba(5,150,105,0.88)', color: '#fff', fontSize: 10, fontWeight: 500, padding: '3px 10px', borderRadius: 9999 }}>オンライン</span>}
        </div>
      </div>
      {/* Body */}
      <div style={{ padding: '14px 14px 14px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ background: '#EDE9FF', color: '#8770FF', fontSize: 11, fontWeight: 500, padding: '3px 10px', borderRadius: 9999, alignSelf: 'flex-start' }}>{event.category}</span>
        <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#1E1B4B', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{event.title}</p>
        <span style={{ color: '#6B7280', fontSize: 12 }}>📅 {event.date}</span>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: '#FBBF24', fontSize: 13 }}>{'★'.repeat(event.rating)}{'☆'.repeat(5 - event.rating)}</span>
          <span style={{ color: '#8770FF', fontSize: 14, fontWeight: 700 }}>{fmt(event.price)}</span>
        </div>
        <Link
          href={`/events/${event.id}`}
          onClick={() => dispatch(setSelectedEvent(event))}
          style={{ background: '#8770FF', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 0', fontSize: 13, fontWeight: 600, cursor: 'pointer', width: '100%', marginTop: 4, textAlign: 'center', textDecoration: 'none', display: 'block' }}
        >
          詳細を見る
        </Link>
      </div>
    </div>
  )
}
