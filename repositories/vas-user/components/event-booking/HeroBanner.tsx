'use client'
import { useRouter } from 'next/navigation'
import { Event } from '@/lib/mock/events'

export default function HeroBanner({ event }: { event: Event }) {
  const router = useRouter()
  return (
    <div style={{ background: 'linear-gradient(to right, #1A0A3D 0%, #0D0523 55%, #050210 100%)', minHeight: 288, padding: '40px 80px', display: 'flex', alignItems: 'center', gap: 40 }}>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'inline-block', background: 'rgba(236,72,153,0.25)', borderRadius: 9999, padding: '4px 14px', color: '#F9A8D4', fontSize: 11, fontWeight: 500, marginBottom: 20 }}>
          ✦  おすすめイベント
        </div>
        <h1 style={{ color: '#fff', fontSize: 36, fontWeight: 900, margin: '0 0 12px', lineHeight: 1.2 }}>{event.title}</h1>
        <p style={{ color: '#C4B5E6', fontSize: 15, margin: '0 0 10px' }}>株式投資の基礎から実践まで、プロが徹底解説するセミナー</p>
        <p style={{ color: '#F9A8D4', fontSize: 15, fontWeight: 600, margin: '0 0 20px' }}>今すぐ ¥{event.price.toLocaleString()}</p>
        <button
          onClick={() => router.push(`/events/${event.id}`)}
          style={{ background: '#7C3AED', color: '#fff', border: 'none', borderRadius: 8, padding: '12px 28px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
        >
          今すぐ申し込む →
        </button>
      </div>
      <div style={{ width: 480, height: 240, background: 'rgba(255,255,255,0.06)', borderRadius: 12, display: 'flex', alignItems: 'flex-end', padding: 16, gap: 6, overflow: 'hidden', flexShrink: 0 }}>
        {[55,88,42,112,62,132,72,98,52,140,82,64,102,76].map((h, i) => (
          <div key={i} style={{ flex: 1, height: h, background: i % 3 !== 1 ? 'rgba(34,197,94,0.85)' : 'rgba(239,68,68,0.85)', borderRadius: 3 }} />
        ))}
      </div>
    </div>
  )
}
