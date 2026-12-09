CREATE TYPE "group_action" AS ENUM('INVITE_REJECT', 'INVITE_ACCEPT', 'ADMIN_SET', 'ADMIN_UNSET', 'MEMBER_LEAVE', 'MEMBER_INVITE');--> statement-breakpoint
CREATE TABLE "blocked_user" (
	"fromUserId" integer,
	"toUserId" integer,
	"dmId" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "blocked_user_pkey" PRIMARY KEY("fromUserId","toUserId")
);
--> statement-breakpoint
CREATE TABLE "group_activity_log" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "group_activity_log_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"groupId" integer NOT NULL,
	"actionUserId" integer,
	"targetUserId" integer,
	"action" "group_action" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "friend";--> statement-breakpoint
ALTER TABLE "blocked_user" ADD CONSTRAINT "blocked_user_fromUserId_user_id_fkey" FOREIGN KEY ("fromUserId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "blocked_user" ADD CONSTRAINT "blocked_user_toUserId_user_id_fkey" FOREIGN KEY ("toUserId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "blocked_user" ADD CONSTRAINT "blocked_user_dmId_group_id_fkey" FOREIGN KEY ("dmId") REFERENCES "group"("id") ON DELETE SET NULL ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "group_activity_log" ADD CONSTRAINT "group_activity_log_groupId_group_id_fkey" FOREIGN KEY ("groupId") REFERENCES "group"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "group_activity_log" ADD CONSTRAINT "group_activity_log_actionUserId_user_id_fkey" FOREIGN KEY ("actionUserId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "group_activity_log" ADD CONSTRAINT "group_activity_log_targetUserId_user_id_fkey" FOREIGN KEY ("targetUserId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;