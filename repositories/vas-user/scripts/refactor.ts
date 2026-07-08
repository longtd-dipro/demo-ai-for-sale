import fs from 'fs'

const path = '/Users/taiyang57/Downloads/my-page-ui/app/mypage/events/[id]/register/page.tsx'
let code = fs.readFileSync(path, 'utf8')

// 1. Replace groupPaymentDivision state
code = code.replace(
  "const [groupPaymentDivision, setGroupPaymentDivision] = useState<'together' | 'separate'>('together')",
  "const [paymentTiming, setPaymentTiming] = useState<'now' | 'separate' | 'later'>('now')"
)

// 2. Replace isSeparatePayment
code = code.replace(
  "const isSeparatePayment = isProxyPurchase && groupPaymentDivision === 'separate'",
  "const isSeparatePayment = isProxyPurchase && paymentTiming === 'separate'"
)

// 3. Remove the proxy-only payment division UI
const proxyUIToRemove = `                                    {/* ② Conditional section */}
                                    {isProxyPurchase && (
                                        <div className="rounded-xl border border-slate-200 bg-white p-4 animate-in fade-in slide-in-from-top-2 duration-200">
                                            <Label className="text-sm font-bold text-slate-900 mb-3 block">
                                                💳 決済区分
                                            </Label>
                                            <RadioGroup
                                                value={groupPaymentDivision}
                                                onValueChange={(v) => setGroupPaymentDivision(v as 'together' | 'separate')}
                                                className="space-y-3"
                                            >
                                                <Label
                                                    htmlFor="pay-together"
                                                    className={cn(
                                                        "flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all",
                                                        groupPaymentDivision === 'together'
                                                            ? "border-emerald-500 bg-emerald-50/30"
                                                            : "border-slate-200 hover:border-slate-300"
                                                    )}
                                                >
                                                    <RadioGroupItem value="together" id="pay-together" className="mt-1" />
                                                    <div className="flex-1">
                                                        <p className="font-bold text-slate-900">一緒に支払う</p>
                                                        <p className="text-xs text-slate-500 mt-1">（代表者がまとめて支払う）</p>
                                                    </div>
                                                </Label>
                                                <Label
                                                    htmlFor="pay-separate"
                                                    className={cn(
                                                        "flex items-start gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all",
                                                        groupPaymentDivision === 'separate'
                                                            ? "border-emerald-500 bg-emerald-50/30"
                                                            : "border-slate-200 hover:border-slate-300"
                                                    )}
                                                >
                                                    <RadioGroupItem value="separate" id="pay-separate" className="mt-1" />
                                                    <div className="flex-1">
                                                        <p className="font-bold text-slate-900">別々に支払う</p>
                                                        <p className="text-xs text-slate-500 mt-1">（参加者ごとに支払う）</p>
                                                    </div>
                                                </Label>
                                            </RadioGroup>
                                        </div>
                                    )}`

// We might want to just replace the whole chunk inside `isProxyPurchase` or create a new block.
fs.writeFileSync(path, code)
