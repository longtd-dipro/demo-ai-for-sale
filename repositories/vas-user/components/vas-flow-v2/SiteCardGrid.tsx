'use client'

import React from 'react'
import { Building2, Home, Building, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SiteItem {
  id: string
  name: string
  description: string
  url: string
  icon: React.ReactNode
  gradient: string
  iconBg: string
}

const SITES: SiteItem[] = [
  {
    id: 'rakumachi',
    name: '楽待',
    description: '投資用物件・収益物件検索',
    url: 'https://www.rakumachi.jp/',
    icon: <Building2 className="w-8 h-8 text-amber-600" />,
    gradient: 'from-amber-50 to-orange-50/50',
    iconBg: 'bg-amber-100',
  },
  {
    id: 'suumo',
    name: 'SUUMO',
    description: '賃貸・売買物件検索',
    url: 'https://suumo.jp/',
    icon: <Home className="w-8 h-8 text-red-500" />,
    gradient: 'from-red-50 to-rose-50/50',
    iconBg: 'bg-red-100',
  },
  {
    id: 'homes',
    name: "LIFULL HOME'S",
    description: '不動産情報サイト',
    url: 'https://www.homes.co.jp/',
    icon: <Building className="w-8 h-8 text-emerald-600" />,
    gradient: 'from-emerald-50 to-teal-50/50',
    iconBg: 'bg-emerald-100',
  },
  {
    id: 'kenbiya',
    name: '健美家',
    description: '投資用不動産情報',
    url: 'https://www.kenbiya.com/',
    icon: <Building2 className="w-8 h-8 text-blue-600" />,
    gradient: 'from-blue-50 to-indigo-50/50',
    iconBg: 'bg-blue-100',
  },
  {
    id: 'athome',
    name: 'アットホーム',
    description: '賃貸・売買・投資物件',
    url: 'https://www.athome.co.jp/',
    icon: <ExternalLink className="w-8 h-8 text-indigo-500" />,
    gradient: 'from-indigo-50 to-violet-50/50',
    iconBg: 'bg-indigo-100',
  },
]

interface SiteCardGridProps {
  onSiteClick?: (site: SiteItem) => void
  className?: string
}

export function SiteCardGrid({ onSiteClick, className }: SiteCardGridProps) {
  return (
    <div className={cn('space-y-4', className)}>
      <h3 className="text-sm font-bold text-slate-600">
        サイトから検索
      </h3>
      <div className="grid grid-cols-1 gap-3">
        {SITES.map((site) => (
          <button
            key={site.id}
            type="button"
            onClick={() => {
              window.open(site.url, '_blank')
              onSiteClick?.(site)
            }}
            className={cn(
              'group flex flex-col items-center p-5 w-full text-left rounded-[16px] border-2 border-slate-100 bg-white',
              'shadow-md hover:shadow-lg hover:border-blue-200 hover:-translate-y-0.5',
              'transition-all duration-200 ease-out',
              `bg-gradient-to-br ${site.gradient}`
            )}
          >
            <div
              className={cn(
                'flex items-center justify-center w-16 h-16 rounded-2xl mb-3 transition-transform duration-200 group-hover:scale-105',
                site.iconBg
              )}
            >
              {site.icon}
            </div>
            <span className="font-bold text-slate-900 text-base block w-full text-center">
              {site.name}
            </span>
            <span className="text-xs text-slate-500 font-normal mt-1 block w-full text-center leading-snug">
              {site.description}
            </span>
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-400 leading-relaxed pt-1">
        サイトで物件を見つけたらURLをコピーし、トップの「URLインポート」から追加できます。
      </p>
    </div>
  )
}

export { SITES }
