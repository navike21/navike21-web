ALTER TYPE "public"."media_content_type" ADD VALUE 'image/svg+xml';--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "logo_media_id" uuid;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_logo_media_id_media_assets_id_fk" FOREIGN KEY ("logo_media_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;