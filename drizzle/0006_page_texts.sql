CREATE TYPE "public"."text_page" AS ENUM('home', 'about', 'process', 'contact');--> statement-breakpoint
CREATE TABLE "page_texts" (
	"page" text_page PRIMARY KEY NOT NULL,
	"texts" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
