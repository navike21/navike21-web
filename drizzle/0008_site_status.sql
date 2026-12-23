CREATE TYPE "public"."site_mode" AS ENUM('live', 'coming_soon', 'maintenance');--> statement-breakpoint
CREATE TABLE "site_status_changes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mode" "site_mode" NOT NULL,
	"maintenance_until" timestamp with time zone,
	"changed_by_id" uuid,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_status" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"mode" "site_mode" NOT NULL,
	"maintenance_until" timestamp with time zone,
	"updated_by_id" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "site_status_single_row" CHECK ("site_status"."id" = 1)
);
--> statement-breakpoint
ALTER TABLE "site_status_changes" ADD CONSTRAINT "site_status_changes_changed_by_id_users_id_fk" FOREIGN KEY ("changed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site_status" ADD CONSTRAINT "site_status_updated_by_id_users_id_fk" FOREIGN KEY ("updated_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "site_status_changes_changed_at_idx" ON "site_status_changes" USING btree ("changed_at");