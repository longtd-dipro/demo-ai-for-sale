import { getDummyPropertySeedForDb } from "@/lib/dummy-property-options";

export type LocalPurchaseRecord = {
  property_id: string;
  offer_price: number | null;
  deposit_amount: number | null;
  desired_handover_date: string | null;
};

const localStore = new Map<string, LocalPurchaseRecord>();

export function saveLocalPurchaseDemo(id: string, data: LocalPurchaseRecord) {
  localStore.set(id, data);
}

export function buildPurchaseJsonFromLocal(id: string): Record<string, unknown> | null {
  const rec = localStore.get(id);
  if (!rec) return null;

  const seed = getDummyPropertySeedForDb(rec.property_id);
  const now = new Date().toISOString();
  const property = seed
    ? {
        id: seed.id,
        title: seed.title,
        address: seed.address,
        price: seed.price,
        yield: null,
        floor_area: null,
        nearest_station: null,
        building_age: null,
        image_urls: null,
        source_platform: "INTERNAL",
        source_url: null,
        latitude: null,
        longitude: null,
        property_code: null,
        created_at: now,
        updated_at: now,
      }
    : {
        id: rec.property_id,
        title: "連携物件",
        address: "",
        price: 0,
        yield: null,
        floor_area: null,
        nearest_station: null,
        building_age: null,
        image_urls: null,
        source_platform: "INTERNAL",
        source_url: null,
        latitude: null,
        longitude: null,
        property_code: null,
        created_at: now,
        updated_at: now,
      };

  return {
    id,
    property_id: rec.property_id,
    user_id: "default-user",
    stage: 1,
    current_stage: "BUY_APPLICATION",
    status: "in_progress",
    offer_price: rec.offer_price,
    deposit_amount: rec.deposit_amount,
    desired_handover_date: rec.desired_handover_date,
    bank_name: null,
    approval_date: null,
    loan_amount: null,
    interest_rate: null,
    loan_term: null,
    created_at: now,
    updated_at: now,
    property,
    documents: [],
    loan_approval: null,
  };
}
