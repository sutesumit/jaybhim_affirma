-- ============================================================
-- Migration 005: fulfillment columns on orders table
-- Description: Add nullable fulfillment tracking columns to
--              orders. These are set by admin/manual processes
--              later; the thin slice does not write them.
--              Idempotent — uses DO blocks + IF NOT EXISTS.
-- ============================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'orders'
      AND column_name = 'fulfillment_status'
  ) THEN
    ALTER TABLE public.orders
      ADD COLUMN fulfillment_status TEXT DEFAULT NULL;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'orders'
      AND column_name = 'tracking_company'
  ) THEN
    ALTER TABLE public.orders
      ADD COLUMN tracking_company TEXT DEFAULT NULL;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'orders'
      AND column_name = 'tracking_url'
  ) THEN
    ALTER TABLE public.orders
      ADD COLUMN tracking_url TEXT DEFAULT NULL;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'orders'
      AND column_name = 'tracking_number'
  ) THEN
    ALTER TABLE public.orders
      ADD COLUMN tracking_number TEXT DEFAULT NULL;
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'orders'
      AND column_name = 'cancelled_at'
  ) THEN
    ALTER TABLE public.orders
      ADD COLUMN cancelled_at TIMESTAMPTZ DEFAULT NULL;
  END IF;
END
$$;

COMMENT ON COLUMN public.orders.fulfillment_status IS 'Current fulfillment state: shipped | delivered (nullable = not yet fulfilled)';
COMMENT ON COLUMN public.orders.tracking_company IS 'Courier company name (e.g. India Post, DTDC)';
COMMENT ON COLUMN public.orders.tracking_url IS 'Public tracking link for the shipment';
COMMENT ON COLUMN public.orders.tracking_number IS 'Tracking / AWB number';
COMMENT ON COLUMN public.orders.cancelled_at IS 'Timestamp when the order was cancelled by user or system';
