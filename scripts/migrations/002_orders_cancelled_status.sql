-- ============================================================
-- Migration 002: add cancelled status to orders table
-- Description: Allow orders to be marked as cancelled when
--              a newer pending order replaces them.
-- ============================================================

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_status_check,
  ADD CONSTRAINT orders_status_check
    CHECK (status IN ('pending', 'paid', 'cancelled'));
