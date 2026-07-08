/**
 * Mirrors financial formulas from IVP-WEB PHP VAS FLOW:
 * - FAST: vasflow/vasflow_fast_input.php (維持費率 fixed 16%)
 * - FLOW: vasflow/vasflow_input.php (維持費率 = user vasflow_plan3)
 * - OZ: vasflow/vasflow_oz_input.php — same CF / 表面 formulas as FLOW
 *
 * PMT aligns with Excel / typical get_pmt(annualRate%, years, principal).
 */

export type VasflowIvpPhpMode = 'fast' | 'flow' | 'oz'

const FAST_FIXED_MAINTENANCE_PCT = 16

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/** Monthly payment (yen). Principal <= 0 → 0. Zero interest → principal / n. */
export function pmtMonthlyYen(
  annualRatePercent: number,
  years: number,
  principalYen: number
): number {
  if (principalYen <= 0) return 0
  const n = years * 12
  if (n <= 0) return 0
  const r = annualRatePercent / 100 / 12
  if (r === 0) return principalYen / n
  return (
    (principalYen * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
  )
}

export interface VasflowIvpPhpInputs {
  /** 物件価格（円）— PHP: vasflow_investment1 */
  investmentYen: number
  /** 年間満室家賃収入（円）— PHP: vasflow_plan1 */
  annualFullRentYen: number
  /** 自己資金（円）— PHP: vasflow_finance1 */
  ownFundsYen: number
  /** 金利 年％ — PHP: vasflow_finance3 */
  annualRatePercent: number
  /** 借入期間（年）— PHP: vasflow_finance4 */
  loanYears: number
  /**
   * 維持費（運営費）率 ％ — PHP: vasflow_plan3
   * FAST では PHP 側で 16.00 固定のため無視される。
   */
  maintenancePercent?: number
}

export interface VasflowIvpPhpResult {
  grossYieldPercent: number
  cashflowYieldPercent: number
  loanAmountYen: number
  repaymentMonthYen: number
  repaymentYearYen: number
  maintenancePercentUsed: number
}

export function computeVasflowIvpPhp(
  mode: VasflowIvpPhpMode,
  input: VasflowIvpPhpInputs
): VasflowIvpPhpResult | { error: string } {
  const {
    investmentYen,
    annualFullRentYen,
    ownFundsYen,
    annualRatePercent,
    loanYears,
    maintenancePercent = FAST_FIXED_MAINTENANCE_PCT,
  } = input

  if (!(investmentYen > 0) || !(annualFullRentYen > 0)) {
    return { error: '物件価格と満室家賃（年）を正の値で入力してください。' }
  }

  const maintenancePercentUsed =
    mode === 'fast' ? FAST_FIXED_MAINTENANCE_PCT : maintenancePercent

  const grossYieldPercent = round2((annualFullRentYen / investmentYen) * 100)

  const loanAmountYen = investmentYen - ownFundsYen
  const repaymentMonthYen = pmtMonthlyYen(
    annualRatePercent,
    loanYears,
    Math.max(0, loanAmountYen)
  )
  const repaymentYearYen = repaymentMonthYen * 12

  const debtServiceRatioPercent =
    (repaymentYearYen / annualFullRentYen) * 100

  const cashflowYieldPercent = round2(
    100 - maintenancePercentUsed - debtServiceRatioPercent
  )

  return {
    grossYieldPercent,
    cashflowYieldPercent,
    loanAmountYen,
    repaymentMonthYen,
    repaymentYearYen,
    maintenancePercentUsed,
  }
}

/** 万円 → 円（PHP の ×10000 と同等） */
export function manYenToYen(man: number): number {
  return man * 10000
}
