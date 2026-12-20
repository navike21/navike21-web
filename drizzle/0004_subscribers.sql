CREATE TYPE "public"."subscriber_source" AS ENUM('coming_soon');--> statement-breakpoint
CREATE TABLE "subscribers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text,
	"source" "subscriber_source" NOT NULL,
	"consent_at" timestamp with time zone NOT NULL,
	"ip_hash" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "subscribers_email_idx" ON "subscribers" USING btree ("email");--> statement-breakpoint
CREATE INDEX "subscribers_ip_created_idx" ON "subscribers" USING btree ("ip_hash","created_at");