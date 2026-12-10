ALTER TABLE "SmsLog"
ADD COLUMN "gatewayCalled" BOOLEAN;

CREATE INDEX "SmsLog_gatewayCalled_createdAt_idx"
ON "SmsLog"("gatewayCalled", "createdAt");
