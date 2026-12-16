CREATE TYPE "public"."project_category" AS ENUM('web', 'apps', 'brand', 'marketing');--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"client" text DEFAULT '' NOT NULL,
	"category" "project_category" NOT NULL,
	"work_type" text DEFAULT '' NOT NULL,
	"year_from" integer NOT NULL,
	"year_to" integer,
	"summary" text DEFAULT '' NOT NULL,
	"site_url" text,
	"cover_media_id" uuid,
	"sections" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"gallery_media_ids" uuid[] DEFAULT '{}'::uuid[] NOT NULL,
	"seo_title" text DEFAULT '' NOT NULL,
	"seo_description" text DEFAULT '' NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"position" integer NOT NULL,
	"published" jsonb,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_cover_media_id_media_assets_id_fk" FOREIGN KEY ("cover_media_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "projects_position_idx" ON "projects" USING btree ("position");