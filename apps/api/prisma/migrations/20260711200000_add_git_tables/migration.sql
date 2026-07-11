-- CreateEnum
CREATE TYPE "GitOperationType" AS ENUM ('PULL', 'COMMIT', 'PUSH');

-- CreateEnum
CREATE TYPE "GitOperationStatus" AS ENUM ('SUCCESS', 'FAILED');

-- CreateTable
CREATE TABLE "git_operation_runs" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "operation" "GitOperationType" NOT NULL,
    "status" "GitOperationStatus" NOT NULL,
    "command" VARCHAR(255) NOT NULL,
    "message" VARCHAR(500),
    "stdout" TEXT,
    "stderr" TEXT,
    "exit_code" INTEGER,
    "started_at" TIMESTAMP(3) NOT NULL,
    "completed_at" TIMESTAMP(3),
    "duration_ms" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "git_operation_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "git_operation_runs_project_id_started_at_idx" ON "git_operation_runs"("project_id", "started_at");

-- AddForeignKey
ALTER TABLE "git_operation_runs" ADD CONSTRAINT "git_operation_runs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
