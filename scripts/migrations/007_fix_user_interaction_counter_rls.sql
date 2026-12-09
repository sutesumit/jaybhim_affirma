-- ============================================================
-- Migration 007: Fix RLS Counter Trigger Failures (PG 17.6)
-- Replaces inline auth.uid() with PL/pgSQL helper to prevent
-- PostgreSQL 17.6 inlining behavior that breaks RLS policy
-- evaluation inside SECURITY INVOKER trigger functions.
-- ============================================================

-- 1. Create helper function that wraps auth.uid() comparison
CREATE OR REPLACE FUNCTION public.rls_user_matches_auth_uid(input_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = public, auth
AS $$
BEGIN
  RETURN auth.uid() = input_user_id;
END;
$$;

-- 2. Replace policies on user_interaction_counters
DROP POLICY IF EXISTS "Users can insert own counter" ON public.user_interaction_counters;
DROP POLICY IF EXISTS "Users can update own counter" ON public.user_interaction_counters;

CREATE POLICY "Users can insert own counter"
ON public.user_interaction_counters
FOR INSERT
TO public
WITH CHECK (public.rls_user_matches_auth_uid(user_id));

CREATE POLICY "Users can update own counter"
ON public.user_interaction_counters
FOR UPDATE
TO public
USING (public.rls_user_matches_auth_uid(user_id))
WITH CHECK (public.rls_user_matches_auth_uid(user_id));

-- 3. Drop temporary diagnostic function
DROP FUNCTION IF EXISTS public._rls_debug_fn(uuid);
