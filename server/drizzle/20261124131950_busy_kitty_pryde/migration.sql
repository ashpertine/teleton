ALTER TYPE "role" ADD VALUE 'left';--> statement-breakpoint
ALTER TABLE "group_user" ADD PRIMARY KEY ("userId", "groupId");
ALTER TABLE "read_message" DROP COLUMN "hasRead";--> statement-breakpoint
ALTER TABLE "message" ADD CONSTRAINT "message_group_fk" FOREIGN KEY ("userId","groupId") REFERENCES "group_user"("userId","groupId");
