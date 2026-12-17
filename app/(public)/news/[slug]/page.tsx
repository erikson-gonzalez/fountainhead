import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db, newsTable } from "@workspace/db";
import { asc, desc, eq, gt, lt } from "drizzle-orm";
import { ArrowLeft, ArrowRight, Calendar } from "lucide-react";

// Pure Server — post plus its publishedAt neighbours via Drizzle, no client JS.
export const dynamic = "force-dynamic";

const getPost = cache(async (slug: string) => {
  const [post] = await db.select().from(newsTable).where(eq(newsTable.slug, slug)).limit(1);
  return post ?? null;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt ?? post.content.slice(0, 155),
    openGraph: {
      type: "article",
      publishedTime: post.publishedAt.toISOString(),
      ...(post.imageUrl ? { images: [post.imageUrl] } : {}),
    },
  };
}

export default async function NewsPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const neighbour = { slug: newsTable.slug, title: newsTable.title };
  const [[older], [newer]] = await Promise.all([
    db
      .select(neighbour)
      .from(newsTable)
      .where(lt(newsTable.publishedAt, post.publishedAt))
      .orderBy(desc(newsTable.publishedAt))
      .limit(1),
    db
      .select(neighbour)
      .from(newsTable)
      .where(gt(newsTable.publishedAt, post.publishedAt))
      .orderBy(asc(newsTable.publishedAt))
      .limit(1),
  ]);

  const navLinkClass =
    "inline-flex items-center text-white font-bold tracking-widest text-sm border-b border-transparent hover:border-white transition-colors pb-1";

  return (
    <div className="w-full pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto min-h-screen">
      <article className="flex flex-col gap-8 max-w-3xl">
        <Link href="/news" className={`${navLinkClass} uppercase self-start`}>
          <ArrowLeft className="w-4 h-4 mr-2" /> All entries
        </Link>

        <div className="flex items-center gap-4 text-sm text-primary font-bold uppercase tracking-wider">
          <Calendar className="w-4 h-4" />
          {new Date(post.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
        </div>

        <h1 className="font-display text-4xl md:text-5xl font-bold text-white">{post.title}</h1>

        {post.imageUrl && (
          <div className="aspect-[21/9] w-full bg-black overflow-hidden rounded-sm border border-white/5">
            <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="flex flex-col gap-6">
          {post.content.split(/\n{2,}/).map((para, i) => (
            <p key={i} className="text-muted-foreground text-lg leading-relaxed whitespace-pre-line">
              {para}
            </p>
          ))}
        </div>

        {(newer || older) && (
          <nav aria-label="More entries" className="flex flex-col sm:flex-row justify-between gap-6 border-t border-white/10 pt-8">
            {newer && (
              <Link href={`/news/${newer.slug}`} className={`${navLinkClass} self-start`}>
                <ArrowLeft className="w-4 h-4 mr-2 shrink-0" /> Newer: {newer.title}
              </Link>
            )}
            {older && (
              <Link href={`/news/${older.slug}`} className={`${navLinkClass} self-start sm:ml-auto sm:text-right`}>
                Older: {older.title} <ArrowRight className="w-4 h-4 ml-2 shrink-0" />
              </Link>
            )}
          </nav>
        )}
      </article>
    </div>
  );
}
