import { getPrisma } from "@/lib/prisma";

// The board index reads live counts, so never prerender it at build time
// (the build machine has no database).
export const dynamic = "force-dynamic";

type ThreadRow = {
  id: string; title: string; category: string | null;
  pinned: boolean; locked: boolean; votes: number;
  author: { name: string | null; email: string };
  _count: { replies: number };
};
type PostRow = {
  id: string; title: string; excerpt: string | null; featured: boolean;
  author: { name: string | null; email: string };
};

const CATEGORIES = ["Hosting", "Minecraft/ShadowUnity", "AI", "Off-Topic"];

export default async function Home() {
  const prisma = getPrisma();
  const [threads, posts, users] = await Promise.all([
    prisma.thread.findMany({
      orderBy: [{ pinned: "desc" }, { lastReply: "desc" }, { createdAt: "desc" }],
      include: { author: { select: { name: true, email: true } }, _count: { select: { replies: true } } },
      take: 20,
    }),
    prisma.post.findMany({
      where: { status: "published" },
      orderBy: { createdAt: "desc" },
      include: { author: { select: { name: true, email: true } } },
      take: 5,
    }),
    prisma.user.count(),
  ]);

  return (
    <main className="board">
      <header className="masthead">
        <h1>forum-for-nerds</h1>
        <p>Forum #N — a nerd forum with a blog attached. Self-hosted, on purpose.</p>
        <p className="stats">
          {threads.length} threads · {posts.length} published posts · {users} members
        </p>
      </header>

      <section aria-label="Categories">
        <h2>Categories</h2>
        <ul className="categories">
          {CATEGORIES.map((category) => (
            <li key={category}>
              <span>{category}</span>
              <span className="count">
                {threads.filter((t: { category: string | null }) => t.category === category).length} threads
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Latest threads">
        <h2>Latest threads</h2>
        {threads.length === 0 ? (
          <p>No threads yet — run <code>npm run db:seed</code> for demo content.</p>
        ) : (
          <ul className="threads">
            {threads.map((thread: ThreadRow) => (
              <li key={thread.id}>
                <span className="thread-title">
                  {thread.pinned ? "📌 " : ""}{thread.title}
                  {thread.locked ? " 🔒" : ""}
                </span>
                <span className="thread-meta">
                  {thread.category ?? "—"} · by {thread.author.name ?? thread.author.email} ·{" "}
                  {thread._count.replies} replies · {thread.votes} votes
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="From the blog">
        <h2>From the blog</h2>
        {posts.length === 0 ? (
          <p>Nothing published yet.</p>
        ) : (
          <ul className="threads">
            {posts.map((post: PostRow) => (
              <li key={post.id}>
                <span className="thread-title">{post.featured ? "⭐ " : ""}{post.title}</span>
                <span className="thread-meta">
                  {post.excerpt ?? ""} — {post.author.name ?? post.author.email}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
