import type { Metadata } from "next";
import Link from "next/link";
import { db, newsTable } from "@workspace/db";
import { desc, sql } from "drizzle-orm";
import { ArrowRight, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "@/components/ui/pagination";

// §1: Pure Server — pagination via searchParams, no client JS. Data via Drizzle
// (mirrors GET /api/news order/limit). searchParams is async in Next 15.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "News", description: "Latest news from Fountainhead." };

const PAGE_SIZE = 10;

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Math.floor(Number(pageParam)) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const [posts, totalResult] = await Promise.all([
    db.select().from(newsTable).orderBy(desc(newsTable.publishedAt)).limit(PAGE_SIZE).offset(offset),
    db.select({ count: sql<number>`count(*)::int` }).from(newsTable),
  ]);
  const total = totalResult[0]?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="w-full pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto min-h-screen">
      <h1 className="font-display text-4xl md:text-5xl font-bold text-white uppercase tracking-wider mb-12">Latest Transmission</h1>

      <div className="space-y-16">
        {total === 0 && <p className="text-muted-foreground text-lg">No entries yet.</p>}
        {posts.length === 0 && total > 0 && <p className="text-muted-foreground text-lg">No entries on this page.</p>}
        {posts.map((post) => (
          <article key={post.id} className="group border-b border-white/10 pb-16">
            {post.imageUrl && (
              <div className="aspect-[21/9] w-full bg-black mb-8 overflow-hidden rounded-sm border border-white/5">
                <img src={post.imageUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80 group-hover:opacity-100" />
              </div>
            )}

            <div className="flex items-center gap-4 text-sm text-primary font-bold uppercase tracking-wider mb-4">
              <Calendar className="w-4 h-4" />
              {new Date(post.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
            </div>

            <h2 className="font-display text-3xl font-bold text-white mb-4 group-hover:text-primary transition-colors">
              <Link href={`/news/${post.slug}`}>{post.title}</Link>
            </h2>

            <p className="text-muted-foreground text-lg mb-6 leading-relaxed">
              {post.excerpt || post.content.substring(0, 150) + "..."}
            </p>

            <Link href={`/news/${post.slug}`} className="inline-flex items-center text-white font-bold tracking-widest uppercase text-sm border-b border-transparent hover:border-white transition-colors pb-1">
              Read Full Entry <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </article>
        ))}
      </div>

      {total > 0 && (totalPages > 1 || page > totalPages) && (
        <Pagination className="mt-16">
          <PaginationContent className="gap-4">
            {page > 1 && (
              <PaginationItem>
                <PaginationLink href={`/news?page=${page - 1}`} size="default" className="gap-1 pl-2.5">
                  <ChevronLeft className="h-4 w-4" />
                  <span>Newer</span>
                </PaginationLink>
              </PaginationItem>
            )}
            <PaginationItem>
              <span className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
            </PaginationItem>
            {page < totalPages && (
              <PaginationItem>
                <PaginationLink href={`/news?page=${page + 1}`} size="default" className="gap-1 pr-2.5">
                  <span>Older</span>
                  <ChevronRight className="h-4 w-4" />
                </PaginationLink>
              </PaginationItem>
            )}
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
