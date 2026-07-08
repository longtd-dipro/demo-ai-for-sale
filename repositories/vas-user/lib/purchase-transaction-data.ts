/**
 * Purchase Transaction Mock Data & Types
 */

export type TransactionStatus =
  | 'APPLICATION_SUBMITTED'
  | 'DOCUMENT_PREPARATION'
  | 'LOAN_APPROVAL_PENDING'
  | 'CONTRACT_SCHEDULED'
  | 'PAYMENT_PENDING'
  | 'HANDOVER_SCHEDULED'
  | 'COMPLETED';

export type StepType =
  | 'APPLICATION'
  | 'DOCUMENT'
  | 'LOAN_APPROVAL'
  | 'CONTRACT'
  | 'PAYMENT'
  | 'HANDOVER';

export type StepStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export type DocumentType =
  | 'IMPORTANT_EXPLANATION'
  | 'SALES_CONTRACT'
  | 'RECEIPT'
  | 'OTHER';

export interface PurchaseStep {
  id: string;
  transaction_id: string;
  step_type: StepType;
  status: StepStatus;
  expected_date: string | null;
  completed_date: string | null;
  updated_by: string;
  created_at: string;
}

export interface PurchaseDocument {
  id: string;
  transaction_id: string;
  document_type: DocumentType;
  file_url: string;
  file_name: string;
  uploaded_by: string;
  created_at: string;
}

export interface PurchaseTransaction {
  id: string;
  user_id: string;
  property_id: string;
  property_name: string;
  buyer_name: string;
  bank_id: string;
  bank_name: string;
  purchase_price: number;
  loan_amount: number;
  interest_rate: number;
  status: TransactionStatus;
  created_at: string;
  updated_at: string;
  steps?: PurchaseStep[];
  documents?: PurchaseDocument[];
}

// Mock Properties
export const MOCK_PROPERTIES = [
  { id: 'prop-1', name: 'サンシャインマンション' },
  { id: 'prop-2', name: 'パークサイドレジデンス' },
  { id: 'prop-3', name: 'リバーサイドテラス' },
];

// Use global to persist mock data across HMR in dev mode
const globalForMock = global as unknown as {
  MOCK_TRANSACTIONS: PurchaseTransaction[];
  MOCK_STEPS: PurchaseStep[];
  MOCK_DOCUMENTS: PurchaseDocument[];
};

if (!globalForMock.MOCK_TRANSACTIONS) {
  globalForMock.MOCK_TRANSACTIONS = [
    {
      id: 'tx-1',
      user_id: 'user-1',
      property_id: 'prop-1',
      property_name: 'サンシャインマンション',
      buyer_name: '田中 太郎',
      bank_id: 'bank-1',
      bank_name: '第一銀行',
      purchase_price: 35000000,
      loan_amount: 30000000,
      interest_rate: 0.5,
      status: 'LOAN_APPROVAL_PENDING',
      created_at: '2026-03-01T10:00:00Z',
      updated_at: '2026-03-10T15:00:00Z',
    },
    {
      id: 'tx-2',
      user_id: 'user-1',
      property_id: 'prop-2',
      property_name: 'パークサイドレジデンス',
      buyer_name: '田中 太郎',
      bank_id: 'bank-2',
      bank_name: '第二銀行',
      purchase_price: 48000000,
      loan_amount: 40000000,
      interest_rate: 0.6,
      status: 'APPLICATION_SUBMITTED',
      created_at: '2026-03-05T09:30:00Z',
      updated_at: '2026-03-05T09:30:00Z',
    },
  ];
}

if (!globalForMock.MOCK_STEPS) {
  globalForMock.MOCK_STEPS = [
    // Steps for tx-1
    {
      id: 'step-1-1',
      transaction_id: 'tx-1',
      step_type: 'APPLICATION',
      status: 'COMPLETED',
      expected_date: '2026-03-01',
      completed_date: '2026-03-01',
      updated_by: 'system',
      created_at: '2026-03-01T10:00:00Z',
    },
    {
      id: 'step-1-2',
      transaction_id: 'tx-1',
      step_type: 'DOCUMENT',
      status: 'COMPLETED',
      expected_date: '2026-03-05',
      completed_date: '2026-03-06',
      updated_by: 'system',
      created_at: '2026-03-01T10:00:00Z',
    },
    {
      id: 'step-1-3',
      transaction_id: 'tx-1',
      step_type: 'LOAN_APPROVAL',
      status: 'IN_PROGRESS',
      expected_date: '2026-03-15',
      completed_date: null,
      updated_by: 'system',
      created_at: '2026-03-01T10:00:00Z',
    },
    {
      id: 'step-1-4',
      transaction_id: 'tx-1',
      step_type: 'CONTRACT',
      status: 'PENDING',
      expected_date: null,
      completed_date: null,
      updated_by: 'system',
      created_at: '2026-03-01T10:00:00Z',
    },
    {
      id: 'step-1-5',
      transaction_id: 'tx-1',
      step_type: 'PAYMENT',
      status: 'PENDING',
      expected_date: null,
      completed_date: null,
      updated_by: 'system',
      created_at: '2026-03-01T10:00:00Z',
    },
    {
      id: 'step-1-6',
      transaction_id: 'tx-1',
      step_type: 'HANDOVER',
      status: 'PENDING',
      expected_date: null,
      completed_date: null,
      updated_by: 'system',
      created_at: '2026-03-01T10:00:00Z',
    },
  ];
}

if (!globalForMock.MOCK_DOCUMENTS) {
  globalForMock.MOCK_DOCUMENTS = [
    {
      id: 'doc-1',
      transaction_id: 'tx-1',
      document_type: 'IMPORTANT_EXPLANATION',
      file_url: '/dummy/important_explanation.pdf',
      file_name: '重要事項説明書.pdf',
      uploaded_by: 'staff',
      created_at: '2026-03-06T11:00:00Z',
    },
    {
      id: 'doc-2',
      transaction_id: 'tx-1',
      document_type: 'SALES_CONTRACT',
      file_url: '/dummy/sales_contract.pdf',
      file_name: '売買契約書（案）.pdf',
      uploaded_by: 'staff',
      created_at: '2026-03-06T11:05:00Z',
    },
  ];
}

const MOCK_TRANSACTIONS = globalForMock.MOCK_TRANSACTIONS;
const MOCK_STEPS = globalForMock.MOCK_STEPS;
const MOCK_DOCUMENTS = globalForMock.MOCK_DOCUMENTS;

// Helper functions
export const getPurchaseTransactions = () => MOCK_TRANSACTIONS;

export const getPurchaseTransactionDetail = (id: string) => {
  const tx = MOCK_TRANSACTIONS.find((t) => t.id === id);
  if (!tx) return null;
  return {
    ...tx,
    steps: MOCK_STEPS.filter((s) => s.transaction_id === id),
    documents: MOCK_DOCUMENTS.filter((d) => d.transaction_id === id),
  };
};

export const updatePurchaseStep = (stepId: string, updates: Partial<PurchaseStep>) => {
  const index = MOCK_STEPS.findIndex((s) => s.id === stepId);
  if (index === -1) return null;
  MOCK_STEPS[index] = { ...MOCK_STEPS[index], ...updates };
  
  // Update transaction status if needed based on step status
  const step = MOCK_STEPS[index];
  const tx = MOCK_TRANSACTIONS.find(t => t.id === step.transaction_id);
  if (tx && updates.status === 'COMPLETED') {
    // Basic logic to advance transaction status
    if (step.step_type === 'LOAN_APPROVAL') tx.status = 'CONTRACT_SCHEDULED';
    if (step.step_type === 'CONTRACT') tx.status = 'PAYMENT_PENDING';
    if (step.step_type === 'PAYMENT') tx.status = 'HANDOVER_SCHEDULED';
    if (step.step_type === 'HANDOVER') tx.status = 'COMPLETED';
    tx.updated_at = new Date().toISOString();
  }
  
  return MOCK_STEPS[index];
};

export const addPurchaseDocument = (doc: Omit<PurchaseDocument, 'id' | 'created_at'>) => {
  const newDoc: PurchaseDocument = {
    ...doc,
    id: `doc-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  MOCK_DOCUMENTS.push(newDoc);
  return newDoc;
};

export const createPurchaseTransaction = (data: Omit<PurchaseTransaction, 'id' | 'created_at' | 'updated_at' | 'status'>) => {
  const newTx: PurchaseTransaction = {
    ...data,
    id: `tx-${Date.now()}`,
    status: 'APPLICATION_SUBMITTED',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  MOCK_TRANSACTIONS.push(newTx);
  
  // Create initial steps
  const types: StepType[] = ['APPLICATION', 'DOCUMENT', 'LOAN_APPROVAL', 'CONTRACT', 'PAYMENT', 'HANDOVER'];
  types.forEach((type) => {
    MOCK_STEPS.push({
      id: `step-${newTx.id}-${type}`,
      transaction_id: newTx.id,
      step_type: type,
      status: type === 'APPLICATION' ? 'COMPLETED' : 'PENDING',
      expected_date: null,
      completed_date: type === 'APPLICATION' ? new Date().toISOString() : null,
      updated_by: 'system',
      created_at: new Date().toISOString(),
    });
  });
  
  return newTx;
};
