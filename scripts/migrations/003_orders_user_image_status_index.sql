-- ============================================================
-- Migration 003: add composite index with status for order lookups
-- Description: Speeds up findLatestByUserAndImage queries which
--              filter by (user_id, image_filename, status) and
--              order by created_at DESC. The existing index
--              idx_orders_user_image lacks the status column,
--              causing in-memory filtering.
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_orders_user_image_status
  ON public.orders (user_id, image_filename, status, created_at DESC);
