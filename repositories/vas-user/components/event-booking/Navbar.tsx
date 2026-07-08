'use client'
import Link from 'next/link'

export default function Navbar() {
  return (
    <nav style={{ background: '#0B0118', height: 64, display: 'flex', alignItems: 'center', padding: '0 40px', position: 'sticky', top: 0, zIndex: 50 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #EC4899, #7C3AED)', flexShrink: 0 }} />
        <span style={{ color: '#fff', fontWeight: 700, fontSize: 18 }}>Hapaniss</span>
      </div>
      <div style={{ display: 'flex', gap: 32, marginLeft: 48 }}>
        {['セミナー', 'ワークショップ', '勉強会', 'オンライン'].map(l => (
          <Link key={l} href="/events" style={{ color: '#C4B5E6', fontSize: 14, textDecoration: 'none' }}>{l}</Link>
        ))}
      </div>
      <div style={{ marginLeft: 'auto', width: 36, height: 36, borderRadius: '50%', background: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 15 }}>U</div>
    </nav>
  )
}
