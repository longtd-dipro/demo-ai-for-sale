'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock, Mail, Loader2 } from 'lucide-react'

export default function AdminLoginPage() {
    const [isLoading, setIsLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const router = useRouter()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        // Simulate login
        setTimeout(() => {
            setIsLoading(false)
            // For now, any login is successful
            router.push('/admin/dashboard')
        }, 1000)
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 font-sans antialiased text-slate-900">
            <div className="w-full max-w-md">
                <div className="mb-8 flex flex-col items-center justify-center">
                    <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-lg">
                        <Lock className="h-6 w-6" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight">Valuable Style 管理システム</h1>
                    <p className="text-sm text-slate-500">運営者専用ポータル</p>
                </div>

                <Card className="border-slate-200 shadow-sm">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-xl">ログイン</CardTitle>
                        <CardDescription>
                            管理者用アカウントでログインしてください
                        </CardDescription>
                    </CardHeader>
                    <form onSubmit={handleLogin}>
                        <CardContent className="grid gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="email">メールアドレス</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="admin@valuable-style.com"
                                        className="pl-10"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="grid gap-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password">パスワード</Label>
                                    <Button variant="link" className="px-0 font-normal text-slate-500" type="button">
                                        パスワードをお忘れですか？
                                    </Button>
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                    <Input
                                        id="password"
                                        type="password"
                                        className="pl-10"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-4">
                            <Button
                                className="w-full bg-slate-900 text-white hover:bg-slate-800"
                                disabled={isLoading}
                                type="submit"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ログイン中...
                                    </>
                                ) : (
                                    'ログイン'
                                )}
                            </Button>
                            <p className="text-center text-xs text-slate-500">
                                このエリアは許可された担当者のみアクセス可能です。
                            </p>
                        </CardFooter>
                    </form>
                </Card>
            </div>
        </div>
    )
}
