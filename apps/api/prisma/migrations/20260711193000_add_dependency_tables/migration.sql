-- CreateEnum
CREATE TYPE "DependencyType" AS ENUM ('PRODUCTION', 'DEVELOPMENT');

-- CreateEnum
CREATE TYPE "DependencyUpdateStatus" AS ENUM ('SUCCESS', 'FAILED');

-- CreateTable
CREATE TABLE "project_dependencies" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "declared_version" VARCHAR(100) NOT NULL,
    "current_version" VARCHAR(100),
    "wanted_version" VARCHAR(100),
    "latest_version" VARCHAR(100),
    "type" "DependencyType" NOT NULL,
    "is_outdated" BOOLEAN NOT NULL DEFAULT false,
    "scanned_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_dependencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependency_scan_runs" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "total_count" INTEGER NOT NULL,
    "outdated_count" INTEGER NOT NULL,
    "scanned_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dependency_scan_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependency_update_runs" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "status" "DependencyUpdateStatus" NOT NULL,
    "package_manager" "PackageManager",
    "command" VARCHAR(255) NOT NULL,
    "stdout" TEXT,
    "stderr" TEXT,
    "started_at" TIMESTAMP(3) NOT NULL,
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dependency_update_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "project_dependencies_project_id_idx" ON "project_dependencies"("project_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_dependencies_project_id_name_type_key" ON "project_dependencies"("project_id", "name", "type");

-- CreateIndex
CREATE INDEX "dependency_scan_runs_project_id_scanned_at_idx" ON "dependency_scan_runs"("project_id", "scanned_at");

-- CreateIndex
CREATE INDEX "dependency_update_runs_project_id_started_at_idx" ON "dependency_update_runs"("project_id", "started_at");

-- AddForeignKey
ALTER TABLE "project_dependencies" ADD CONSTRAINT "project_dependencies_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependency_scan_runs" ADD CONSTRAINT "dependency_scan_runs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependency_update_runs" ADD CONSTRAINT "dependency_update_runs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
