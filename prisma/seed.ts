import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create a test user
  const hashedPassword = await bcrypt.hash('password123', 12);

  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      passwordHash: hashedPassword,
      firstName: 'Test',
      lastName: 'User',
      emailVerified: true,
    },
  });

  console.log('Created user:', user);

  // Create some sample posts
  const post1 = await prisma.post.create({
    data: {
      userId: user.id,
      title: 'Welcome to Social Media Platform',
      content:
        'This is our first post on the social media publishing platform! 🎉',
      postType: 'TEXT',
      status: 'DRAFT',
    },
  });

  const post2 = await prisma.post.create({
    data: {
      userId: user.id,
      title: 'Product Launch Announcement',
      content:
        'Excited to announce our new product launch! Check it out: #ProductLaunch #Innovation',
      postType: 'TEXT',
      status: 'DRAFT',
      mediaUrls: ['https://example.com/image1.jpg'],
    },
  });

  console.log('Created posts:', { post1, post2 });

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
