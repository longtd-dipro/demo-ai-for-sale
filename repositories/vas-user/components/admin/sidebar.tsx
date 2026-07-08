'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    Bell,
    Users,
    CreditCard,
    FileText,
    Settings,
    Tag,
    ShieldCheck,
    ChevronRight,
    ChevronLeft,
    LogOut,
    Building2,
    FolderOpen,
    Calendar,
} from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarGroupContent,
    SidebarMenuSub,
    SidebarMenuSubItem,
    SidebarMenuSubButton,
    useSidebar,
} from '@/components/ui/sidebar'
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible'

const mainMenuItems = [
    {
        title: '管理ダッシュボード',
        url: '/admin/dashboard',
        icon: LayoutDashboard,
    },
    {
        title: 'お知らせ管理',
        url: '/admin/notifications',
        icon: Bell,
        isActive: true,
        items: [
            {
                title: 'お知らせ一覧',
                url: '/admin/notifications',
            },
            {
                title: 'お知らせラベル管理',
                url: '/admin/notification-labels',
            },
        ],
    },
    {
        title: '顧客管理',
        url: '/admin/customers',
        icon: Users,
        items: [
            {
                title: '顧客一覧',
                url: '/admin/customers',
            },
            {
                title: '招待管理',
                url: '/admin/invitations',
            },
        ],
    },
    {
        title: '決済管理',
        url: '/admin/payments',
        icon: CreditCard,
    },
    {
        title: 'コンテンツ管理',
        url: '/admin/content',
        icon: FileText,
    },
    {
        title: 'イベント管理',
        url: '/admin/events',
        icon: Calendar,
        items: [
            {
                title: '過去イベント',
                url: '/admin/events/past',
            },
        ],
    },
    {
        title: 'リソース集',
        url: '/admin/resources',
        icon: FolderOpen,
        items: [
            {
                title: 'リンク集',
                url: '/admin/resources/links',
            },
            {
                title: 'ダウンロード集',
                url: '/admin/resources/downloads',
            },
        ],
    },
]

const settingMenuItems = [
    {
        title: 'マスタ設定',
        url: '/admin/master-settings',
        icon: Settings,
    },
    {
        title: '権限管理',
        url: '/admin/permissions',
        icon: ShieldCheck,
    },
]

export function AdminSidebar() {
    const pathname = usePathname()
    const { toggleSidebar, state } = useSidebar()
    const isCollapsed = state === 'collapsed'

    return (
        <Sidebar collapsible="icon" className="border-r border-slate-200 bg-white">
            <SidebarHeader className="flex h-16 items-center border-b border-slate-100 px-4">
                <Link href="/admin/dashboard" className="flex items-center gap-2 font-bold text-slate-900">
                    <div className="flex h-8 w-8 items-center justify-center rounded bg-slate-900 text-white">
                        <Building2 className="h-5 w-5" />
                    </div>
                    {!isCollapsed && <span className="text-lg tracking-tight">管理ポータル</span>}
                </Link>
            </SidebarHeader>

            <SidebarContent className="py-4">
                <SidebarGroup>
                    <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        メインメニュー
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {mainMenuItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    {item.items ? (
                                        <Collapsible
                                            asChild
                                            defaultOpen={item.isActive || pathname.startsWith(item.url)}
                                            className="group/collapsible"
                                        >
                                            <div>
                                                <CollapsibleTrigger asChild>
                                                    <SidebarMenuButton
                                                        tooltip={item.title}
                                                        className={cn(
                                                            'flex w-full items-center gap-3 px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-50',
                                                            pathname.startsWith(item.url) ? 'text-slate-900' : 'text-slate-600'
                                                        )}
                                                    >
                                                        <item.icon className="h-4.5 w-4.5 shrink-0" />
                                                        <span>{item.title}</span>
                                                        <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                                    </SidebarMenuButton>
                                                </CollapsibleTrigger>
                                                <CollapsibleContent>
                                                    <SidebarMenuSub>
                                                        {item.items.map((subItem) => (
                                                            <SidebarMenuSubItem key={subItem.title}>
                                                                <SidebarMenuSubButton
                                                                    asChild
                                                                    isActive={pathname === subItem.url}
                                                                    className={cn(
                                                                        'px-4 py-1.5 text-xs transition-colors hover:text-slate-900',
                                                                        pathname === subItem.url ? 'font-semibold text-slate-900' : 'text-slate-500'
                                                                    )}
                                                                >
                                                                    <Link href={subItem.url}>
                                                                        <span>{subItem.title}</span>
                                                                    </Link>
                                                                </SidebarMenuSubButton>
                                                            </SidebarMenuSubItem>
                                                        ))}
                                                    </SidebarMenuSub>
                                                </CollapsibleContent>
                                            </div>
                                        </Collapsible>
                                    ) : (
                                        <SidebarMenuButton
                                            asChild
                                            isActive={pathname === item.url}
                                            tooltip={item.title}
                                            className={cn(
                                                'flex w-full items-center gap-3 px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-50',
                                                pathname === item.url ? 'bg-slate-100 text-slate-900' : 'text-slate-600'
                                            )}
                                        >
                                            <Link href={item.url}>
                                                <item.icon className="h-4.5 w-4.5 shrink-0" />
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    )}
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                <SidebarGroup className="mt-4">
                    <SidebarGroupLabel className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        システム設定
                    </SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {settingMenuItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={pathname === item.url}
                                        tooltip={item.title}
                                        className={cn(
                                            'flex w-full items-center gap-3 px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-50',
                                            pathname === item.url ? 'bg-slate-100 text-slate-900' : 'text-slate-600'
                                        )}
                                    >
                                        <Link href={item.url}>
                                            <item.icon className="h-4.5 w-4.5 shrink-0" />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-100 p-4">
                <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 px-2 text-slate-600 hover:bg-slate-50 hover:text-red-600"
                    asChild
                >
                    <Link href="/admin/login">
                        <LogOut className="h-4 w-4" />
                        {!isCollapsed && <span>ログアウト</span>}
                    </Link>
                </Button>
            </SidebarFooter>
        </Sidebar>
    )
}
