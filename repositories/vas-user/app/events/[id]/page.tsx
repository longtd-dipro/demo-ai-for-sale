'use client'
import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { MOCK_EVENTS } from '@/lib/mock/events'
import { useAppDispatch, useAppSelector } from '@/store'
import { setSelectedEvent, setQuantity, setRegistrationType } from '@/store/bookingSlice'
import Navbar from '@/components/event-booking/Navbar'
import QuantitySelector from '@/components/event-booking/QuantitySelector'

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const dispatch = useAppDispatch()
  const event = MOCK_EVENTS.find(e => e.id === id)
  const quantity = useAppSelector(s => s.booking.quantity)
  const regType = useAppSelector(s => s.booking.registrationType)
  const [notesOpen, setNotesOpen] = useState(false)

  if (!event) return <div style={{ padding: 40 }}>イベントが見つかりません</div>

  const fmt = (n: number) => `¥${n.toLocaleString()}`

  const handleBookNow = () => {
    dispatch(setSelectedEvent(event))
    router.push('/checkout')
  }

  return (
    <main style={{ background: '#EEEAF5', minHeight: '100vh', fontFamily: 'var(--font-noto-sans-jp, sans-serif)' }}>
      {/* Top nav */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', height: 56, display: 'flex', alignItems: 'center', padding: '0 40px', gap: 20 }}>
        <button onClick={() => router.push('/events')} style={{ background: 'none', border: 'none', color: '#7C3AED', fontSize: 14, cursor: 'pointer' }}>＜  セミナー詳細に戻る</button>
        <span style={{ fontSize: 13, color: '#6B7280', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{event.title}</span>
        <div style={{ width: 36, height: 36, background: '#F5F3FF', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🛒</div>
      </div>

      <div style={{ padding: '32px 40px', display: 'grid', gridTemplateColumns: '1fr 340px', gap: 40, alignItems: 'start' }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Event header card */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'grid', gridTemplateColumns: '200px 1fr', gap: 24 }}>
            <div style={{ background: `linear-gradient(to bottom, ${event.gradientStart}, ${event.gradientEnd})`, borderRadius: 8, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 14 }}>{event.category}</span>
            </div>
            <div>
              <span style={{ background: '#FFF3E0', color: '#D97706', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 9999 }}>有料</span>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1E1B4B', margin: '12px 0 8px', lineHeight: 1.3 }}>{event.title}</h1>
              <p style={{ fontSize: 13, color: '#6B7280', margin: '0 0 16px' }}>実際の事例を使った実践的なワークショップです。</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
                {[`📅 ${event.date}`, `⏰ ${event.timeStart}〜${event.timeEnd}（${event.duration}）`, `📍 ${event.venue}`, `👥 定員 ${event.capacity}名`].map(m => (
                  <span key={m} style={{ fontSize: 12, color: '#6B7280' }}>{m}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Instructor */}
          <div style={{ background: '#fff', borderRadius: 12, padding: '20px 24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, #4C1D95, #6D28D9)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 24, fontWeight: 700 }}>
              {event.instructor.name[0]}
            </div>
            <div>
              <p style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 700, color: '#1E1B4B' }}>{event.instructor.name}</p>
              <p style={{ margin: '0 0 8px', fontSize: 12, fontWeight: 500, color: '#7C3AED' }}>{event.instructor.title}</p>
              <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>{event.instructor.bio}</p>
            </div>
          </div>

          {/* Curriculum */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1E1B4B', margin: '0 0 20px' }}>カリキュラム／アジェンダ</h3>
            {(event.curriculum.length > 0 ? event.curriculum : [
              { time: '13:00〜', title: 'イントロダクションと本コースのゴール', desc: 'オリエンテーション・学習目標設定' },
              { time: '14:30〜', title: '基礎理論の徹底解説', desc: 'キャッシュフロー計算書の読み方' },
              { time: '15:30〜', title: '実践ワークショップ', desc: '実財務データを使ったグループ演習' },
              { time: '16:30〜', title: 'Q&Aセッションと総括', desc: '質疑応答・まとめ・次ステップ' },
            ]).map((item, i, arr) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '24px 80px 1fr', gap: 12, marginBottom: i < arr.length - 1 ? 0 : 0 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#7C3AED', marginTop: 4 }} />
                  {i < arr.length - 1 && <div style={{ width: 2, height: 52, background: '#DDD6FE' }} />}
                </div>
                <span style={{ fontSize: 12, fontWeight: 500, color: '#7C3AED', paddingTop: 2 }}>{item.time}</span>
                <div style={{ paddingBottom: i < arr.length - 1 ? 8 : 0 }}>
                  <p style={{ margin: '0 0 2px', fontSize: 13, fontWeight: 600, color: '#1E1B4B' }}>{item.title}</p>
                  <p style={{ margin: 0, fontSize: 11, color: '#6B7280' }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Notes accordion */}
          <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: 12, overflow: 'hidden' }}>
            <button onClick={() => setNotesOpen(!notesOpen)} style={{ width: '100%', padding: '20px 24px', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>⚠  受講に関する注意事項</span>
              <span style={{ color: '#9CA3AF', fontSize: 14 }}>{notesOpen ? '∧' : '∨'}</span>
            </button>
            {notesOpen && (
              <div style={{ padding: '0 24px 20px', fontSize: 13, color: '#6B7280', lineHeight: 1.7 }}>
                <p>・キャンセルポリシー: 開催3日前まで全額返金</p>
                <p>・持参物: ノートPC（推奨）</p>
                <p>・オンライン受講: Zoom使用</p>
              </div>
            )}
          </div>
        </div>

        {/* Right sidebar sticky */}
        <div style={{ position: 'sticky', top: 24 }}>
          <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 8px 32px rgba(76,29,149,0.12)', overflow: 'hidden' }}>
            {/* Tabs */}
            <div style={{ background: '#F5F3FF', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
              {(['individual', 'group'] as const).map((type, i) => (
                <button key={type} onClick={() => dispatch(setRegistrationType(type))}
                  style={{ padding: '14px 0', border: 'none', background: regType === type ? '#7C3AED' : 'transparent', color: regType === type ? '#fff' : '#7C3AED', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                  {i === 0 ? '個人申し込み' : 'グループ申し込み'}
                </button>
              ))}
            </div>
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Dropdown static */}
              <div style={{ border: '1px solid #DDD6FE', borderRadius: 8, padding: '10px 12px', background: '#F7F5FF', fontSize: 13, color: '#374151' }}>通常申し込み  ∨</div>
              {/* Quantity */}
              <div>
                <p style={{ fontSize: 12, fontWeight: 500, color: '#6B7280', margin: '0 0 8px' }}>参加人数</p>
                <QuantitySelector value={quantity} onChange={n => dispatch(setQuantity(n))} />
              </div>
              {/* Price */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 28, fontWeight: 700, color: '#1E1B4B' }}>{fmt(event.price)}</span>
                <span style={{ fontSize: 13, color: '#6B7280' }}>/ 1名</span>
              </div>
              {/* Buttons */}
              <button style={{ width: '100%', height: 44, background: '#fff', border: '1.5px solid #7C3AED', borderRadius: 8, color: '#7C3AED', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>カートに追加</button>
              <button onClick={handleBookNow} style={{ width: '100%', height: 48, background: '#7C3AED', border: 'none', borderRadius: 8, color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>今すぐ予約する</button>
              <p style={{ margin: 0, fontSize: 11, color: '#059669', textAlign: 'center' }}>✅  安全なオンライン決済を保証しています</p>
              <p style={{ margin: 0, fontSize: 11, color: '#7C3AED', textAlign: 'center' }}>カートに直接  |  セミナー一覧に戻る</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
