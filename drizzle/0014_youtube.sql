CREATE TYPE "public"."youtube_category" AS ENUM('28', '27', '22');--> statement-breakpoint
CREATE TYPE "public"."youtube_video_status" AS ENUM('pending', 'uploading', 'scheduled', 'published', 'failed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."youtube_video_type" AS ENUM('video/mp4', 'video/quicktime', 'video/webm');--> statement-breakpoint
CREATE TABLE "youtube_connections" (
	"id" text PRIMARY KEY DEFAULT 'channel' NOT NULL,
	"channel_id" text NOT NULL,
	"channel_title" text NOT NULL,
	"refresh_token_sealed" text NOT NULL,
	"connected_by_id" uuid,
	"connected_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "youtube_videos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"category_id" "youtube_category" NOT NULL,
	"made_for_kids" boolean DEFAULT false NOT NULL,
	"contains_synthetic_media" boolean DEFAULT false NOT NULL,
	"publish_at" timestamp with time zone NOT NULL,
	"file_url" text NOT NULL,
	"file_pathname" text NOT NULL,
	"filename" text NOT NULL,
	"content_type" "youtube_video_type" NOT NULL,
	"size_bytes" bigint NOT NULL,
	"status" "youtube_video_status" DEFAULT 'pending' NOT NULL,
	"youtube_video_id" text,
	"attempts" integer DEFAULT 0 NOT NULL,
	"last_error" text,
	"next_attempt_at" timestamp with time zone,
	"locked_until" timestamp with time zone,
	"created_by_id" uuid,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "youtube_connections" ADD CONSTRAINT "youtube_connections_connected_by_id_users_id_fk" FOREIGN KEY ("connected_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "youtube_videos" ADD CONSTRAINT "youtube_videos_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "youtube_videos_status_next_idx" ON "youtube_videos" USING btree ("status","next_attempt_at");--> statement-breakpoint
CREATE INDEX "youtube_videos_publish_at_idx" ON "youtube_videos" USING btree ("publish_at");