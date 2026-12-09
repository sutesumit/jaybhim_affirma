-- ============================================================
-- Migration 004: order_events table
-- Description: Append-only audit log for order lifecycle events.
--              Each status transition, webhook receipt, or error
--              writes a row here. Used for idempotency (webhook
--              dedup) and future order history display.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.order_events (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  event         TEXT NOT NULL,
  metadata      JSONB DEFAULT '{}'::jsonb,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_order_events_order_id
  ON public.order_events (order_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_order_events_event
  ON public.order_events (event);

CREATE INDEX IF NOT EXISTS idx_order_events_created_at
  ON public.order_events (created_at);

-- Idempotency: prevent duplicate webhook events. Only webhook rows carry
-- the webhook_event_id key so the partial unique index skips all other rows.
CREATE UNIQUE INDEX IF NOT EXISTS idx_order_events_webhook_dedup
  ON public.order_events (order_id, ((metadata->>'webhook_event_id')))
  WHERE metadata->>'webhook_event_id' IS NOT NULL;

ALTER TABLE public.order_events ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'order_events'
      AND policyname = 'Users can view their own order events'
  ) THEN
    CREATE POLICY "Users can view their own order events"
      ON public.order_events
      FOR SELECT
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.orders
          WHERE orders.id = order_events.order_id
            AND orders.user_id = auth.uid()
        )
      );
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'order_events'
      AND policyname = 'Users can insert their own order events'
  ) THEN
    CREATE POLICY "Users can insert their own order events"
      ON public.order_events
      FOR INSERT
      TO authenticated
      WITH CHECK (
        EXISTS (
          SELECT 1 FROM public.orders
          WHERE orders.id = order_events.order_id
            AND orders.user_id = auth.uid()
        )
      );
  END IF;
END
$$;

COMMENT ON TABLE public.order_events IS 'Append-only audit log for order lifecycle events';
