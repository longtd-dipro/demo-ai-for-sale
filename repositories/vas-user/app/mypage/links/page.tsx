'use client'

import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'

// Link Data Structure
interface LinkItem {
    id: string
    name: string
    category: string
    logoText: string
    logoColor: string // Using simple color placeholders for logos
    url: string
}

interface LinkGroup {
    title: string
    items: LinkItem[]
}

const LINK_GROUPS: LinkGroup[] = [
    {
        title: '【物件検索】',
        items: [
            { id: '1', name: '楽待', category: '【物件検索】', logoText: '楽待', logoColor: 'text-orange-500', url: '#' },
            { id: '2', name: '健美家', category: '【物件検索】', logoText: '健美家', logoColor: 'text-blue-500', url: '#' },
            { id: '3', name: 'at home', category: '【物件検索】', logoText: 'at home', logoColor: 'text-red-500', url: '#' },
            { id: '4', name: "home's不動産", category: '【物件検索】', logoText: 'HOME\'S', logoColor: 'text-orange-600', url: '#' },
            { id: '5', name: '不動産投資☆連合隊', category: '【物件検索】', logoText: '連合隊', logoColor: 'text-yellow-600', url: '#' },
            { id: '6', name: '不動産ジャパン', category: '【物件検索】', logoText: '不動産ジャパン', logoColor: 'text-green-600', url: '#' },
            { id: '7', name: 'ノムコム（野村不動産）', category: '【物件検索】', logoText: 'nomu.com', logoColor: 'text-red-600', url: '#' },
            { id: '8', name: '東急リバブル', category: '【物件検索】', logoText: '東急リバブル', logoColor: 'text-blue-400', url: '#' },
            { id: '9', name: '三井のリハウス', category: '【物件検索】', logoText: '三井不動産', logoColor: 'text-red-700', url: '#' },
            { id: '10', name: '住友不動産', category: '【物件検索】', logoText: '住友不動産', logoColor: 'text-yellow-500', url: '#' },
            { id: '11', name: '三菱地所リアルエステートサービス', category: '【物件検索】', logoText: '三菱地所', logoColor: 'text-red-600', url: '#' },
            { id: '12', name: 'ケン・コーポレーション', category: '【物件検索】', logoText: 'Ken Corp', logoColor: 'text-blue-800', url: '#' },
        ],
    },
    {
        title: '【物件調査】',
        items: [
            { id: '13', name: '駅乗降数（JR）', category: '【物件調査】', logoText: 'JR東日本', logoColor: 'text-green-600', url: '#' },
            { id: '14', name: '乗降客数', category: '【物件調査】', logoText: '戦略情報局', logoColor: 'text-red-700', url: '#' },
            { id: '15', name: 'HOMES（空室率）', category: '【物件調査】', logoText: '賃貸経営', logoColor: 'text-gray-600', url: '#' },
            { id: '16', name: 'Google Map（グーグルマップ）', category: '【物件調査】', logoText: 'Map', logoColor: 'text-green-500', url: '#' },
            { id: '17', name: 'Google Earth（グーグルアース）', category: '【物件調査】', logoText: 'Earth', logoColor: 'text-blue-500', url: '#' },
            { id: '18', name: '国土交通省（地価公示）', category: '【物件調査】', logoText: '国土交通省', logoColor: 'text-gray-800', url: '#' },
            { id: '19', name: '国税庁（路線価）', category: '【物件調査】', logoText: '国税庁', logoColor: 'text-blue-900', url: '#' },
            { id: '20', name: '全国地価マップ（路線価）', category: '【物件調査】', logoText: '地価マップ', logoColor: 'text-green-700', url: '#' },
            { id: '21', name: 'E-LOAN：イーロン', category: '【物件調査】', logoText: 'E-LOAN', logoColor: 'text-green-500', url: '#' },
            { id: '22', name: '総務省（国勢調査等）', category: '【物件調査】', logoText: 'e-Stat', logoColor: 'text-blue-600', url: '#' },
        ],
    },
]

export default function LinksPage() {
    return (
        <div className="min-h-screen bg-background p-4 md:p-8 space-y-8">
            {/* Header */}
            <div className="text-center">
                <h1 className="text-2xl font-bold">リンク集</h1>
            </div>

            {/* Link Groups */}
            <div className="space-y-8">
                {LINK_GROUPS.map((group) => (
                    <div key={group.title}>
                        <h2 className="text-xl font-bold text-center mb-4">{group.title}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {group.items.map((item) => (
                                <Link key={item.id} href={item.url} target="_blank" className="block h-full">
                                    <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                                        <CardContent className="p-4 flex items-center gap-4 h-full">
                                            {/* Logo Placeholder */}
                                            <div className="flex-shrink-0 w-24 h-12 bg-gray-50 border rounded flex items-center justify-center">
                                                <span className={`font-bold text-sm ${item.logoColor}`}>
                                                    {item.logoText}
                                                </span>
                                            </div>

                                            {/* Text Content */}
                                            <div className="flex-1">
                                                <div className="text-xs font-bold mb-1">{item.category}</div>
                                                <div className="text-sm font-medium">{item.name}</div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
