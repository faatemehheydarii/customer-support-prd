-- v3 (CH-70): multi-store catalog, offers, sync, needs, images, partner requests
CREATE TYPE "store_kind" AS ENUM ('online', 'physical', 'both');
CREATE TYPE "offer_availability" AS ENUM ('in_stock', 'out_of_stock', 'unknown');
CREATE TYPE "sync_status" AS ENUM ('success', 'partial', 'failed');
ALTER TABLE "conversation" ADD COLUMN "store_id" UUID;
ALTER TABLE "user" ADD COLUMN "store_id" UUID;
CREATE TABLE "store" (
  "id" UUID NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "kind" "store_kind" NOT NULL DEFAULT 'online',
  "city" TEXT NOT NULL DEFAULT '',
  "website" TEXT NOT NULL DEFAULT '',
  "logo_url" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "support_hours" TEXT NOT NULL DEFAULT '',
  "policies" JSONB NOT NULL DEFAULT '{}',
  "widget_key" TEXT NOT NULL,
  "widget_enabled" BOOLEAN NOT NULL DEFAULT true,
  "widget_domains" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "widget_welcome" TEXT NOT NULL DEFAULT '',
  "freshness_minutes" INTEGER NOT NULL DEFAULT 120,
  "source_type" TEXT NOT NULL DEFAULT 'mock',
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "store_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "branch" (
  "id" UUID NOT NULL,
  "store_id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "hours" TEXT NOT NULL DEFAULT '',
  "map_url" TEXT NOT NULL DEFAULT '',
  "active" BOOLEAN NOT NULL DEFAULT true,
  "verified_at" TIMESTAMPTZ(3),
  CONSTRAINT "branch_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "catalog_product" (
  "id" UUID NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "brand" TEXT NOT NULL,
  "model" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "specs" JSONB NOT NULL DEFAULT '{}',
  "width_cm" INTEGER,
  "depth_cm" INTEGER,
  "height_cm" INTEGER,
  "style" TEXT,
  "colors" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "quality_tier" INTEGER NOT NULL DEFAULT 2,
  "image_url" TEXT,
  "guides" JSONB NOT NULL DEFAULT '[]',
  "warranty" TEXT,
  "active" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "catalog_product_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "offer" (
  "id" UUID NOT NULL,
  "store_id" UUID NOT NULL,
  "product_id" UUID NOT NULL,
  "price" INTEGER,
  "availability" "offer_availability" NOT NULL DEFAULT 'unknown',
  "url" TEXT NOT NULL DEFAULT '',
  "url_broken" BOOLEAN NOT NULL DEFAULT false,
  "warranty" TEXT,
  "shipping" TEXT,
  "delivery" TEXT,
  "source_updated_at" TIMESTAMPTZ(3),
  "source" TEXT NOT NULL DEFAULT 'mock',
  "conflicting" BOOLEAN NOT NULL DEFAULT false,
  "sync_run_id" UUID,
  CONSTRAINT "offer_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sync_run" (
  "id" UUID NOT NULL,
  "store_id" UUID NOT NULL,
  "source" TEXT NOT NULL,
  "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "finished_at" TIMESTAMPTZ(3),
  "read_count" INTEGER NOT NULL DEFAULT 0,
  "updated" INTEGER NOT NULL DEFAULT 0,
  "rejected" INTEGER NOT NULL DEFAULT 0,
  "status" "sync_status" NOT NULL DEFAULT 'success',
  "error" TEXT,
  CONSTRAINT "sync_run_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "conversation_needs" (
  "conversation_id" UUID NOT NULL,
  "category" TEXT,
  "criteria" JSONB NOT NULL DEFAULT '{}',
  "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "conversation_needs_pkey" PRIMARY KEY ("conversation_id")
);

CREATE TABLE "recommendation_round" (
  "id" UUID NOT NULL,
  "conversation_id" UUID NOT NULL,
  "product_ids" TEXT[] NOT NULL,
  "criteria" JSONB NOT NULL DEFAULT '{}',
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "recommendation_round_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_image" (
  "id" UUID NOT NULL,
  "conversation_id" UUID NOT NULL,
  "storage_key" TEXT NOT NULL,
  "mime" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "uploaded_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "delete_after" TIMESTAMPTZ(3) NOT NULL,
  "deleted_at" TIMESTAMPTZ(3),
  "analysis" JSONB,
  "confirmed" BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT "user_image_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "partner_request" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "store_name" TEXT NOT NULL,
  "city" TEXT NOT NULL DEFAULT '',
  "contact" TEXT NOT NULL,
  "message" TEXT NOT NULL DEFAULT '',
  "handled" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "partner_request_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "store_slug_key" ON "store"("slug");
CREATE UNIQUE INDEX "store_widget_key_key" ON "store"("widget_key");
CREATE INDEX "branch_store_id_idx" ON "branch"("store_id");
CREATE UNIQUE INDEX "catalog_product_slug_key" ON "catalog_product"("slug");
CREATE INDEX "catalog_product_category_idx" ON "catalog_product"("category");
CREATE UNIQUE INDEX "catalog_product_brand_model_key" ON "catalog_product"("brand", "model");
CREATE INDEX "offer_product_id_idx" ON "offer"("product_id");
CREATE UNIQUE INDEX "offer_store_id_product_id_key" ON "offer"("store_id", "product_id");
CREATE INDEX "sync_run_store_id_started_at_idx" ON "sync_run"("store_id", "started_at");
CREATE INDEX "recommendation_round_conversation_id_idx" ON "recommendation_round"("conversation_id");
CREATE INDEX "user_image_delete_after_idx" ON "user_image"("delete_after");
ALTER TABLE "conversation" ADD CONSTRAINT "conversation_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "store"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "user" ADD CONSTRAINT "user_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "store"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "branch" ADD CONSTRAINT "branch_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "offer" ADD CONSTRAINT "offer_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "offer" ADD CONSTRAINT "offer_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "catalog_product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "sync_run" ADD CONSTRAINT "sync_run_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "store"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "conversation_needs" ADD CONSTRAINT "conversation_needs_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "recommendation_round" ADD CONSTRAINT "recommendation_round_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_image" ADD CONSTRAINT "user_image_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
