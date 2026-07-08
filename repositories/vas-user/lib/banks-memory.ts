import type { BankListItem } from "@/lib/bank-types";
import { DEMO_BANK_LIST } from "@/lib/banks-default-list";

/** DATABASE_URL なし時のインメモリマスタ（初期 = デモ一覧、POST で追記・上書き） */
let memory: BankListItem[] = [...DEMO_BANK_LIST];

export function getMemoryBanks(): BankListItem[] {
  return [...memory].sort((a, b) => a.bank_name.localeCompare(b.bank_name, "ja"));
}

export function pushMemoryBank(row: BankListItem) {
  memory = [row, ...memory.filter((x) => x.id !== row.id)];
}
