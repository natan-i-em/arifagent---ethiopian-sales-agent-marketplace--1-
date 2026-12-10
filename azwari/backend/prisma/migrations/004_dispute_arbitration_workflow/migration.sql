ALTER TYPE "DisputeStatus" ADD VALUE IF NOT EXISTS 'AWAITING_EVIDENCE';

ALTER TABLE "Dispute"
ADD COLUMN "previousOrderStatus" TEXT,
ADD COLUMN "resolutionDecision" TEXT,
ADD COLUMN "resolutionNote" TEXT;

CREATE TABLE "DisputeEvidence" (
  "id" TEXT NOT NULL,
  "disputeId" TEXT NOT NULL,
  "evidenceType" TEXT NOT NULL,
  "content" TEXT NOT NULL,
  "attachmentUrl" TEXT,
  "submittedByRole" TEXT NOT NULL,
  "submittedByName" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DisputeEvidence_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "DisputeEvidence_disputeId_fkey"
    FOREIGN KEY ("disputeId") REFERENCES "Dispute"("id")
    ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "DisputeEvidence_disputeId_createdAt_idx"
ON "DisputeEvidence"("disputeId", "createdAt");
