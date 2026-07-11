-- CreateEnum
CREATE TYPE "AiProviderType" AS ENUM ('OPENAI', 'OLLAMA', 'HERMES', 'MOCK');

-- CreateTable
CREATE TABLE "ai_providers" (
  "id" UUID NOT NULL,
  "name" VARCHAR(255) NOT NULL,
  "slug" VARCHAR(255) NOT NULL,
  "type" "AiProviderType" NOT NULL,
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "ai_providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_agents" (
  "id" UUID NOT NULL,
  "project_id" UUID NOT NULL,
  "provider_id" UUID NOT NULL,
  "name" VARCHAR(255) NOT NULL,
  "slug" VARCHAR(255) NOT NULL,
  "description" TEXT,
  "system_prompt" TEXT NOT NULL,
  "model" VARCHAR(255),
  "temperature" DECIMAL(3,2),
  "is_active" BOOLEAN NOT NULL DEFAULT true,
  "is_default" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "deleted_at" TIMESTAMP(3),

  CONSTRAINT "project_agents_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ai_providers_slug_key" ON "ai_providers"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "project_agents_slug_key" ON "project_agents"("slug");

-- CreateIndex
CREATE INDEX "project_agents_project_id_idx" ON "project_agents"("project_id");

-- AddForeignKey
ALTER TABLE "project_agents"
ADD CONSTRAINT "project_agents_project_id_fkey"
FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_agents"
ADD CONSTRAINT "project_agents_provider_id_fkey"
FOREIGN KEY ("provider_id") REFERENCES "ai_providers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
