CREATE TABLE "portfolio_activity_counts" (
	"event" varchar PRIMARY KEY NOT NULL,
	"total" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "portfolio_activity_counts" ENABLE ROW LEVEL SECURITY;