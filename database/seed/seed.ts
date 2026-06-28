import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const company = await prisma.company.upsert({
    where: { slug: 'demo-manufacturing' },
    update: {},
    create: {
      name: 'Demo Manufacturing Pvt Ltd',
      slug: 'demo-manufacturing'
    }
  });

  const role = await prisma.role.upsert({
    where: { code: 'platform_admin' },
    update: {},
    create: {
      code: 'platform_admin',
      name: 'Platform Admin',
      description: 'Full access to Prodio AI'
    }
  });

  const user = await prisma.user.upsert({
    where: { email: 'admin@prodio.ai' },
    update: {},
    create: {
      companyId: company.id,
      email: 'admin@prodio.ai',
      fullName: 'Prodio Admin',
      passwordHash: await bcrypt.hash('ChangeMe123!', 12)
    }
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: user.id, roleId: role.id } },
    update: {},
    create: { userId: user.id, roleId: role.id }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
