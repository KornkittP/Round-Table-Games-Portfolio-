ALTER TABLE "preorders" DROP CONSTRAINT "preorders_quantity_range";--> statement-breakpoint
ALTER TABLE "preorders" ADD CONSTRAINT "preorders_quantity_range" CHECK ("preorders"."quantity" >= 1 and ("preorders"."game_slug" = 'tangmo-tangmo-tangmo' or "preorders"."quantity" <= 10));
--> statement-breakpoint
DROP TRIGGER check_tangmo_allocation ON public.preorders;
--> statement-breakpoint
DROP FUNCTION public.check_tangmo_allocation();
