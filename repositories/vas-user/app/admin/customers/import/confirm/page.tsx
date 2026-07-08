'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    ChevronLeft,
    AlertCircle,
    CheckCircle2,
    CalendarIcon,
    Search,
    Filter,
    ArrowRight,
    Loader2,
    Check,
    Copy,
    Trash2,
    RefreshCw,
    X,
    FileDown,
    Upload,
    Table as TableIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
    Tooltip,
    TooltipProvider,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'

// --- Types ---
interface CsvRow {
    id: string
    lastName: string
    firstName: string
    lastNameKana: string
    firstNameKana: string
    email: string
    birthDate: string
    gender: '男性' | '女性' | '未回答' | string
    zipCode: string
    prefecture: string
    lineId: string
    errors: Record<string, string>
}

// --- Mock Data ---
const initialRows: CsvRow[] = [
    {
        id: '1',
        lastName: '山田',
        firstName: '太郎',
        lastNameKana: 'ヤマダ',
        firstNameKana: 'タロウ',
        email: 'taro.yamada@example.com',
        birthDate: '1985/05/15',
        gender: '男性',
        zipCode: '100-0005',
        prefecture: '東京都',
        lineId: 'taro_line',
        errors: {}
    },
    {
        id: '2',
        lastName: '佐藤',
        firstName: '佳代',
        lastNameKana: 'サトウ',
        firstNameKana: 'カヨ',
        email: 'kayo.sato@invalid', // Error
        birthDate: '1990-10-20', // Error format
        gender: '女性',
        zipCode: '1500002', // Error (format)
        prefecture: '東京都',
        lineId: '',
        errors: {
            email: 'メールアドレスの形式が正しくありません',
            zipCode: 'ハイフンを含めて入力してください',
            birthDate: 'yyyy-mm-dd形式で入力してください'
        }
    },
    {
        id: '3',
        lastName: '', // Error (required)
        firstName: '一郎',
        lastNameKana: 'スズキ',
        firstNameKana: 'イチロウ',
        email: 'ichiro.s@example.com',
        birthDate: '1978-01-01',
        gender: 'その他', // Error (select)
        zipCode: '530-0001',
        prefecture: '大阪府',
        lineId: 'ichiro_line',
        errors: {
            lastName: '姓は必須項目です',
            gender: '男性/女性/未回答から選択してください'
        }
    }
]

export default function ImportConfirmationPage() {
    const router = useRouter()
    const [rows, setRows] = useState<CsvRow[]>(initialRows)
    const [filter, setFilter] = useState<'all' | 'error'>('all')
    const [isRegistering, setIsRegistering] = useState(false)
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false)
    const [editingCell, setEditingCell] = useState<{ rowId: string, field: keyof CsvRow } | null>(null)

    // Validation Logic
    const validateField = (field: keyof CsvRow, value: string): string => {
        if (['lastName', 'firstName', 'lastNameKana', 'firstNameKana', 'email'].includes(field as string) && !value) {
            return '必須項目です'
        }

        if (field === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            if (!emailRegex.test(value)) return 'メール形式が不正です'
        }

        if (field === 'zipCode' && value) {
            const zipRegex = /^\d{3}-\d{4}$/
            if (!zipRegex.test(value)) return '123-4567の形式で入力してください'
        }

        if (field === 'birthDate' && value) {
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/
            if (!dateRegex.test(value)) return 'yyyy-mm-dd形式で入力してください'
        }

        if (field === 'gender' && value) {
            if (!['男性', '女性', '未回答'].includes(value)) return '選択肢から選んでください'
        }

        if (field === 'lastNameKana' || field === 'firstNameKana') {
            const kanaRegex = /^[ァ-ヶー]+$/
            if (value && !kanaRegex.test(value)) return '全角カタカナで入力してください'
        }

        return ''
    }

    const handleUpdateCell = (rowId: string, field: keyof CsvRow, value: any) => {
        setRows(prev => prev.map(row => {
            if (row.id === rowId) {
                const newRow = { ...row, [field]: value }
                // Re-validate the field
                const error = validateField(field, value as string)
                const newErrors = { ...row.errors }
                if (error) {
                    newErrors[field as string] = error
                } else {
                    delete newErrors[field as string]
                }
                return { ...newRow, errors: newErrors }
            }
            return row
        }))
        setEditingCell(null)
    }

    const handleDeleteRow = (id: string) => {
        setRows(prev => prev.filter(row => row.id !== id))
        toast.info('行を削除しました')
    }

    const handleCopyRow = (row: CsvRow) => {
        const newRow = {
            ...row,
            id: Math.random().toString(36).substr(2, 9),
            errors: { ...row.errors } // Maintain errors for the copy too
        }
        setRows(prev => [...prev, newRow])
        toast.info('行をコピーしました')
    }

    const hasGlobalErrors = rows.some(row => Object.keys(row.errors).length > 0)
    const validCount = rows.filter(r => Object.keys(r.errors).length === 0).length
    const errorCount = rows.length - validCount
    const filteredRows = filter === 'all' ? rows : rows.filter(row => Object.keys(row.errors).length > 0)

    const handleRegisterExecute = async () => {
        setIsConfirmModalOpen(false)
        setIsRegistering(true)

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000))

        setIsRegistering(false)

        toast.success('登録完了', {
            description: `${validCount}件の顧客を登録しました。${errorCount > 0 ? `\n※エラー行（${errorCount}件）は登録されませんでした。` : ''}`,
            duration: 5000,
        })
        router.push('/admin/customers')
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] pb-32 font-jakarta">
            {/* Sticky Header */}
            <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-slate-200">
                <div className="max-w-[1600px] mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <div className="flex items-center gap-3">
                            <Link href="/admin/customers/import" className="p-2 hover:bg-slate-100 rounded-xl transition-all">
                                <ChevronLeft className="h-5 w-5 text-slate-500" />
                            </Link>
                            <div>
                                <h1 className="text-xl font-bold text-[#0F1A2B]">CSVインポート内容確認</h1>
                                <p className="text-[11px] text-slate-400 font-medium">登録前に内容を確認し、必要に応じて修正してください。</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 bg-slate-100/50 p-1.5 rounded-2xl border border-slate-200/50">
                        <div className="flex">
                            <button
                                onClick={() => setFilter('all')}
                                className={cn(
                                    "px-5 py-2 text-xs font-bold rounded-xl transition-all",
                                    filter === 'all' ? "bg-white shadow-lg shadow-slate-200/50 text-[#1A4B8E]" : "text-slate-400 hover:text-slate-600"
                                )}
                            >
                                すべて ({rows.length})
                            </button>
                            <button
                                onClick={() => setFilter('error')}
                                className={cn(
                                    "px-5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2",
                                    filter === 'error' ? "bg-white shadow-lg shadow-red-100 text-red-600" : "text-slate-400 hover:text-slate-600"
                                )}
                            >
                                {errorCount > 0 && <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />}
                                エラーのみ ({errorCount})
                            </button>
                        </div>
                    </div>
                </div>

                {/* Summary Strip */}
                <div className="max-w-[1600px] mx-auto px-6 py-3 border-t border-slate-100 flex items-center gap-6 overflow-x-auto whitespace-nowrap hide-scrollbar">
                    <SummaryItem label="総件数" value={rows.length} color="slate" />
                    <SummaryItem label="登録可能" value={validCount} color="emerald" icon={<CheckCircle2 className="h-3.5 w-3.5" />} />
                    <SummaryItem label="エラー" value={errorCount} color="red" icon={<AlertCircle className="h-3.5 w-3.5" />} />

                    <div className="ml-auto flex items-center gap-2">
                        <Button variant="ghost" size="sm" className="h-8 text-[11px] font-bold text-[#1A4B8E] hover:bg-blue-50 gap-1.5 rounded-lg">
                            <RefreshCw className="h-3 w-3" /> 変更をリセット
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 text-[11px] font-bold text-[#1A4B8E] hover:bg-blue-50 gap-1.5 rounded-lg">
                            <FileDown className="h-3 w-3" /> 修正済みCSVをDL
                        </Button>
                    </div>
                </div>
            </div>

            <div className="max-w-[1600px] mx-auto px-6 mt-6">
                <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/20 overflow-hidden">
                    <div className="overflow-x-auto max-h-[calc(100vh-320px)] custom-scrollbar">
                        <Table className="min-w-[1800px] border-separate border-spacing-0">
                            <TableHeader className="sticky top-0 z-20 bg-slate-50 border-b border-slate-200">
                                <TableRow>
                                    <TableHead className="w-[60px] text-center font-bold text-[10px] uppercase tracking-widest text-slate-400 bg-slate-50 border-r border-slate-100 sticky left-0 z-30">No</TableHead>
                                    <TableHead className="w-[100px] text-center font-bold text-[10px] uppercase tracking-widest text-slate-400 bg-slate-50 border-r border-slate-100 sticky left-[60px] z-30">状態</TableHead>
                                    <TableHead className="min-w-[120px] font-bold text-[10px] uppercase tracking-widest text-slate-400">姓*</TableHead>
                                    <TableHead className="min-w-[120px] font-bold text-[10px] uppercase tracking-widest text-slate-400">名*</TableHead>
                                    <TableHead className="min-w-[120px] font-bold text-[10px] uppercase tracking-widest text-slate-400">セイ*</TableHead>
                                    <TableHead className="min-w-[120px] font-bold text-[10px] uppercase tracking-widest text-slate-400">メイ*</TableHead>
                                    <TableHead className="min-w-[220px] font-bold text-[10px] uppercase tracking-widest text-slate-400">メールアドレス*</TableHead>
                                    <TableHead className="min-w-[150px] font-bold text-[10px] uppercase tracking-widest text-slate-400">生年月日</TableHead>
                                    <TableHead className="min-w-[120px] font-bold text-[10px] uppercase tracking-widest text-slate-400">性別</TableHead>
                                    <TableHead className="min-w-[120px] font-bold text-[10px] uppercase tracking-widest text-slate-400">郵便番号</TableHead>
                                    <TableHead className="min-w-[120px] font-bold text-[10px] uppercase tracking-widest text-slate-400">都道府県</TableHead>
                                    <TableHead className="min-w-[150px] font-bold text-[10px] uppercase tracking-widest text-slate-400">LINE ID</TableHead>
                                    <TableHead className="w-[110px] text-center font-bold text-[10px] uppercase tracking-widest text-slate-400 sticky right-0 z-30 bg-slate-50 border-l border-slate-100">操作</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredRows.map((row, idx) => (
                                    <TableRow key={row.id} className="group/row hover:bg-blue-50/30 transition-all border-b border-slate-50">
                                        <TableCell className="text-center font-mono text-[10px] text-slate-400 border-r border-slate-100 sticky left-0 z-20 bg-white group-hover/row:bg-blue-50/30">
                                            {idx + 1}
                                        </TableCell>
                                        <TableCell className="text-center border-r border-slate-100 sticky left-[60px] z-20 bg-white group-hover/row:bg-blue-50/30">
                                            {Object.keys(row.errors).length > 0 ? (
                                                <div className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 px-2.5 py-1 rounded-full text-[10px] font-bold border border-red-100">
                                                    <AlertCircle className="h-3 w-3" /> エラー
                                                </div>
                                            ) : (
                                                <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full text-[10px] font-bold border border-emerald-100">
                                                    <Check className="h-3 w-3" /> 正常
                                                </div>
                                            )}
                                        </TableCell>

                                        <EditableCell
                                            rowId={row.id} field="lastName" value={row.lastName}
                                            error={row.errors.lastName} onUpdate={handleUpdateCell}
                                        />
                                        <EditableCell
                                            rowId={row.id} field="firstName" value={row.firstName}
                                            error={row.errors.firstName} onUpdate={handleUpdateCell}
                                        />
                                        <EditableCell
                                            rowId={row.id} field="lastNameKana" value={row.lastNameKana}
                                            error={row.errors.lastNameKana} onUpdate={handleUpdateCell}
                                        />
                                        <EditableCell
                                            rowId={row.id} field="firstNameKana" value={row.firstNameKana}
                                            error={row.errors.firstNameKana} onUpdate={handleUpdateCell}
                                        />
                                        <EditableCell
                                            rowId={row.id} field="email" value={row.email}
                                            error={row.errors.email} onUpdate={handleUpdateCell}
                                        />
                                        <EditableCell
                                            rowId={row.id} field="birthDate" value={row.birthDate}
                                            error={row.errors.birthDate} onUpdate={handleUpdateCell}
                                        />
                                        <EditableCell
                                            rowId={row.id} field="gender" value={row.gender}
                                            type="select" options={['男性', '女性', '未回答']}
                                            error={row.errors.gender} onUpdate={handleUpdateCell}
                                        />
                                        <EditableCell
                                            rowId={row.id} field="zipCode" value={row.zipCode}
                                            error={row.errors.zipCode} onUpdate={handleUpdateCell}
                                        />
                                        <EditableCell
                                            rowId={row.id} field="prefecture" value={row.prefecture}
                                            error={row.errors.prefecture} onUpdate={handleUpdateCell}
                                        />
                                        <EditableCell
                                            rowId={row.id} field="lineId" value={row.lineId}
                                            error={row.errors.lineId} onUpdate={handleUpdateCell}
                                        />

                                        <TableCell className="text-center sticky right-0 z-20 bg-white group-hover/row:bg-blue-50/30 border-l border-slate-100">
                                            <div className="flex items-center justify-center gap-1 opacity-0 group-hover/row:opacity-100 transition-opacity">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleCopyRow(row)}
                                                    className="h-8 w-8 text-slate-400 hover:text-[#1A4B8E] hover:bg-white rounded-lg"
                                                >
                                                    <Copy className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDeleteRow(row.id)}
                                                    className="h-8 w-8 text-slate-400 hover:text-red-500 hover:bg-white rounded-lg"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>

                {/* Bottom Bar Actions */}
                <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-6 z-40 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
                    <div className="max-w-[1600px] mx-auto flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <Button
                                variant="outline"
                                asChild
                                className="h-11 px-6 font-bold border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl"
                            >
                                <Link href="/admin/customers/import">
                                    <Upload className="h-4 w-4 mr-2" /> 再アップロード
                                </Link>
                            </Button>
                            <Button
                                variant="ghost"
                                asChild
                                className="h-11 px-6 font-bold text-slate-400 hover:text-slate-600 rounded-xl"
                            >
                                <Link href="/admin/customers">キャンセル</Link>
                            </Button>
                        </div>

                        <div className="flex items-center gap-4">
                            {hasGlobalErrors && (
                                <div className="flex items-center gap-2 text-red-600 font-bold bg-red-50 px-4 py-2 rounded-xl border border-red-100 animate-in slide-in-from-right-2">
                                    <AlertCircle className="h-4 w-4" />
                                    <span className="text-[11px] uppercase tracking-wider">修正が必要な行があります</span>
                                </div>
                            )}
                            <Button
                                onClick={() => setIsConfirmModalOpen(true)}
                                disabled={rows.length === 0 || hasGlobalErrors || isRegistering}
                                className={cn(
                                    "h-12 px-12 font-bold rounded-2xl transition-all duration-300 min-w-[220px] relative overflow-hidden",
                                    hasGlobalErrors || rows.length === 0
                                        ? "bg-slate-200 text-slate-400 cursor-not-allowed border-none shadow-none"
                                        : "bg-[#1A4B8E] hover:bg-[#153a6e] text-white shadow-2xl shadow-blue-200 border-none scale-100 active:scale-95"
                                )}
                            >
                                {isRegistering ? (
                                    <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                                ) : (
                                    <div className="flex items-center gap-2">
                                        登録を確定する <ArrowRight className="h-4 w-4" />
                                    </div>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Final Confirmation Modal */}
            <Dialog open={isConfirmModalOpen} onOpenChange={setIsConfirmModalOpen}>
                <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border-none shadow-3xl rounded-3xl">
                    <DialogHeader className="p-8 bg-[#F8FAFC] border-b border-slate-100">
                        <div className="p-4 bg-[#1A4B8E]/10 rounded-3xl w-fit mb-4">
                            <CheckCircle2 className="h-8 w-8 text-[#1A4B8E]" />
                        </div>
                        <DialogTitle className="text-2xl font-bold text-[#0F1A2B]">インポートを確定しますか？</DialogTitle>
                        <DialogDescription className="text-slate-500 mt-2 leading-relaxed">
                            以下の内容で顧客情報をデータベースに登録します。<br />この操作は取り消せません。
                        </DialogDescription>
                    </DialogHeader>

                    <div className="p-8 space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <span className="text-sm font-medium text-slate-500">登録総数</span>
                            <span className="text-xl font-bold text-[#1A4B8E]">{validCount}件</span>
                        </div>
                        {errorCount > 0 && (
                            <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-100">
                                <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-amber-800">
                                        エラー行（{errorCount}件）は登録対象外です。
                                    </p>
                                    <p className="text-[11px] text-amber-700/70">
                                        必要であればインポートを中断し、修正後に再度登録してください。
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    <DialogFooter className="p-8 bg-slate-50/50 border-t border-slate-100 grid grid-cols-2 gap-4">
                        <Button
                            variant="ghost"
                            onClick={() => setIsConfirmModalOpen(false)}
                            className="h-12 font-bold text-slate-500 hover:bg-white hover:text-slate-700 rounded-2xl border-2 border-transparent hover:border-slate-100"
                        >
                            キャンセル
                        </Button>
                        <Button
                            onClick={handleRegisterExecute}
                            className="h-12 bg-[#1A4B8E] hover:bg-[#153a6e] text-white font-bold rounded-2xl shadow-xl shadow-blue-100"
                        >
                            登録を実行する
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    height: 10px;
                    width: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: #F8FAFC;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: #E2E8F0;
                    border-radius: 20px;
                    border: 3px solid #F8FAFC;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: #CBD5E1;
                }
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    )
}

// --- Sub-components ---

function SummaryItem({ label, value, color, icon }: { label: string, value: number, color: 'slate' | 'emerald' | 'red', icon?: React.ReactNode }) {
    const config = {
        slate: 'bg-slate-50 text-slate-600 border-slate-200/50',
        emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
        red: 'bg-red-50 text-red-600 border-red-100'
    }
    return (
        <div className={cn("flex items-center gap-2.5 px-4 py-1.5 rounded-xl border font-bold text-xs shadow-sm", config[color])}>
            {icon}
            <span className="opacity-60">{label}:</span>
            <span className="text-sm">{value}件</span>
        </div>
    )
}

interface EditableCellProps {
    rowId: string
    field: keyof CsvRow
    value: string
    error?: string
    type?: 'text' | 'select'
    options?: string[]
    onUpdate: (rowId: string, field: keyof CsvRow, value: any) => void
}

function EditableCell({ rowId, field, value, error, type = 'text', options, onUpdate }: EditableCellProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [tempValue, setTempValue] = useState(value)

    const handleBlur = () => {
        setIsEditing(false)
        if (tempValue !== value) {
            onUpdate(rowId, field, tempValue)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleBlur()
        }
        if (e.key === 'Escape') {
            setIsEditing(false)
            setTempValue(value)
        }
    }

    return (
        <TableCell
            className={cn(
                "p-0 group/cell transition-all min-w-[120px] relative border-r border-slate-50",
                error ? "bg-red-50/50" : "hover:bg-slate-100/50 cursor-pointer"
            )}
            onClick={() => !isEditing && setIsEditing(true)}
        >
            <div className="flex items-center h-full px-5 py-4 min-h-[58px]">
                {isEditing ? (
                    type === 'select' ? (
                        <Select
                            defaultValue={value}
                            onValueChange={(val) => {
                                setTempValue(val)
                                onUpdate(rowId, field, val)
                                setIsEditing(false)
                            }}
                            open={true}
                            onOpenChange={(open) => !open && setIsEditing(false)}
                        >
                            <SelectTrigger className="h-10 border-[#1A4B8E] ring-4 ring-blue-100 bg-white p-2">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-slate-100 shadow-2xl">
                                {options?.map(opt => (
                                    <SelectItem key={opt} value={opt} className="rounded-lg">{opt}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    ) : (
                        <Input
                            autoFocus
                            value={tempValue}
                            onChange={(e) => setTempValue(e.target.value)}
                            onBlur={handleBlur}
                            onKeyDown={handleKeyDown}
                            className="h-10 border-[#1A4B8E] bg-white ring-4 ring-blue-100 px-3 font-medium text-sm rounded-lg"
                        />
                    )
                ) : (
                    <div className="flex items-center justify-between w-full">
                        <span className={cn(
                            "text-sm font-medium transition-colors",
                            !value && "text-slate-300 italic",
                            error ? "text-red-700 font-bold" : "text-slate-700"
                        )}>
                            {value || '未入力'}
                        </span>
                        {error && (
                            <TooltipProvider>
                                <Tooltip delayDuration={0}>
                                    <TooltipTrigger asChild>
                                        <div className="h-6 w-6 rounded-full bg-red-100 flex items-center justify-center shrink-0 ml-2 cursor-help group-hover:scale-110 transition-transform">
                                            <AlertCircle className="h-3.5 w-3.5 text-red-600" />
                                        </div>
                                    </TooltipTrigger>
                                    <TooltipContent className="bg-slate-900 text-white border-none p-4 rounded-2xl shadow-2xl shrink-0 max-w-[240px]">
                                        <div className="flex gap-3">
                                            <AlertCircle className="h-4 w-4 text-red-400 mt-0.5" />
                                            <p className="text-xs font-bold leading-relaxed">{error}</p>
                                        </div>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        )}
                    </div>
                )}
            </div>
            {error && <div className="absolute left-0 right-0 bottom-0 h-0.5 bg-red-400" />}
        </TableCell>
    )
}
