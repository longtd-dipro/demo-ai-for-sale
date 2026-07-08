'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAppDispatch, useAppSelector } from '@/store'
import { setQuantity, setPaymentTiming, setPurchaseType, addParticipant, updateParticipant, confirmOrder, resetBooking } from '@/store/bookingSlice'
import QuantitySelector from '@/components/event-booking/QuantitySelector'
import SuccessPopup from '@/components/event-booking/SuccessPopup'

const DAYS = ['月', '火', '水', '木', '金', '土', '日']

export default function CheckoutPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { selectedEvent, quantity, paymentTiming, purchaseType, participants, showSuccessPopup } = useAppSelector(s => s.booking)
  const [ccTab, setCcTab] = useState<'cc' | 'bank'>('cc')
  const [groupOpen, setGroupOpen] = useState(false)

  const event = selectedEvent
  const total = event ? event.price * quantity : 0
  const fmt = (n: number) => `¥${n.toLocaleString()}`

  const handleClose = () => { dispatch(resetBooking()); router.push('/events') }

  const sectionCard = (children: React.ReactNode, style?: React.CSSProperties) => (
    <div style={{ background: '#fff', borderRadius: 12, padding: '20px 24px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', marginBottom: 12, ...style }}>{children}</div>
  )

  const stepBadge = (n: string) => (
    <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#7C3AED', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, marginRight: 10 }}>{n}</div>
  )

  return (
    <main style={{ background: '#EEEAF5', minHeight: '100vh', fontFamily: 'var(--font-noto-sans-jp, sans-serif)' }}>
      {/* Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', height: 60, display: 'flex', alignItems: 'center', padding: '0 40px' }}>
        <button onClick={() => router.back()} style={{ background: 'none', border: 'none', color: '#7C3AED', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>＜ 戻る</button>
        <span style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', fontSize: 18, fontWeight: 700, color: '#1E1B4B' }}>CHECKOUT</span>
        <span style={{ marginLeft: 'auto', fontSize: 18 }}>🛒  👤</span>
      </div>

      {/* Step indicator */}
      <div style={{ background: '#fff', borderBottom: '1px solid #F3F4F6', padding: '14px 0', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 0 }}>
        {['ログイン情報', '決済区分', '座席選択'].map((label, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: i === 0 ? '#7C3AED' : '#E5E7EB', color: i === 0 ? '#fff' : '#9CA3AF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>{i + 1}</div>
            <span style={{ marginLeft: 8, fontSize: 13, fontWeight: i === 0 ? 600 : 400, color: i === 0 ? '#7C3AED' : '#9CA3AF' }}>{['①', '②', '③'][i]} {label}</span>
            {i < 2 && <div style={{ width: 48, height: 2, background: '#E5E7EB', margin: '0 16px' }} />}
          </div>
        ))}
      </div>

      <div style={{ padding: '24px 40px', display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        {/* Left form */}
        <div>
          {/* ① Login */}
          {sectionCard(<>
            <p style={{ margin: '0 0 12px', fontWeight: 700, fontSize: 13, color: '#1E1B4B' }}>{stepBadge('①')}ログイン情報</p>
            <div style={{ background: '#F7F5FF', borderRadius: 8, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#1E1B4B' }}>山田 太郎</span>
              <span style={{ background: '#D1FAE5', color: '#059669', fontSize: 10, fontWeight: 500, padding: '3px 10px', borderRadius: 9999 }}>✓ 確認済み</span>
              <span style={{ marginLeft: 'auto', color: '#7C3AED', fontSize: 12, cursor: 'pointer' }}>変更する</span>
            </div>
          </>)}

          {/* ② Payment timing */}
          {sectionCard(<>
            <p style={{ margin: '0 0 12px', fontWeight: 700, fontSize: 13, color: '#1E1B4B' }}>{stepBadge('②')}決済区分</p>
            <div style={{ display: 'flex', gap: 32 }}>
              {(['now', 'later'] as const).map((v, i) => (
                <label key={v} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <div onClick={() => dispatch(setPaymentTiming(v))}
                    style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid #7C3AED`, background: paymentTiming === v ? '#7C3AED' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {paymentTiming === v && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
                  </div>
                  <span style={{ fontSize: 13, color: '#1E1B4B' }}>{i === 0 ? '今すぐ払う' : '後で払う'}</span>
                </label>
              ))}
            </div>
          </>)}

          {/* Order summary */}
          {event && sectionCard(<>
            <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#1E1B4B' }}>お申し込み内容</p>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ width: 60, height: 48, borderRadius: 8, background: `linear-gradient(to bottom, ${event.gradientStart}, ${event.gradientEnd})` }} />
              <div>
                <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 600, color: '#1E1B4B' }}>{event.title}</p>
                <p style={{ margin: 0, fontSize: 12, color: '#6B7280' }}>📅 {event.date} ・ グループ {quantity}名</p>
              </div>
            </div>
          </>)}

          {/* Group info accordion */}
          {sectionCard(<>
            <button onClick={() => setGroupOpen(!groupOpen)} style={{ width: '100%', background: 'none', border: 'none', display: 'flex', justifyContent: 'space-between', cursor: 'pointer', padding: 0 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#065F46' }}>▼  グループ情報 — 代表者: 山田 太郎 / {quantity}名</span>
              <span style={{ color: '#059669' }}>{groupOpen ? '∧' : '∨'}</span>
            </button>
          </>, { background: '#F0FDF4' })}

          {/* Purchase type */}
          {sectionCard(<>
            <p style={{ margin: '0 0 8px', fontSize: 13, fontWeight: 600, color: '#1E1B4B' }}>申し込みタイプ</p>
            <p style={{ margin: '0 0 12px', fontSize: 12, color: '#6B7280' }}>どのようにご購入しますか？</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {([['gift', '🎁  ギフトとして購入'], ['bundle', '🔗  付帯で申し込む']] as const).map(([v, label]) => (
                <button key={v} onClick={() => dispatch(setPurchaseType(v))}
                  style={{ height: 52, borderRadius: 10, border: purchaseType === v ? '2px solid #7C3AED' : '1.5px solid #E5E7EB', background: purchaseType === v ? '#F5F3FF' : '#fff', color: purchaseType === v ? '#7C3AED' : '#374151', fontSize: 13, fontWeight: purchaseType === v ? 600 : 400, cursor: 'pointer', textAlign: 'left', padding: '0 20px' }}>
                  {label}
                </button>
              ))}
            </div>
          </>)}

          {/* Quantity */}
          {sectionCard(<>
            <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#1E1B4B' }}>購入数</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <QuantitySelector value={quantity} onChange={n => dispatch(setQuantity(n))} />
              <span style={{ fontSize: 11, color: '#9CA3AF' }}>最小1名 / 最大50名 / 残り47名</span>
            </div>
          </>)}

          {/* Participant form */}
          {sectionCard(<>
            <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#1E1B4B' }}>参加者情報</p>
            <div style={{ display: 'grid', gridTemplateColumns: '160px 180px 130px 130px 120px', gap: 8, marginBottom: 8 }}>
              {['参加者名', 'メール', '電話番号', '会社名', '役職'].map(h => <span key={h} style={{ fontSize: 11, fontWeight: 500, color: '#6B7280' }}>{h}</span>)}
            </div>
            {participants.map((p, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '160px 180px 130px 130px 120px', gap: 8, marginBottom: 8 }}>
                {(['name', 'email', 'phone', 'company', 'role'] as const).map((f, fi) => (
                  <input key={f} value={p[f]} onChange={e => dispatch(updateParticipant({ index: i, field: f, value: e.target.value }))}
                    placeholder={['氏名', 'メール', '電話番号', '会社名', '役職'][fi]}
                    style={{ height: 36, borderRadius: 6, border: '1px solid #E5E7EB', padding: '0 10px', fontSize: 12, background: '#F9FAFB', outline: 'none', width: '100%' }} />
                ))}
              </div>
            ))}
            <button onClick={() => dispatch(addParticipant())} style={{ background: 'none', border: 'none', color: '#7C3AED', fontSize: 13, cursor: 'pointer', padding: 0 }}>＋ 参加者を追加</button>
          </>)}

          {/* ③ Seat */}
          {sectionCard(<>
            <p style={{ margin: '0 0 12px', fontWeight: 700, fontSize: 13, color: '#1E1B4B' }}>{stepBadge('③')}座席区分・座席選択</p>
            <div style={{ background: '#FFFBEB', borderRadius: 6, padding: '8px 12px', marginBottom: 12, fontSize: 11, color: '#D97706' }}>⚠  全てのチケットに関係ある場合のみ選んでください</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 16 }}>
              {['一般に販売', '個別に申し込む', 'まとめて申し込む'].map((l, i) => (
                <button key={l} style={{ height: 40, borderRadius: 8, border: i === 0 ? '2px solid #7C3AED' : '1.5px solid #E5E7EB', background: i === 0 ? '#F5F3FF' : '#fff', color: i === 0 ? '#7C3AED' : '#374151', fontSize: 13, cursor: 'pointer' }}>{l}</button>
              ))}
            </div>
            {/* Hall map */}
            <div style={{ background: 'linear-gradient(135deg, #7C3AED, #4C1D95)', borderRadius: 12, height: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ color: '#fff', fontSize: 18, fontWeight: 700 }}>メインホール</span>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>← ステージ →</span>
            </div>
            {/* Calendar grid */}
            <div style={{ background: '#F7F5FF', borderRadius: 10, padding: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6, marginBottom: 8 }}>
                {DAYS.map(d => <span key={d} style={{ fontSize: 11, fontWeight: 500, color: '#6B7280', textAlign: 'center' }}>{d}</span>)}
              </div>
              {[0, 1].map(row => (
                <div key={row} style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 6, marginBottom: 6 }}>
                  {DAYS.map((_, col) => {
                    const occ = (row === 0 && col < 2) || (row === 1 && col === 5)
                    return <div key={col} style={{ height: 28, borderRadius: 6, background: occ ? '#EDE9FF' : '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: occ ? '#9CA3AF' : '#fff' }}>{occ ? '予約済' : `A-${row+1}${col+1}`}</div>
                  })}
                </div>
              ))}
            </div>
          </>)}

          {/* Total + discount */}
          {sectionCard(<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 26, fontWeight: 700, color: '#1E1B4B' }}>{fmt(total)}</span>
            <span style={{ fontSize: 12, color: '#7C3AED', cursor: 'pointer' }}>ディスカウントコードを追加  ＋</span>
          </div>)}

          {/* Payment method */}
          {sectionCard(<>
            <p style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 600, color: '#1E1B4B' }}>支払い方法</p>
            <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid #E5E7EB', marginBottom: 16 }}>
              {(['cc', 'bank'] as const).map((t, i) => (
                <button key={t} onClick={() => setCcTab(t)}
                  style={{ padding: '10px 24px', border: 'none', borderBottom: ccTab === t ? '2px solid #7C3AED' : '2px solid transparent', background: ccTab === t ? '#F5F3FF' : '#fff', color: ccTab === t ? '#7C3AED' : '#6B7280', fontSize: 14, fontWeight: ccTab === t ? 600 : 400, cursor: 'pointer' }}>
                  {i === 0 ? '💳  クレジットカード' : '🏦  銀行振込'}
                </button>
              ))}
            </div>
            {ccTab === 'cc' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <input placeholder="0000 0000 0000 0000" style={{ height: 44, border: '1px solid #E5E7EB', borderRadius: 8, padding: '0 12px', fontSize: 14, background: '#F9FAFB', outline: 'none' }} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                  <input placeholder="MM / YY" style={{ height: 44, border: '1px solid #E5E7EB', borderRadius: 8, padding: '0 12px', fontSize: 14, background: '#F9FAFB', outline: 'none' }} />
                  <input placeholder="CVV" style={{ height: 44, border: '1px solid #E5E7EB', borderRadius: 8, padding: '0 12px', fontSize: 14, background: '#F9FAFB', outline: 'none' }} />
                  <input placeholder="TARO YAMADA" style={{ height: 44, border: '1px solid #E5E7EB', borderRadius: 8, padding: '0 12px', fontSize: 14, background: '#F9FAFB', outline: 'none' }} />
                </div>
              </div>
            )}
            {ccTab === 'bank' && <p style={{ color: '#6B7280', fontSize: 13 }}>銀行振込の詳細はご注文確認メールにてお送りします。</p>}
          </>)}
        </div>

        {/* Right sticky summary panel */}
        <div style={{ position: 'sticky', top: 24, background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 8px 32px rgba(76,29,149,0.12)' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 15, fontWeight: 700, color: '#1E1B4B' }}>ご注文内容</h3>
          {[{ l: `小計 (${quantity}名)`, v: fmt(total) }, { l: '割引', v: '−¥0' }].map(r => (
            <div key={r.l} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 13, color: '#6B7280' }}>{r.l}</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#1E1B4B' }}>{r.v}</span>
            </div>
          ))}
          <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', margin: '12px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
            <span style={{ fontSize: 13, color: '#6B7280' }}>合計金額</span>
            <span style={{ fontSize: 24, fontWeight: 700, color: '#DC2626' }}>{fmt(total)}</span>
          </div>
          <input placeholder="コードを入力" style={{ width: '100%', height: 40, border: '1px solid #DDD6FE', borderRadius: 8, padding: '0 12px', background: '#F7F5FF', fontSize: 13, outline: 'none', marginBottom: 12, boxSizing: 'border-box' }} />
          <button onClick={() => dispatch(confirmOrder())}
            style={{ width: '100%', height: 52, background: '#7C3AED', border: 'none', borderRadius: 10, color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer', marginBottom: 10 }}>
            注文を確定する
          </button>
          <p style={{ textAlign: 'center', fontSize: 11, color: '#7C3AED', margin: '0 0 10px', cursor: 'pointer' }}>カートに直接 / セミナー一覧に戻る</p>
          <div style={{ background: '#FFFBEB', borderRadius: 6, padding: '8px 10px', fontSize: 10, color: '#D97706' }}>⚠  返金・キャンセルポリシーをご確認ください</div>
        </div>
      </div>

      {showSuccessPopup && event && (
        <SuccessPopup event={event} quantity={quantity} onClose={handleClose} />
      )}
    </main>
  )
}
