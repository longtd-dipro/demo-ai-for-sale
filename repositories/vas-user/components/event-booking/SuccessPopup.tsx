'use client'
import Link from 'next/link'
import { Event } from '@/lib/mock/events'

interface Props { event: Event; quantity: number; onClose: () => void }

const BRAND_GRADIENT = 'linear-gradient(137.55deg, #8770FF 6.17%, #A770FF 48.25%, #FF7EDA 93.83%)'
const BRAND_GRADIENT_H = 'linear-gradient(to right, #8770FF, #FF7EDA)'
const BRAND_GRADIENT_V = 'linear-gradient(180deg, #8770FF, #FF7EDA)'

export default function SuccessPopup({ event, quantity, onClose }: Props) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(30,27,75,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: 20, width: 480, padding: '40px 40px 40px', boxShadow: '0 24px 64px rgba(30,27,75,0.28)', position: 'relative', overflow: 'hidden' }}>
        {/* Top gradient strip */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 6, background: BRAND_GRADIENT_H }} />
        {/* Close */}
        <Link href="/events" onClick={onClose} aria-label="閉じる" style={{ position: 'absolute', top: 16, right: 16, width: 28, height: 28, borderRadius: '50%', background: '#F3F4F6', border: 'none', color: '#9CA3AF', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>×</Link>
        {/* Check circle */}
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: BRAND_GRADIENT_V, margin: '20px auto 0', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(135,112,255,0.35)' }}>
          <span style={{ color: '#fff', fontSize: 36, fontWeight: 700, lineHeight: 1 }}>✓</span>
        </div>
        {/* Messages */}
        <h2 style={{ textAlign: 'center', fontSize: 22, fontWeight: 700, color: '#1E1B4B', margin: '20px 0 8px' }}>ご予約が完了しました！</h2>
        <p style={{ textAlign: 'center', fontSize: 13, color: '#6B7280', margin: '0 0 20px' }}>ご登録のメールアドレスに確認メールをお送りしました。</p>
        {/* Event tag */}
        <div style={{ background: '#F5F3FF', borderRadius: 10, padding: '11px 16px', marginBottom: 16, fontSize: 12, fontWeight: 500, color: '#4C1D95' }}>
          📅 {event.title} ・ {quantity}名
        </div>
        {/* Back button */}
        <Link href="/events" onClick={onClose} style={{ width: '100%', height: 52, background: BRAND_GRADIENT, color: '#fff', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxShadow: '0 8px 13px rgba(135,112,255,0.4)' }}>
          一覧に戻る
        </Link>
      </div>
    </div>
  )
}
