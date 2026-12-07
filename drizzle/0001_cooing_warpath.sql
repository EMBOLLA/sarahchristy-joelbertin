ALTER TABLE "tickets" DROP CONSTRAINT "tickets_partner_matches_type";--> statement-breakpoint
ALTER TABLE "tickets" DROP CONSTRAINT "tickets_guest_id_guests_id_fk";
--> statement-breakpoint
DROP INDEX "tickets_match_key_idx";--> statement-breakpoint
DROP INDEX "tickets_guest_id_idx";--> statement-breakpoint
ALTER TABLE "tickets" ALTER COLUMN "guest_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_guest_id_guests_id_fk" FOREIGN KEY ("guest_id") REFERENCES "public"."guests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tickets" DROP COLUMN "ticket_type";--> statement-breakpoint
ALTER TABLE "tickets" DROP COLUMN "primary_name";--> statement-breakpoint
ALTER TABLE "tickets" DROP COLUMN "partner_name";--> statement-breakpoint
ALTER TABLE "tickets" DROP COLUMN "match_key";--> statement-breakpoint
ALTER TABLE "tickets" DROP COLUMN "partner_match_key";--> statement-breakpoint
ALTER TABLE "tickets" DROP COLUMN "match_status";--> statement-breakpoint
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_guest_id_unique" UNIQUE("guest_id");--> statement-breakpoint
DROP TYPE "public"."match_status";