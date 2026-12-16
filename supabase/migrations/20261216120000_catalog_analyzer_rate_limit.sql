-- ═══════════════════════════════════════════════════════════
-- AI QUOTA (spend guard for paid edge functions)
--
-- catalog-analyzer calls a paid model and is reachable with the publishable
-- key, so it counts every call here before making one. Counting in Postgres
-- holds across edge-function isolates, which in-memory counters do not.
--
-- client_hash is a salted SHA-256 of the caller's IP, computed in the edge
-- function; no raw IP is ever stored. The site-wide row uses client_hash '*'.
-- Rows older than two days are deleted on each call, so the table stays tiny.
-- ═══════════════════════════════════════════════════════════
CREATE TABLE public.ai_quota_usage (
  function_name TEXT NOT NULL,
  client_hash TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  hits INTEGER NOT NULL DEFAULT 0 CHECK (hits >= 0),
  PRIMARY KEY (function_name, client_hash, window_start)
);

-- ═══════════════════════════════════════════════════════════
-- RLS: on, with no policies, so anon and authenticated can neither read nor
-- write. Table privileges are revoked as well, so a policy added by mistake
-- later still grants nothing. Only the SECURITY DEFINER function below and
-- the service role touch the table.
-- ═══════════════════════════════════════════════════════════
ALTER TABLE public.ai_quota_usage ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.ai_quota_usage FROM PUBLIC, anon, authenticated;

-- ═══════════════════════════════════════════════════════════
-- consume_ai_quota: check both limits and count the call, atomically.
--
-- Returns 'ok' (counted; go ahead), 'client' (this caller's hourly limit is
-- used up) or 'global' (the site-wide daily cap is used up). A refused call
-- is not counted. The advisory lock serialises callers of one function, so
-- two isolates cannot both take the last unit; at a few calls an hour the
-- lock costs nothing. Windows are UTC clock hours and UTC days.
-- ═══════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.consume_ai_quota(
  p_function TEXT,
  p_client_hash TEXT,
  p_client_limit INTEGER,
  p_global_limit INTEGER
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_hour TIMESTAMPTZ := date_trunc('hour', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
  v_day TIMESTAMPTZ := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
  v_client_hits INTEGER;
  v_global_hits INTEGER;
BEGIN
  IF p_function IS NULL OR p_client_hash IS NULL OR p_client_hash = '*'
     OR length(p_client_hash) > 128
     OR p_client_limit IS NULL OR p_client_limit < 0
     OR p_global_limit IS NULL OR p_global_limit < 0 THEN
    RAISE EXCEPTION 'consume_ai_quota: invalid arguments';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('consume_ai_quota:' || p_function));

  DELETE FROM public.ai_quota_usage
   WHERE function_name = p_function
     AND window_start < v_day - INTERVAL '1 day';

  SELECT hits INTO v_client_hits FROM public.ai_quota_usage
   WHERE function_name = p_function AND client_hash = p_client_hash AND window_start = v_hour;
  IF COALESCE(v_client_hits, 0) >= p_client_limit THEN
    RETURN 'client';
  END IF;

  SELECT hits INTO v_global_hits FROM public.ai_quota_usage
   WHERE function_name = p_function AND client_hash = '*' AND window_start = v_day;
  IF COALESCE(v_global_hits, 0) >= p_global_limit THEN
    RETURN 'global';
  END IF;

  INSERT INTO public.ai_quota_usage AS u (function_name, client_hash, window_start, hits)
  VALUES (p_function, p_client_hash, v_hour, 1), (p_function, '*', v_day, 1)
  ON CONFLICT (function_name, client_hash, window_start)
  DO UPDATE SET hits = u.hits + 1;

  RETURN 'ok';
END;
$$;

-- Functions are executable by PUBLIC by default, and Supabase's default
-- privileges also grant anon and authenticated. Take all of that back: only
-- the edge function, holding the service-role key, may spend quota.
REVOKE ALL ON FUNCTION public.consume_ai_quota(TEXT, TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_ai_quota(TEXT, TEXT, INTEGER, INTEGER) TO service_role;
