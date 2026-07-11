-- CreateEnum
CREATE TYPE "AgentRunStatus" AS ENUM ('SUCCESS', 'FAILED', 'CANCELLED', 'RUNNING');

-- CreateEnum
CREATE TYPE "AgentRunTrigger" AS ENUM (
  'MANUAL',
  'CRON',
  'BUILD_FAILED',
  'SCAN_COMPLETED',
  'DEPENDENCY_UPDATE'
);

-- CreateTable
CREATE TABLE "project_agent_runs" (
  "id" UUID NOT NULL,
  "agent_id" UUID NOT NULL,
  "status" "AgentRunStatus" NOT NULL,
  "trigger_type" "AgentRunTrigger" NOT NULL,
  "input" TEXT,
  "output" TEXT,
  "started_at" TIMESTAMP(3) NOT NULL,
  "finished_at" TIMESTAMP(3),
  "duration_ms" INTEGER,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "project_agent_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "project_agent_runs_agent_id_started_at_idx" ON "project_agent_runs"("agent_id", "started_at");

-- AddForeignKey
ALTER TABLE "project_agent_runs"
ADD CONSTRAINT "project_agent_runs_agent_id_fkey"
FOREIGN KEY ("agent_id") REFERENCES "project_agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
