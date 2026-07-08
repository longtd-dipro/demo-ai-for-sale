/**
 * Dummy seminar data for discovery-v2 UI prototype.
 * No backend integration - UI validation only.
 */

export type SeminarFormat = 'オンライン' | '対面'
export type SeminarCategory = 'ビジネス' | 'ベーシック' | '金融' | '不動産'
export type TargetAudience = '新規向け' | '既存向け'
export type PriceType = '無料' | '有料'
export type TimePeriod = '来週' | '今月' | '来月'

export interface CategoryNode {
  id: string
  name: string
  parent_id: string | null
}

export const CATEGORY_NODES: CategoryNode[] = [
  { id: "business", name: "ビジネス", parent_id: null },
  { id: "business_strategy", name: "経営戦略", parent_id: "business" },
  { id: "business_marketing", name: "マーケティング", parent_id: "business" },
  { id: "business_leadership", name: "リーダーシップ", parent_id: "business" },
  { id: "basic", name: "ベーシック", parent_id: null },
  { id: "basic_communication", name: "コミュニケーション", parent_id: "basic" },
  { id: "basic_logical", name: "ロジカルシンキング", parent_id: "basic" },
  { id: "finance", name: "金融", parent_id: null },
  { id: "finance_stock", name: "株式投資", parent_id: "finance" },
  { id: "finance_fx", name: "FX", parent_id: "finance" },
  { id: "realestate", name: "不動産", parent_id: null },
  { id: "realestate_domestic", name: "国内不動産", parent_id: "realestate" },
  { id: "realestate_overseas", name: "海外不動産", parent_id: "realestate" }
]

export interface DummySeminar {
  id: string
  title: string
  description: string
  date: string
  time: string
  category: SeminarCategory
  categoryId: string
  format: SeminarFormat
  target: TargetAudience
  priceType: PriceType
  price: number // 0 = free
  capacity: number
  remainingSeats: number
  speaker: string
  speakerTitle: string
  location: string
  agenda: string[]
  thumbnail: string
  timePeriod: TimePeriod
  // Campaign properties
  discount_start_date?: string
  discount_end_date?: string
  discount_percentage?: number
  discount_price?: number
}

// Dummy thumbnail images: seminar / meeting / workshop / presentation (Unsplash, free to use)
const SEMINAR_THUMBNAILS = [
  'https://images.unsplash.com/photo-1540575467063-178bf50e2f42?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1591115765373-52026a967938?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1552664730-d307ca884978?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&h=400&fit=crop&q=80',
  'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=600&h=400&fit=crop',
]

const categories: SeminarCategory[] = ['ビジネス', 'ベーシック', '金融', '不動産']
const formats: SeminarFormat[] = ['オンライン', '対面']
const targets: TargetAudience[] = ['新規向け', '既存向け']

const titles = [
  '不動産投資実践セミナー 第20回',
  '資産形成の基礎知識',
  'ビジネススキルアップ講座',
  '金融リテラシー入門',
  '新規投資家向けセミナー',
  'ポートフォリオ構築の極意',
  'マネー管理の基本',
  '不動産投資の始め方',
  '既存会員向け特別講座',
  'オンライン投資セミナー',
  '実践！資産運用入門',
  'リスク管理の基礎',
  '税務対策セミナー',
  'キャッシュフロー経営',
  'プロパティマネジメント入門',
  '投資判断のポイント',
  '市場分析の基礎',
  '長期投資戦略',
  '分散投資の実践',
  '初心者向けマネー講座',
  '上級者向け投資戦略',
  '不動産ファイナンス',
  '資産承継セミナー',
  'リタイアメントプランニング',
  '株式投資の基礎',
  '債券投資入門',
  'REIT投資セミナー',
  '海外投資の基礎',
  '保険と資産形成',
  '家計管理のコツ',
]

const descriptions = [
  '実践的なノウハウを学べる集中セミナーです。参加者同士のネットワーキングも充実しています。',
  '基礎から学べる入門講座。はじめての方でも安心してご参加いただけます。',
  '経験豊富な講師が丁寧に解説します。個別質問タイムも設けています。',
  '少人数制で質問しやすい環境です。実例を交えた内容でご好評をいただいています。',
  '実例を交えたわかりやすい内容です。最新の市場動向も織り交ぜてお伝えします。',
  '明日から使える実践的な知識が身につきます。ワークショップ形式で楽しく学べます。',
  '初心者でも安心して参加できます。基礎から応用まで幅広くカバーします。',
  '専門家が最新の情報をお伝えします。質疑応答の時間も十分確保しています。',
]

const speakers = [
  { name: '田中 一郎', title: '不動産投資アドバイザー' },
  { name: '佐藤 美咲', title: 'ファイナンシャルプランナー' },
  { name: '鈴木 健太', title: '資産運用コンサルタント' },
  { name: '山本 花子', title: '税理士・CFP認定者' },
  { name: '伊藤 誠', title: '証券アナリスト' },
]

const agendaTemplates = [
  ['開会挨拶・講師紹介 (10分)', 'セミナー概要説明 (20分)', '実践事例の解説 (40分)', 'Q&Aセッション (20分)', '個別相談受付 (30分)'],
  ['オープニング (5分)', '基礎知識の解説 (30分)', 'ケーススタディ (30分)', 'グループワーク (20分)', 'まとめ・質疑応答 (15分)'],
  ['講師紹介 (5分)', '市場動向の解説 (25分)', '投資戦略の実践例 (35分)', 'Q&Aセッション (25分)', '個別面談のご案内 (10分)'],
]

const onlineLocations = ['Zoom（オンライン）', 'Google Meet（オンライン）', 'Microsoft Teams（オンライン）']
const offlineLocations = [
  '東京・渋谷会場（渋谷スクランブルスクエア 25F）',
  '大阪・梅田会場（グランフロント大阪 12F）',
  '東京・新宿会場（新宿三丁目ビル 8F）',
  '東京・丸の内会場（丸の内ビルディング 11F）',
]

const times = ['10:00〜12:00', '13:00〜15:00', '14:00〜16:30', '18:00〜20:00', '19:00〜21:00']

function randomPick<T>(arr: T[], index: number): T {
  return arr[Math.abs(index) % arr.length]
}

export function generateDummySeminars(): DummySeminar[] {
  const seminars: DummySeminar[] = []
  const now = new Date()

  for (let i = 0; i < 28; i++) {
    const date = new Date(now)
    if (i < 4) {
      date.setDate(date.getDate() + 8 + i)
    } else if (i < 18) {
      date.setDate(date.getDate() + (i % 10))
    } else {
      date.setMonth(date.getMonth() + 1)
      date.setDate((i % 10) + 1)
    }

    const daysDiff = Math.floor((date.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
    const timePeriod: TimePeriod =
      daysDiff >= 7 && daysDiff < 14
        ? '来週'
        : date.getMonth() === now.getMonth()
          ? '今月'
          : '来月'

    const priceType: PriceType = i % 3 === 0 ? '無料' : '有料'
    const price = priceType === '無料' ? 0 : (i % 4 + 1) * 5000
    const capacity = [20, 30, 50, 100][i % 4]
    const remaining = Math.max(1, capacity - (i * 7) % capacity)
    const childCategories = CATEGORY_NODES.filter(c => c.parent_id !== null)
    const catNode = randomPick(childCategories, i)
    const parentNode = CATEGORY_NODES.find(c => c.id === catNode.parent_id)
    const catName = (parentNode?.name || 'ビジネス') as SeminarCategory

    const sp = randomPick(speakers, i)
    const fmt: SeminarFormat = randomPick(formats, i)

    // Generate campaign for ~20% of paid seminars
    let discount_start_date, discount_end_date, discount_percentage, discount_price
    if (priceType === '有料' && i % 5 === 0) {
      const start = new Date(now)
      start.setDate(now.getDate() - 3) // Started 3 days ago

      const end = new Date(now)
      end.setDate(now.getDate() + 5) // Ends in 5 days

      discount_start_date = start.toISOString().split('T')[0]
      discount_end_date = end.toISOString().split('T')[0]
      discount_percentage = 30 // 30% OFF
      discount_price = Math.floor(price * 0.7)
    }

    seminars.push({
      id: `seminar-${i + 1}`,
      title: randomPick(titles, i),
      description: randomPick(descriptions, i * 3),
      date: date.toISOString().split('T')[0],
      time: randomPick(times, i),
      category: catName,
      categoryId: catNode.id,
      format: fmt,
      target: randomPick(targets, i),
      priceType,
      price,
      capacity,
      remainingSeats: remaining,
      speaker: sp.name,
      speakerTitle: sp.title,
      location: fmt === 'オンライン' ? randomPick(onlineLocations, i) : randomPick(offlineLocations, i),
      agenda: randomPick(agendaTemplates, i),
      thumbnail: SEMINAR_THUMBNAILS[i % SEMINAR_THUMBNAILS.length],
      timePeriod,
      discount_start_date,
      discount_end_date,
      discount_percentage,
      discount_price,
    })
  }

  return seminars
}

export const DUMMY_SEMINARS = generateDummySeminars()

export function getFeaturedSeminar(): DummySeminar {
  return DUMMY_SEMINARS[0]
}

export function getAiRecommendations(): DummySeminar[] {
  return DUMMY_SEMINARS.slice(1, 6)
}

export function getSeminarsByCategory(): Record<SeminarCategory, DummySeminar[]> {
  const byCategory: Record<string, DummySeminar[]> = {
    ビジネス: [],
    ベーシック: [],
    金融: [],
    不動産: [],
  }
  DUMMY_SEMINARS.forEach((s) => {
    byCategory[s.category].push(s)
  })
  return byCategory as Record<SeminarCategory, DummySeminar[]>
}

export function getSeminarsByTimePeriod(): Record<TimePeriod, DummySeminar[]> {
  const byPeriod: Record<string, DummySeminar[]> = {
    来週: [],
    今月: [],
    来月: [],
  }
  DUMMY_SEMINARS.forEach((s) => {
    byPeriod[s.timePeriod].push(s)
  })
  return byPeriod as Record<TimePeriod, DummySeminar[]>
}

export function getPopularRanking(): DummySeminar[] {
  return [DUMMY_SEMINARS[2], DUMMY_SEMINARS[5], DUMMY_SEMINARS[8]]
}
