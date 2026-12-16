import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Idempotent: safe to re-run. Demo users are keyed by email, threads and
// posts by title+author, so a second seed inserts nothing new.
async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: { email: "admin@example.com", name: "admin", role: "admin" },
  });
  const mod = await prisma.user.upsert({
    where: { email: "mod@example.com" },
    update: {},
    create: { email: "mod@example.com", name: "mod", role: "mod" },
  });
  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: { email: "user@example.com", name: "demo-user", role: "user" },
  });

  const threads = [
    { title: "Welcome to forum-for-nerds", category: "Off-Topic", authorId: admin.id, pinned: true,
      content: "Forum #N. The previous nine attempts are in the archive folder; this one boots." },
    { title: "Your hosting stack in 2026?", category: "Hosting", authorId: user.id,
      content: "Pure Docker and KVM, or did a PaaS finally win you over?" },
    { title: "ShadowUnity: no reset since 2022", category: "Minecraft/ShadowUnity", authorId: mod.id,
      content: "play.shadowunity.de — the world keeps growing." },
    { title: "Which coding agent do you actually trust?", category: "AI", authorId: user.id,
      content: "Small reversible changes, or let it run overnight?" },
  ];
  for (const thread of threads) {
    const existing = await prisma.thread.findFirst({
      where: { title: thread.title, authorId: thread.authorId },
    });
    if (!existing) {
      await prisma.thread.create({ data: { ...thread, lastReply: new Date() } });
    }
  }

  const postTitle = "Why this forum exists (again)";
  const existingPost = await prisma.post.findFirst({
    where: { title: postTitle, authorId: admin.id },
  });
  if (!existingPost) {
    await prisma.post.create({
      data: {
        title: postTitle,
        content: "Ten predecessors, one repo. Self-hosting is the point.",
        excerpt: "Ten predecessors, one repo.",
        published: true,
        featured: true,
        status: "published",
        category: "Off-Topic",
        authorId: admin.id,
      },
    });
  }

  const [users, threadCount, postCount] = await Promise.all([
    prisma.user.count(), prisma.thread.count(), prisma.post.count(),
  ]);
  console.log(`Seeded: ${users} users, ${threadCount} threads, ${postCount} posts.`);
}

main()
  .catch((error) => { console.error(error); process.exit(1); })
  .finally(() => prisma.$disconnect());
