CREATE TABLE "public"."VisitorEvent" (
    "id" TEXT NOT NULL,
    "visitorHash" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "visitDay" VARCHAR(10) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VisitorEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "VisitorEvent_visitDay_visitorHash_path_key"
    ON "public"."VisitorEvent"("visitDay", "visitorHash", "path");
CREATE INDEX "VisitorEvent_createdAt_idx"
    ON "public"."VisitorEvent"("createdAt");
CREATE INDEX "VisitorEvent_path_createdAt_idx"
    ON "public"."VisitorEvent"("path", "createdAt");
