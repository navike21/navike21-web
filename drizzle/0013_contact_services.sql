ALTER TABLE "contact_messages" ALTER COLUMN "service" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "services" "service_interest"[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
-- Messages from before keep their single answer in the new list.
UPDATE "contact_messages" SET "services" = ARRAY["service"] WHERE "service" IS NOT NULL AND cardinality("services") = 0;
