/** 買付申込フォーム「連携物件」用のデモデータ（API未接続時も選択・登録テスト可能） */
export type DummyPropertyOption = {
  id: string;
  title: string;
  address: string;
  price: number;
};

export const DUMMY_PROPERTY_OPTIONS_FOR_PURCHASE: DummyPropertyOption[] = [
  {
    id: "dummy-prop-001",
    title: "渋谷区 築浅 収益マンション",
    address: "東京都渋谷区恵比寿1-1-1",
    price: 85_000_000,
  },
  {
    id: "dummy-prop-002",
    title: "港区 区分所有 オフィス",
    address: "東京都港区六本木2-2-2",
    price: 120_000_000,
  },
  {
    id: "dummy-prop-003",
    title: "大阪市中央区 戸建て",
    address: "大阪府大阪市中央区心斎橋3-3-3",
    price: 48_000_000,
  },
  {
    id: "dummy-prop-004",
    title: "福岡市博多区 土地",
    address: "福岡県福岡市博多区博多駅前4-4-4",
    price: 32_000_000,
  },
];

const byId = Object.fromEntries(DUMMY_PROPERTY_OPTIONS_FOR_PURCHASE.map((p) => [p.id, p]));

/** POST /api/purchases 前に呼び出し、ダミー物件をDBに用意する（FK満たす） */
export function getDummyPropertySeedForDb(id: string): {
  id: string;
  title: string;
  address: string;
  price: number;
  source_platform: "INTERNAL";
} | null {
  const p = byId[id];
  if (!p) return null;
  return {
    id: p.id,
    title: p.title,
    address: p.address,
    price: p.price,
    source_platform: "INTERNAL",
  };
}
