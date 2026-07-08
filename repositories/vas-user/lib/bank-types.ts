/** API / UI 共通 — 登録銀行マスタ */
export type BankListItem = {
  id: string;
  bank_name: string;
  branch_name: string | null;
  contact_person: string | null;
  contact_info: string | null;
  interest_rate: number | null;
  loan_amount: number | null;
  loan_term: number | null;
  ltv_percent: number | null;
  loan_product_type: string | null;
  review_speed: string | null;
  review_difficulty: string | null;
  memo: string | null;
  status: string;
  created_at: string;
};

export type CreateBankBody = {
  bank_name: string;
  branch_name: string;
  contact_person?: string;
  contact_info?: string;
  loan_product_type?: string;
  loan_amount?: number | null;
  interest_rate?: number | null;
  loan_term?: number | null;
  ltv_percent?: number | null;
  review_speed?: string;
  review_difficulty?: string;
  memo?: string;
};

export const LOAN_PRODUCT_TYPES = ["アパートローン", "住宅ローン", "事業用ローン"] as const;
export const REVIEW_SPEEDS = ["早い", "普通", "遅い"] as const;
export const REVIEW_DIFFICULTIES = ["易しい", "普通", "厳しい"] as const;
