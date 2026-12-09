-- Add GIN index on order_events.metadata for webhook idempotency queries
-- findEventByMetadataKey uses metadata->>key which benefits from a GIN index
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_order_events_metadata_gin
  ON order_events USING GIN (metadata);
