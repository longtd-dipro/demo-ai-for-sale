'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MOCK_EVENTS, FEATURED_EVENT, CATEGORIES } from '@/lib/mock/events'
import { useAppDispatch } from '@/store'
import { setSelectedEvent } from '@/store/bookingSlice'
import Navbar from '@/components/event-booking/Navbar'
import HeroBanner from '@/components/event-booking/HeroBanner'
import EventCard from '@/components/event-booking/EventCard'

const TABS = ['すべてのイベント', 'セミナー', 'ワークショップ', '勉強会', 'オンライン']

export default function EventsPage() {
  const [selectedCats, setSelectedCats] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState(TABS[0])

  const toggleCat = (cat: string) =>
    setSelectedCats(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat])

  const filtered = selectedCats.length === 0 ? MOCK_EVENTS : MOCK_EVENTS.filter(e => selectedCats.includes(e.category))

  return (
    <main style={{ background: '#EEEAF5', minHeight: '100vh', fontFamily: 'var(--font-noto-sans-jp, sans-serif)' }}>
      <Navbar />
      <HeroBanner event={FEATURED_EVENT} />

      {/* Tab bar */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E5E7EB', padding: '0 40px', display: 'flex', gap: 40 }}>
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{ padding: '16px 0', border: 'none', borderBottom: activeTab === tab ? '3px solid #7C3AED' : '3px solid transparent', background: 'none', color: activeTab === tab ? '#7C3AED' : '#6B7280', fontSize: 14, fontWeight: activeTab === tab ? 600 : 400, cursor: 'pointer', whiteSpace: 'nowrap' }}>
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ padding: '24px 40px', display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24 }}>
        {/* Sidebar */}
        <div>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#1E1B4B', margin: '0 0 12px' }}>カテゴリ</p>
          <hr style={{ border: 'none', borderTop: '1px solid #E5E7EB', margin: '0 0 16px' }} />
          {CATEGORIES.map((cat, i) => (
            <label key={cat} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, cursor: 'pointer' }}>
              <div onClick={() => toggleCat(cat)}
                style={{ width: 16, height: 16, borderRadius: 4, border: selectedCats.includes(cat) ? 'none' : '1.5px solid #D1D5DB', background: selectedCats.includes(cat) ? '#7C3AED' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: 'pointer' }}>
                {selectedCats.includes(cat) && <span style={{ color: '#fff', fontSize: 10, fontWeight: 700 }}>✓</span>}
              </div>
              <span style={{ fontSize: 13, color: '#374151' }}>{cat}</span>
              <span style={{ fontSize: 12, color: '#9CA3AF', marginLeft: 'auto' }}>({[24,18,12,8,15,21,33][i]})</span>
            </label>
          ))}
        </div>

        {/* Card grid */}
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {filtered.map(ev => <EventCard key={ev.id} event={ev} />)}
          </div>

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40, paddingBottom: 48 }}>
            {[1,2,3,4,5].map(p => (
              <div key={p} style={{ width: 36, height: 36, borderRadius: 8, background: p === 1 ? '#7C3AED' : '#fff', border: p === 1 ? 'none' : '1px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', color: p === 1 ? '#fff' : '#6B7280', fontSize: 14, fontWeight: p === 1 ? 700 : 400, cursor: 'pointer' }}>
                {p}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
