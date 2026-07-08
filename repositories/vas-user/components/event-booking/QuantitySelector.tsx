'use client'
interface Props { value: number; min?: number; max?: number; onChange: (n: number) => void }

export default function QuantitySelector({ value, min = 1, max = 50, onChange }: Props) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <button onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}
        style={{ width: 36, height: 36, borderRadius: 8, border: 'none', background: value <= min ? '#F3F4F6' : '#EDE9FF', color: value <= min ? '#9CA3AF' : '#7C3AED', fontSize: 20, cursor: value <= min ? 'not-allowed' : 'pointer', fontWeight: 700 }}>
        −
      </button>
      <span style={{ fontSize: 22, fontWeight: 700, color: '#1E1B4B', minWidth: 32, textAlign: 'center' }}>{value}</span>
      <button onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}
        style={{ width: 36, height: 36, borderRadius: 8, border: 'none', background: value >= max ? '#F3F4F6' : '#7C3AED', color: '#fff', fontSize: 20, cursor: value >= max ? 'not-allowed' : 'pointer', fontWeight: 700 }}>
        ＋
      </button>
    </div>
  )
}
