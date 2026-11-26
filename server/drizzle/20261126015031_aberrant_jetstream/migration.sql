ALTER TABLE "friend" ADD PRIMARY KEY ("fromUserId","toUserId");--> statement-breakpoint
ALTER TABLE "read_message" ADD PRIMARY KEY ("readByUserId","messageId");