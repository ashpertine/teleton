ALTER TABLE "group" ADD COLUMN "dm_key" varchar;--> statement-breakpoint
ALTER TABLE "group" ADD CONSTRAINT "group_dm_key_key" UNIQUE("dm_key");