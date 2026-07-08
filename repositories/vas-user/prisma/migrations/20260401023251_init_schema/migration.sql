-- CreateEnum
CREATE TYPE "Platform" AS ENUM ('RAKUMACHI', 'SUUMO', 'HOMES', 'INTERNAL');

-- CreateEnum
CREATE TYPE "SimulationType" AS ENUM ('FAST', 'FLOW');

-- CreateEnum
CREATE TYPE "PurchaseStage" AS ENUM ('BUY_APPLICATION', 'SALES_CONTRACT', 'LOAN_APPROVAL', 'SETTLEMENT');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('BUY_APPLICATION', 'SALE_CONTRACT', 'BROKERAGE_CONTRACT', 'IMPORTANT_EXPLANATION', 'PAYMENT_AGREEMENT', 'SETTLEMENT_STATEMENT');

-- CreateTable
CREATE TABLE "properties" (
    "id" TEXT NOT NULL,
    "property_code" TEXT,
    "title" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "address" TEXT NOT NULL,
    "nearest_station" TEXT,
    "building_age" INTEGER,
    "floor_area" DOUBLE PRECISION,
    "yield" DOUBLE PRECISION,
    "image_urls" JSONB,
    "source_platform" "Platform" NOT NULL,
    "source_url" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchases" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "user_id" TEXT DEFAULT 'default-user',
    "stage" INTEGER NOT NULL DEFAULT 1,
    "current_stage" "PurchaseStage" NOT NULL DEFAULT 'BUY_APPLICATION',
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "offer_price" DOUBLE PRECISION,
    "deposit_amount" DOUBLE PRECISION,
    "desired_handover_date" TIMESTAMP(3),
    "bank_name" TEXT,
    "approval_date" TIMESTAMP(3),
    "loan_amount" DOUBLE PRECISION,
    "interest_rate" DOUBLE PRECISION,
    "loan_term" INTEGER,
    "bank_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "loan_approvals" (
    "id" TEXT NOT NULL,
    "purchase_id" TEXT NOT NULL,
    "bank_name" TEXT,
    "approval_date" TIMESTAMP(3),
    "loan_amount" DOUBLE PRECISION,
    "interest_rate" DOUBLE PRECISION,
    "loan_term" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "loan_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "purchase_documents" (
    "id" TEXT NOT NULL,
    "purchase_id" TEXT NOT NULL,
    "document_type" "DocumentType" NOT NULL,
    "file_url" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "uploaded_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "purchase_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "banks" (
    "id" TEXT NOT NULL,
    "bank_name" TEXT NOT NULL,
    "branch_name" TEXT,
    "contact_person" TEXT,
    "contact_info" TEXT,
    "interest_rate" DOUBLE PRECISION,
    "loan_amount" DOUBLE PRECISION,
    "loan_term" INTEGER,
    "ltv_percent" DOUBLE PRECISION,
    "loan_product_type" TEXT,
    "review_speed" TEXT,
    "review_difficulty" TEXT,
    "memo" TEXT,
    "status" TEXT NOT NULL DEFAULT 'REGISTERED',
    "is_bookmarked" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "banks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vas_simulations" (
    "id" TEXT NOT NULL,
    "property_id" TEXT NOT NULL,
    "simulation_type" "SimulationType" NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "created_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vas_simulations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bank_records" (
    "id" TEXT NOT NULL,
    "bank_id" TEXT,
    "bank_name" TEXT NOT NULL,
    "branch_name" TEXT,
    "home_pref" TEXT,
    "home_city" TEXT,
    "corporate_pref" TEXT,
    "corporate_city" TEXT,
    "property_pref" TEXT,
    "property_city" TEXT,
    "branch_manager_name" TEXT,
    "person_in_charge" TEXT,
    "loan_status" TEXT,
    "approval_date" TEXT,
    "is_vas_brokerage" BOOLEAN NOT NULL DEFAULT false,
    "structure" TEXT,
    "building_date" TEXT,
    "property_price" DOUBLE PRECISION,
    "loan_amount" DOUBLE PRECISION,
    "interest_rate" DOUBLE PRECISION,
    "loan_term" INTEGER,
    "own_capital" DOUBLE PRECISION,
    "department" TEXT,
    "title" TEXT,
    "body" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bank_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "properties_property_code_key" ON "properties"("property_code");

-- CreateIndex
CREATE UNIQUE INDEX "loan_approvals_purchase_id_key" ON "loan_approvals"("purchase_id");

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchases" ADD CONSTRAINT "purchases_bank_id_fkey" FOREIGN KEY ("bank_id") REFERENCES "banks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "loan_approvals" ADD CONSTRAINT "loan_approvals_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "purchases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "purchase_documents" ADD CONSTRAINT "purchase_documents_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "purchases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vas_simulations" ADD CONSTRAINT "vas_simulations_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bank_records" ADD CONSTRAINT "bank_records_bank_id_fkey" FOREIGN KEY ("bank_id") REFERENCES "banks"("id") ON DELETE SET NULL ON UPDATE CASCADE;
