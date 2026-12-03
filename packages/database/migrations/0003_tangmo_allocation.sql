UPDATE public.games SET price_thb = 390 WHERE slug = 'tangmo-tangmo-tangmo';
--> statement-breakpoint
-- The 19-copy allocation excludes the demo, gift and studio reserve.
CREATE FUNCTION public.tangmo_remaining() RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT (19 - COALESCE(SUM(quantity), 0))::integer FROM public.preorders
  WHERE game_slug = 'tangmo-tangmo-tangmo' AND status <> 'CANCELLED'
$$;
--> statement-breakpoint
CREATE FUNCTION public.check_tangmo_allocation() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM 1 FROM public.games WHERE slug = NEW.game_slug FOR UPDATE;
  IF public.tangmo_remaining() < 0 THEN
    RAISE EXCEPTION 'Tangmo allocation exceeded' USING ERRCODE = '23514', CONSTRAINT = 'tangmo_allocation';
  END IF;
  RETURN NULL;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER check_tangmo_allocation AFTER INSERT OR UPDATE OF quantity, status, game_slug
ON public.preorders FOR EACH ROW
WHEN (NEW.game_slug = 'tangmo-tangmo-tangmo' AND NEW.status <> 'CANCELLED')
EXECUTE FUNCTION public.check_tangmo_allocation();
