-- CreateEnum
CREATE TYPE "BuildStatus" AS ENUM ('SUCCESS', 'FAILED');

-- CreateTable
CREATE TABLE "build_runs" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "status" "BuildStatus" NOT NULL,
    "package_manager" "PackageManager",
    "command" VARCHAR(255) NOT NULL,
    "script_name" VARCHAR(100) NOT NULL DEFAULT 'build',
    "stdout" TEXT,
    "stderr" TEXT,
    "exit_code" INTEGER,
    "started_at" TIMESTAMP(3) NOT NULL,
    "completed_at" TIMESTAMP(3),
    "duration_ms" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "build_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "build_runs_project_id_started_at_idx" ON "build_runs"("project_id", "started_at");

-- AddForeignKey
ALTER TABLE "build_runs" ADD CONSTRAINT "build_runs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
