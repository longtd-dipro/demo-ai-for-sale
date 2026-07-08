import type { ExternalSearchFilters } from '@/components/vas-flow-v2/ExternalFilterForm'
import { PREFECTURES } from './prefectures'

/**
 * Shape returned by generateDummyProperties (no API, simulation only).
 * price and yield are display strings; converted to numbers on insert.
 */
export interface DummyPropertyItem {
  id: string
  title: string
  price: string
  yield: string
  location: string
  type: string
  image: string
  source: string
  url: string
}

const SOURCES = ['楽待', 'SUUMO', 'LIFULL', '健美家', 'アットホーム']

/**
 * Stable building / real-estate samples (images.unsplash.com). source.unsplash.com is deprecated and often fails.
 */
export const SAMPLE_PROPERTY_IMAGES: string[] = [
  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=400&h=300&fit=crop&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=400&h=300&fit=crop&q=80',
]

/** Fallback when item.image is missing or fails to load (PropertyCard). */
export const PLACEHOLDER_PROPERTY_IMAGE = SAMPLE_PROPERTY_IMAGES[0]

/** Base URLs for each portal (detail page pattern). Opens in new tab on 詳細を見る. */
const SOURCE_BASE_URLS: Record<string, string> = {
  '楽待': 'https://www.rakumachi.jp',
  'SUUMO': 'https://suumo.jp',
  'LIFULL': 'https://www.homes.co.jp',
  '健美家': 'https://www.kenbiya.com',
  'アットホーム': 'https://www.athome.co.jp',
}

function getDetailUrlForSource(source: string, id: string): string {
  const base = SOURCE_BASE_URLS[source] ?? 'https://www.homes.co.jp'
  const slug = id.replace(/[^a-z0-9-]/gi, '-').toLowerCase()
  return `${base}/property/detail/${slug}`
}

function getPrefectureLabel(prefectureValue: string): string {
  if (prefectureValue === 'all' || !prefectureValue) return '東京都'
  const p = PREFECTURES.find((x) => x.value === prefectureValue)
  return p?.label ?? '東京都'
}

function getPropertyTypeLabel(filters: ExternalSearchFilters): string {
  const first = filters.propertyTypes?.[0]
  if (!first) return '1棟アパート'
  const map: Record<string, string> = {
    '1001': '1棟マンション',
    '1002': '1棟アパート',
    '1003': '1棟商業ビル',
    '1004': '戸建賃貸',
    '1005': '賃貸併用住宅',
    '1006': '倉庫',
    '1007': '工場',
    '1008': '駐車場',
    '1009': 'ホテル',
    '2001': '区分マンション',
    '2002': '区分店舗',
    '2003': '区分事務所',
    '3001': '土地',
  }
  return map[first] ?? '1棟アパート'
}

/**
 * Generate dummy properties for fake scraping. NO API calls.
 * BE scraping chưa implement → dùng dummy. Exactly 10 items.
 * Spec: title/location from filters.prefecture, type from filters.propertyType.
 */
export function generateDummyProperties(
  filters: ExternalSearchFilters
): DummyPropertyItem[] {
  const prefectureLabel = getPrefectureLabel(filters.prefecture)
  const propertyType = getPropertyTypeLabel(filters)

  const prefKey = filters.prefecture ?? 'all'
  return Array.from({ length: 10 }, (_, i) => {
    const source = SOURCES[i % SOURCES.length]
    const id = `ext-${prefKey}-${i}`
    const priceMan = 500 + ((i * 379 + 11) % 4501)
    const yieldVal = 4 + ((i * 23) % 50) / 10
    return {
      id,
      title: `${prefectureLabel} 投資物件 ${i + 1}`,
      price: `${priceMan}万円`,
      yield: `${yieldVal.toFixed(1)}%`,
      location: prefectureLabel,
      type: propertyType,
      source,
      image: SAMPLE_PROPERTY_IMAGES[i % SAMPLE_PROPERTY_IMAGES.length],
      url: getDetailUrlForSource(source, id),
    }
  })
}

/** Shape passed to result list on insert (from dummy). */
export interface ExternalPropertyInsertItem {
  id: string
  title: string
  price: number
  yieldValue: number
  location: string
  imageUrl?: string
  detailUrl: string
  source: string
}

/** Convert dummy item to format expected by result list (for insert). */
export function dummyToExternalItem(item: DummyPropertyItem): ExternalPropertyInsertItem {
  const priceNum = parseInt(item.price.replace(/[^0-9]/g, ''), 10) || 0
  const yieldNum = parseFloat(item.yield.replace('%', '')) || 0
  return {
    id: item.id,
    title: item.title,
    price: priceNum,
    yieldValue: yieldNum,
    location: item.location,
    imageUrl: item.image,
    detailUrl: item.url,
    source: item.source,
  }
}
