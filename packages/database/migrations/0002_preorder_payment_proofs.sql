CREATE TABLE "preorder_payment_proofs" (
	"preorder_id" uuid PRIMARY KEY NOT NULL,
	"mime_type" varchar NOT NULL,
	"data" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "preorder_payment_proofs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "preorder_payment_proofs" ADD CONSTRAINT "preorder_payment_proofs_preorder_id_preorders_id_fk" FOREIGN KEY ("preorder_id") REFERENCES "public"."preorders"("id") ON DELETE cascade ON UPDATE no action;