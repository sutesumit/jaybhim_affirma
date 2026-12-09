import type { SupabaseClient } from "@supabase/supabase-js";
import type { OrderRow, OrderEventRow, InsertEventInput } from "../types";
import type { CreatePendingOrderInput, UpdateToPaidInput } from "../repository";

export interface IOrderRepository {
  cancelPendingForUserAndImage(
    supabase: SupabaseClient,
    userId: string,
    imageFilename: string,
  ): Promise<{ error: unknown }>;

  findAllByUserAndImage(
    supabase: SupabaseClient,
    userId: string,
    imageFilename: string,
  ): Promise<{ data: OrderRow[]; error: unknown }>;

  findById(
    supabase: SupabaseClient,
    userId: string,
    orderId: string,
  ): Promise<{ data: OrderRow | null; error: unknown }>;

  findByRazorpayOrderId(
    supabase: SupabaseClient,
    razorpayOrderId: string,
  ): Promise<OrderRow | null>;

  insertPending(
    supabase: SupabaseClient,
    input: CreatePendingOrderInput,
  ): Promise<{ data: { id: string } | null; error: unknown }>;

  updateToPaid(
    supabase: SupabaseClient,
    input: UpdateToPaidInput,
  ): Promise<{ data: OrderRow | null; error: unknown; raceRecovered?: boolean }>;

  insertEvent(
    supabase: SupabaseClient,
    input: InsertEventInput,
  ): Promise<{ data: OrderEventRow | null; error: unknown }>;

  findEventsByOrderId(
    supabase: SupabaseClient,
    orderId: string,
  ): Promise<{ data: OrderEventRow[]; error: unknown }>;

  findEventByMetadataKey(
    supabase: SupabaseClient,
    key: string,
    value: string,
  ): Promise<OrderEventRow | null>;

  updateToCancelled(
    supabase: SupabaseClient,
    orderId: string,
  ): Promise<{ data: OrderRow | null; error: unknown }>;
}
