'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
    ChevronLeft,
    FileText,
    Download,
    Eye,
    Upload,
    X,
    AlertCircle,
    FileUp,
    CheckCircle2,
    Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function CustomerImportPage() {
    const router = useRouter()
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false)
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
    const [isDragging, setIsDragging] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)

    const columnDefinitions = [
        { no: 1, name: '姓', required: true, type: 'Text', example: '山田', notes: '' },
        { no: 2, name: '名', required: true, type: 'Text', example: '太郎', notes: '' },
        { no: 3, name: 'セイ', required: true, type: 'Katakana', example: 'ヤマダ', notes: '全角カタカナ' },
        { no: 4, name: 'メイ', required: true, type: 'Katakana', example: 'タロウ', notes: '' },
        { no: 5, name: 'メールアドレス', required: true, type: 'Email', example: 'yamada@example.com', notes: '重複不可' },
        { no: 6, name: '生年月日', required: false, type: 'Date', example: '1990-01-01', notes: 'yyyy-mm-dd' },
        { no: 7, name: '性別', required: false, type: 'Select', example: '男性', notes: '男性 / 女性 / 未回答' },
        { no: 8, name: '郵便番号', required: false, type: 'Number', example: '123-4567', notes: 'ハイフンあり' },
        { no: 9, name: '都道府県', required: false, type: 'Select', example: '東京都', notes: '' },
        { no: 10, name: 'LINE ID', required: false, type: 'Text', example: 'yamada_line', notes: '' },
    ]

    const sampleCsv = "姓,名,セイ,メイ,メールアドレス,生年月日,性別,郵便番号,都道府県,LINE ID\n山田,太郎,ヤマダ,タロウ,yamada@example.com,1990-01-01,男性,123-4567,東京都,yamada_line"

    const copyToClipboard = () => {
        navigator.clipboard.writeText(sampleCsv)
        toast.success('コピー完了', {
            description: 'サンプルCSVをクリップボードにコピーしました。',
        })
    }

    const downloadTemplate = () => {
        const headers = columnDefinitions.map(col => col.name).join(',')
        const row = columnDefinitions.map(col => col.example).join(',')
        const csvContent = "\uFEFF" + headers + "\n" + row // UTF-8 BOM

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const link = document.createElement('a')
        const url = URL.createObjectURL(blob)
        link.setAttribute('href', url)
        link.setAttribute('download', 'customer_import_template.csv')
        link.style.visibility = 'hidden'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        toast.success('ダウンロード開始', {
            description: 'テンプレートのダウンロードを開始しました。',
        })
    }

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(true)
    }

    const handleDragLeave = () => {
        setIsDragging(false)
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        setIsDragging(false)
        const file = e.dataTransfer.files[0]
        if (file && file.type === 'text/csv') {
            setSelectedFile(file)
        } else {
            toast.error('エラー', {
                description: 'CSVファイル（.csv）を選択してください。',
            })
        }
    }

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setSelectedFile(file)
        }
    }

    const handleUpload = async () => {
        if (!selectedFile) return

        setIsUploading(true)
        // Simulate upload delay
        await new Promise(resolve => setTimeout(resolve, 2000))

        setIsUploading(false)
        setIsUploadModalOpen(false)
        toast.success('アップロード完了', {
            description: '内表を確認してください。',
        })
        router.push('/admin/customers/import/confirm')
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-8 font-jakarta">
            {/* Breadcrumb / Back Navigation */}
            <div className="mb-6">
                <Link href="/admin/customers" className="inline-flex items-center text-sm text-slate-500 hover:text-[#1A4B8E] transition-colors font-medium">
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    顧客一覧に戻る
                </Link>
            </div>

            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                    <h1 className="text-3xl font-bold text-[#0F1A2B] mb-2">顧客CSVインポート</h1>
                    <p className="text-slate-500">CSVファイルを利用して、顧客情報を一括登録できます。</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Template Card */}
                    <Card className="border-slate-200 shadow-sm overflow-hidden bg-white">
                        <CardContent className="p-8">
                            <div className="flex items-start gap-4 mb-6">
                                <div className="p-3 bg-blue-50 rounded-2xl">
                                    <FileText className="h-6 w-6 text-blue-600" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-lg font-bold text-[#0F1A2B]">CSVテンプレート</h3>
                                    <p className="text-sm text-slate-500 leading-relaxed">
                                        指定のフォーマットでCSVファイルを作成してください。カラムを変更するとエラーの原因になります。
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <Button
                                    variant="outline"
                                    onClick={() => setIsPreviewModalOpen(true)}
                                    className="h-11 justify-start gap-2 border-slate-200 hover:bg-slate-50 font-bold text-slate-600"
                                >
                                    <Eye className="h-4 w-4" /> CSVテンプレートをプレビュー
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={downloadTemplate}
                                    className="h-11 justify-start gap-2 border-slate-200 hover:bg-slate-50 font-bold text-slate-600"
                                >
                                    <Download className="h-4 w-4" /> CSVテンプレートをダウンロード
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Bulk Import Card (Trigger) */}
                    <Card className="border-slate-200 shadow-sm overflow-hidden bg-white">
                        <CardContent className="p-8 flex flex-col justify-between">
                            <div className="flex items-start gap-4 mb-6">
                                <div className="p-3 bg-indigo-50 rounded-2xl">
                                    <FileUp className="h-6 w-6 text-indigo-600" />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-lg font-bold text-[#0F1A2B]">一括登録</h3>
                                    <p className="text-sm text-slate-500 leading-relaxed">
                                        作成したCSVファイルをアップロードして、一括登録を開始します。
                                    </p>
                                </div>
                            </div>

                            <Button
                                onClick={() => setIsUploadModalOpen(true)}
                                className="h-12 w-full gap-2 bg-[#1A4B8E] hover:bg-[#153a6e] text-white font-bold rounded-xl shadow-lg shadow-blue-100 transition-all duration-300"
                            >
                                <Upload className="h-4 w-4" /> 一括登録
                            </Button>
                        </CardContent>
                    </Card>
                </div>

                {/* Import Notes */}
                <div className="p-6 rounded-2xl border border-slate-200 bg-white/50 space-y-4">
                    <div className="flex items-center gap-2 text-slate-600 font-bold">
                        <AlertCircle className="h-5 w-5 text-amber-500" />
                        インポート時の注意点
                    </div>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm text-slate-500 list-disc pl-5">
                        <li>UTF-8形式のCSVファイルのみ対応しています。</li>
                        <li>1回の上限は1,000件までです。</li>
                        <li>メールアドレスが重複している場合はエラーになります。</li>
                        <li>必須項目が空の場合は登録できません。</li>
                    </ul>
                </div>
            </div>

            {/* Upload Modal */}
            <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
                <DialogContent className="sm:max-w-[540px] p-0 overflow-hidden border-none shadow-2xl rounded-2xl">
                    <DialogHeader className="p-6 bg-slate-50/50 border-b border-slate-100">
                        <DialogTitle className="text-xl font-bold text-[#0F1A2B]">CSVファイルを選択</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            アップロードする顧客情報のCSVファイルを選択してください。
                        </DialogDescription>
                    </DialogHeader>

                    <div className="p-8">
                        {!selectedFile ? (
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={cn(
                                    "relative h-64 rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center gap-4 cursor-pointer",
                                    isDragging
                                        ? "border-[#1A4B8E] bg-[#EEF2FF]"
                                        : "border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300"
                                )}
                            >
                                <input
                                    type="file"
                                    id="file-upload"
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    accept=".csv"
                                    onChange={handleFileSelect}
                                />
                                <div className="p-4 bg-white rounded-2xl shadow-sm">
                                    <CloudUploadIcon className="h-8 w-8 text-[#1A4B8E]" />
                                </div>
                                <div className="text-center">
                                    <p className="font-bold text-[#0F1A2B]">ファイルをドロップするか、クリックして選択</p>
                                    <p className="text-xs text-slate-400 mt-1">最大10MB・CSV形式のみ</p>
                                </div>
                                <Button variant="outline" className="h-9 px-6 font-bold border-slate-200 mt-2">
                                    ファイルを選択
                                </Button>
                            </div>
                        ) : (
                            <div className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-white rounded-xl shadow-sm">
                                            <FileText className="h-6 w-6 text-emerald-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-[#0F1A2B]">{selectedFile.name}</p>
                                            <p className="text-xs text-slate-400">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setSelectedFile(null)}
                                        className="h-8 w-8 rounded-full text-slate-400 hover:text-red-500 hover:bg-red-50"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        <div className="mt-6 flex items-start gap-2 p-4 rounded-xl bg-amber-50/50 border border-amber-100">
                            <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                            <p className="text-xs text-amber-700 leading-relaxed font-medium">
                                UTF-8形式のCSVファイルをアップロードしてください。Excel形式（Shift-JIS）の場合は文字化けする可能性があります。
                            </p>
                        </div>
                    </div>

                    <DialogFooter className="p-6 bg-slate-50/50 border-t border-slate-100 flex gap-3 sm:justify-end">
                        <Button
                            variant="ghost"
                            onClick={() => setIsUploadModalOpen(false)}
                            disabled={isUploading}
                            className="h-11 px-6 font-bold text-slate-500 hover:bg-white hover:text-slate-700"
                        >
                            キャンセル
                        </Button>
                        <Button
                            onClick={handleUpload}
                            disabled={!selectedFile || isUploading}
                            className="h-11 px-8 bg-[#1A4B8E] hover:bg-[#153a6e] text-white font-bold rounded-xl shadow-lg shadow-blue-100 transition-all duration-300 min-w-[140px]"
                        >
                            {isUploading ? (
                                <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                            ) : (
                                'アップロード'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            {/* CSV Template Preview Modal */}
            <Dialog open={isPreviewModalOpen} onOpenChange={setIsPreviewModalOpen}>
                <DialogContent className="sm:max-w-[1000px] h-[90vh] p-0 overflow-hidden border-none shadow-2xl rounded-3xl flex flex-col">
                    <DialogHeader className="p-8 bg-[#F8FAFC] border-b border-slate-100 shrink-0">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#1A4B8E] rounded-2xl shadow-lg shadow-blue-100">
                                <FileText className="h-6 w-6 text-white" />
                            </div>
                            <div>
                                <DialogTitle className="text-2xl font-bold text-[#0F1A2B]">CSVテンプレートプレビュー</DialogTitle>
                                <DialogDescription className="text-slate-500 mt-1">
                                    指定された形式でCSVファイルを作成してください。※列名・順序は変更しないでください。
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-10">
                        {/* Section A: CSV Info Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <InfoCard label="ファイル形式" value="CSV (UTF-8)" icon={<FileText className="h-4 w-4" />} />
                            <InfoCard label="区切り文字" value="カンマ (,)" icon={<X className="h-4 w-4" />} />
                            <InfoCard label="1行目内容" value="ヘッダー必須" icon={<CheckCircle2 className="h-4 w-4" />} />
                            <InfoCard label="最大登録件数" value="1,000件" icon={<AlertCircle className="h-4 w-4" />} />
                        </div>

                        {/* Section B: Column Definition Table */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-lg text-[#0F1A2B] flex items-center gap-2">
                                    <TableIcon className="h-5 w-5 text-[#1A4B8E]" />
                                    カラム定義
                                </h3>
                                <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-400">全10項目</Badge>
                            </div>

                            <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50/50">
                                            <th className="px-5 py-4 font-bold text-[11px] text-slate-400 uppercase tracking-widest w-[60px]">No</th>
                                            <th className="px-5 py-4 font-bold text-[11px] text-slate-400 uppercase tracking-widest">カラム名</th>
                                            <th className="px-5 py-4 font-bold text-[11px] text-slate-400 uppercase tracking-widest text-center">必須</th>
                                            <th className="px-5 py-4 font-bold text-[11px] text-slate-400 uppercase tracking-widest">型</th>
                                            <th className="px-5 py-4 font-bold text-[11px] text-slate-400 uppercase tracking-widest">入力例</th>
                                            <th className="px-5 py-4 font-bold text-[11px] text-slate-400 uppercase tracking-widest border-r-0">備考</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {columnDefinitions.map((col) => (
                                            <tr key={col.no} className="hover:bg-slate-50/30 transition-colors">
                                                <td className="px-5 py-4 text-xs font-mono text-slate-400">{col.no}</td>
                                                <td className="px-5 py-4 text-sm font-bold text-[#0F1A2B]">{col.name}</td>
                                                <td className="px-5 py-4 text-center">
                                                    {col.required ? (
                                                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                                                            <div className="h-1 w-1 rounded-full bg-red-500" />
                                                            必須
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">任意</span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <TypeBadge type={col.type} />
                                                </td>
                                                <td className="px-5 py-4 font-mono text-xs text-[#1A4B8E]">{col.example}</td>
                                                <td className="px-5 py-4 text-xs text-slate-400 whitespace-nowrap">{col.notes || 'ー'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Section C: Sample Row Preview */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-lg text-[#0F1A2B] flex items-center gap-2">
                                    <Eye className="h-5 w-5 text-emerald-500" />
                                    サンプルデータ
                                </h3>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={copyToClipboard}
                                    className="h-8 gap-2 text-[#1A4B8E] hover:bg-blue-50 font-bold"
                                >
                                    <Copy className="h-3.5 w-3.5" /> コピー
                                </Button>
                            </div>
                            <div className="relative group">
                                <pre className="p-6 rounded-2xl bg-slate-900 text-slate-300 text-xs font-mono overflow-x-auto leading-relaxed custom-scrollbar border-4 border-slate-800 shadow-xl">
                                    {sampleCsv}
                                </pre>
                                <div className="absolute top-4 right-4 text-[10px] uppercase tracking-widest text-slate-600 font-bold">1行目ヘッダー + 1レコード</div>
                            </div>
                        </div>

                        {/* Section D: Common Errors checklist */}
                        <div className="p-8 rounded-3xl bg-amber-50/50 border border-amber-100 space-y-6">
                            <div className="flex items-center gap-2 text-amber-700 font-bold text-lg">
                                <AlertCircle className="h-6 w-6" />
                                ミスを防ぐためのチェック項目
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <CheckItem text="ヘッダー名を変更しない" />
                                <CheckItem text="列の順番を変更しない" />
                                <CheckItem text="空白列を追加しない" />
                                <CheckItem text="文字コードは必ずUTF-8で保存" />
                                <CheckItem text="Excel保存時はファイル名と形式に注意" />
                                <CheckItem text="重複したメールアドレスは含めない" />
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="p-6 bg-slate-50/50 border-t border-slate-100 flex gap-3 sm:justify-end shrink-0">
                        <Button
                            variant="ghost"
                            onClick={() => setIsPreviewModalOpen(false)}
                            className="h-11 px-8 font-bold text-slate-500 hover:bg-white hover:text-slate-700"
                        >
                            閉じる
                        </Button>
                        <Button
                            onClick={downloadTemplate}
                            className="h-11 px-8 bg-[#1A4B8E] hover:bg-[#153a6e] text-white font-bold rounded-xl shadow-lg shadow-blue-100 transition-all duration-300 gap-2"
                        >
                            <Download className="h-4 w-4" /> CSVテンプレートをダウンロード
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 8px;
                    height: 8px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #E2E8F0;
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #CBD5E1;
                }
            `}</style>
        </div>
    )
}

function InfoCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
    return (
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1 group hover:border-[#1A4B8E] transition-colors">
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <div className="text-[#1A4B8E] opacity-50">{icon}</div>
                {label}
            </div>
            <div className="text-sm font-bold text-[#0F1A2B]">{value}</div>
        </div>
    )
}

function TypeBadge({ type }: { type: string }) {
    const colors: Record<string, string> = {
        'Text': 'bg-blue-50 text-blue-600',
        'Email': 'bg-indigo-50 text-indigo-600',
        'Date': 'bg-emerald-50 text-emerald-600',
        'Select': 'bg-amber-50 text-amber-600',
        'Katakana': 'bg-purple-50 text-purple-600',
        'Number': 'bg-slate-100 text-slate-500',
    }
    return (
        <Badge variant="outline" className={cn("border-none px-2 py-0.5 rounded-md font-bold text-[10px]", colors[type] || "bg-slate-100")}>
            {type}
        </Badge>
    )
}

function CheckItem({ text }: { text: string }) {
    return (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/50 border border-amber-100/50">
            <div className="h-5 w-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                <Check className="h-3 w-3 text-emerald-600" />
            </div>
            <span className="text-[13px] font-bold text-slate-700">{text}</span>
        </div>
    )
}

function TableIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 3v18" />
            <path d="M3 12h18" />
            <rect width="18" height="18" x="3" y="3" rx="2" />
        </svg>
    )
}

function Copy(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
        </svg>
    )
}

function Check(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}

function CloudUploadIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
            <path d="M12 12v9" />
            <path d="m16 16-4-4-4 4" />
        </svg>
    )
}
