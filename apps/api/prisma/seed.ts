import { PrismaClient, UserRole, AiProviderType } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@guardian.dev';
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'Admin@Guardian123';
  const name = process.env.SEED_ADMIN_NAME ?? 'System Admin';

  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });

  await prisma.user.upsert({
    where: { email },
    update: {
      name,
      passwordHash,
      role: UserRole.ADMIN,
      deletedAt: null,
    },
    create: {
      email,
      name,
      passwordHash,
      role: UserRole.ADMIN,
    },
  });

  await prisma.workspace.upsert({
    where: { slug: 'default' },
    update: {
      name: 'Default',
      description: 'Default monitoring workspace',
      deletedAt: null,
    },
    create: {
      name: 'Default',
      slug: 'default',
      description: 'Default monitoring workspace',
    },
  });

  const providers = [
    { slug: 'mock', name: 'Mock Provider', type: AiProviderType.MOCK },
    { slug: 'ollama', name: 'Ollama', type: AiProviderType.OLLAMA },
    { slug: 'openai', name: 'OpenAI', type: AiProviderType.OPENAI },
    { slug: 'hermes', name: 'Hermes', type: AiProviderType.HERMES },
  ] as const;

  for (const provider of providers) {
    await prisma.aiProvider.upsert({
      where: { slug: provider.slug },
      update: { name: provider.name, type: provider.type, isActive: true },
      create: { name: provider.name, slug: provider.slug, type: provider.type },
    });
  }

  console.log(`Seeded admin user: ${email}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
