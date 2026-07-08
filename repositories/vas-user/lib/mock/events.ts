export type CurriculumItem = { time: string; title: string; desc: string }

export type Event = {
  id: string
  title: string
  category: string
  date: string
  timeStart: string
  timeEnd: string
  duration: string
  venue: string
  capacity: number
  price: number
  rating: number
  isGroup: boolean
  isOnline: boolean
  instructor: { name: string; title: string; bio: string }
  curriculum: CurriculumItem[]
  gradientStart: string
  gradientEnd: string
}

export const MOCK_EVENTS: Event[] = [
  {
    id: '1',
    title: 'キャッシュフロー最適化ワークショップ',
    category: '投資',
    date: '2026-09-15',
    timeStart: '13:00', timeEnd: '17:00', duration: '4時間',
    venue: '東京ビジネスセンター', capacity: 50,
    price: 80000, rating: 4,
    isGroup: true, isOnline: false,
    instructor: { name: '田中 太郎', title: 'CFOコンサルタント / 元上場企業財務部長', bio: '20年以上のキャリアを持つ財務専門家。上場企業でCFOを務めた後、中小企業を幅広く支援。' },
    curriculum: [
      { time: '13:00〜', title: 'イントロダクションと本コースのゴール', desc: 'オリエンテーション・学習目標設定' },
      { time: '14:30〜', title: '基礎理論の徹底解説', desc: 'キャッシュフロー計算書の読み方・分析手法' },
      { time: '15:30〜', title: '実践ワークショップ', desc: '実財務データを使ったグループ演習' },
      { time: '16:30〜', title: 'Q&Aセッションと総括', desc: '質疑応答・まとめ・次ステップのご案内' },
    ],
    gradientStart: '#1E1B4B', gradientEnd: '#312E81',
  },
  { id: '2', title: 'デジタルマーケティング実践講座', category: 'マーケティング', date: '2026-09-20', timeStart: '10:00', timeEnd: '16:00', duration: '6時間', venue: 'オンライン', capacity: 100, price: 25000, rating: 4, isGroup: false, isOnline: true, instructor: { name: '鈴木 花子', title: 'マーケティングディレクター', bio: 'SNS戦略の専門家。国内外100社以上を支援。' }, curriculum: [], gradientStart: '#0C4A6E', gradientEnd: '#0E7490' },
  { id: '3', title: 'リーダーシップ強化セミナー', category: 'リーダーシップ', date: '2026-09-22', timeStart: '09:00', timeEnd: '17:00', duration: '8時間', venue: '大阪ビジネスホール', capacity: 30, price: 45000, rating: 5, isGroup: true, isOnline: false, instructor: { name: '佐藤 次郎', title: '組織開発コンサルタント', bio: '上場企業の組織変革を支援。' }, curriculum: [], gradientStart: '#1F2937', gradientEnd: '#374151' },
  { id: '4', title: 'SNSブランディング戦略講座', category: 'マーケティング', date: '2026-10-01', timeStart: '13:00', timeEnd: '17:00', duration: '4時間', venue: 'オンライン', capacity: 80, price: 18000, rating: 4, isGroup: false, isOnline: true, instructor: { name: '山本 美咲', title: 'SNSマーケター', bio: 'インフルエンサーマーケティングの第一人者。' }, curriculum: [], gradientStart: '#0C4A6E', gradientEnd: '#0E7490' },
  { id: '5', title: '株式投資ポートフォリオ管理', category: '投資', date: '2026-10-05', timeStart: '14:00', timeEnd: '17:00', duration: '3時間', venue: '東京証券会館', capacity: 40, price: 35000, rating: 4, isGroup: false, isOnline: false, instructor: { name: '高橋 健一', title: 'ファンドマネージャー', bio: '20年以上の株式運用経験を持つ投資専門家。' }, curriculum: [], gradientStart: '#1E1B4B', gradientEnd: '#312E81' },
  { id: '6', title: '野外サバイバルスキル体験会', category: 'アウトドア', date: '2026-10-10', timeStart: '09:00', timeEnd: '17:00', duration: '8時間', venue: '奥多摩自然公園', capacity: 20, price: 12000, rating: 5, isGroup: true, isOnline: false, instructor: { name: '中村 剛', title: 'アウトドアインストラクター', bio: '自衛隊出身のサバイバル専門家。' }, curriculum: [], gradientStart: '#14532D', gradientEnd: '#166534' },
  { id: '7', title: 'データ分析・AI活用入門', category: 'テクノロジー', date: '2026-10-12', timeStart: '10:00', timeEnd: '16:00', duration: '6時間', venue: 'オンライン', capacity: 120, price: 30000, rating: 4, isGroup: false, isOnline: true, instructor: { name: '伊藤 智也', title: 'データサイエンティスト', bio: 'Google出身のAIエンジニア。' }, curriculum: [], gradientStart: '#0F172A', gradientEnd: '#1E3A5F' },
  { id: '8', title: 'ビジネス交渉術マスタークラス', category: 'ビジネス', date: '2026-10-18', timeStart: '13:00', timeEnd: '18:00', duration: '5時間', venue: '新宿ビジネスタワー', capacity: 25, price: 55000, rating: 5, isGroup: true, isOnline: false, instructor: { name: '渡辺 博', title: '交渉コンサルタント', bio: '外資系企業でM&Aを担当してきた交渉のプロ。' }, curriculum: [], gradientStart: '#18181B', gradientEnd: '#3F3F46' },
  { id: '9', title: '風景写真撮影テクニック講座', category: '写真', date: '2026-10-20', timeStart: '09:00', timeEnd: '13:00', duration: '4時間', venue: '代々木公園', capacity: 15, price: 15000, rating: 4, isGroup: false, isOnline: false, instructor: { name: '小林 誠', title: 'フォトグラファー', bio: '風景写真の第一人者。国内外で受賞歴多数。' }, curriculum: [], gradientStart: '#1C1917', gradientEnd: '#292524' },
]

export const FEATURED_EVENT = MOCK_EVENTS[0]
export const CATEGORIES = ['投資', 'マーケティング', 'リーダーシップ', 'アウトドア', '写真', 'テクノロジー', 'ビジネス']
