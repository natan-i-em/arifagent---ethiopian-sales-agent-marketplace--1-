ALTER TABLE "Business"
ADD COLUMN "archivedAt" TIMESTAMP(3);

ALTER TABLE "SalesPartner"
ADD COLUMN "archivedAt" TIMESTAMP(3);

UPDATE "Business"
SET "archivedAt" = CURRENT_TIMESTAMP
WHERE "id" IN (
  'c6edd881-3490-4432-8e57-83e190b1c048',
  '6d3ebb74-b6e7-48e5-8909-8b05befb6a4b',
  '3b6d61a4-1dd2-431f-b1fc-2ce5c145cab9',
  '3fc49b4b-f987-4284-8270-af2734da82e0',
  '9ea55d6c-92d9-4b21-9e3e-cce1068e6883',
  '2bada93f-0448-47f3-b70f-bb644f922b5e'
)
AND "archivedAt" IS NULL
AND (
  "contactEmail" LIKE '%@test.azwari.et'
  OR "tinNumber" LIKE 'TIN-%'
)
AND ("name" LIKE 'Test Merchant %' OR "name" LIKE 'Concurrent Biz %');

UPDATE "SalesPartner"
SET "archivedAt" = CURRENT_TIMESTAMP
WHERE "id" IN (
  'b08ccd9f-e576-4180-b4df-11a5e8c4d1b8',
  '6bbc6cf9-1edd-4e3a-8ca5-d08ce1d5e71f',
  'd9d94f55-9edd-49e2-93f9-63e8e805fb3f'
)
AND "archivedAt" IS NULL
AND "fullName" LIKE 'Test Agent %'
AND "referralCode" LIKE 'REF-%';

INSERT INTO "AuditLog" (
  "id",
  "actorRole",
  "actorName",
  "action",
  "entityType",
  "entityId",
  "description",
  "businessId"
)
SELECT
  gen_random_uuid()::text,
  'system',
  'Test account cleanup',
  'ARCHIVE_TEST_ACCOUNT',
  'Business',
  "id",
  'Archived confirmed automated test merchant profile; financial ledger and wallet retained.',
  "id"
FROM "Business"
WHERE "archivedAt" IS NOT NULL
  AND "id" IN (
    'c6edd881-3490-4432-8e57-83e190b1c048',
    '6d3ebb74-b6e7-48e5-8909-8b05befb6a4b',
    '3b6d61a4-1dd2-431f-b1fc-2ce5c145cab9',
    '3fc49b4b-f987-4284-8270-af2734da82e0',
    '9ea55d6c-92d9-4b21-9e3e-cce1068e6883',
    '2bada93f-0448-47f3-b70f-bb644f922b5e'
  );

INSERT INTO "AuditLog" (
  "id",
  "actorRole",
  "actorName",
  "action",
  "entityType",
  "entityId",
  "description"
)
SELECT
  gen_random_uuid()::text,
  'system',
  'Test account cleanup',
  'ARCHIVE_TEST_ACCOUNT',
  'SalesPartner',
  "id",
  'Archived confirmed automated test sales-agent profile; financial ledger and wallet retained.'
FROM "SalesPartner"
WHERE "archivedAt" IS NOT NULL
  AND "id" IN (
    'b08ccd9f-e576-4180-b4df-11a5e8c4d1b8',
    '6bbc6cf9-1edd-4e3a-8ca5-d08ce1d5e71f',
    'd9d94f55-9edd-49e2-93f9-63e8e805fb3f'
  );
