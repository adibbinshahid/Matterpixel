import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export type PostMeta = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  /** Last substantive revision, when there has been one (ISO date). */
  updated?: string;
  tag: string;
  readingTime: string;
  /** Frontmatter `pinned: n` lifts a post to the top of /insights, lowest n
   * first. Unpinned posts follow, newest first. */
  pinned?: number;
};

function estimateReadingTime(content: string): string {
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export type TocItem = { id: string; text: string };

export function extractToc(content: string): TocItem[] {
  const matches = [...content.matchAll(/^##\s+(.+)$/gm)];
  return matches.map((m) => ({ text: m[1].trim(), id: slugifyHeading(m[1].trim()) }));
}

export function getAllPosts(): PostMeta[] {
  const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx"));
  const posts = files.map((file) => {
    const slug = file.replace(/\.mdx$/, "");
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf-8");
    const { data, content } = matter(raw);
    return {
      slug,
      title: data.title as string,
      excerpt: data.excerpt as string,
      date: data.date as string,
      updated: (data.updated as string | undefined) ?? undefined,
      tag: data.tag as string,
      readingTime: estimateReadingTime(content),
      pinned: typeof data.pinned === "number" ? data.pinned : undefined,
    };
  });
  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

/** /insights listing order: pinned posts first (by pin number), then the
 * rest newest first. Only the index uses this; related posts and the
 * sitemap keep plain date order. */
export function getListedPosts(): PostMeta[] {
  const all = getAllPosts();
  const pinned = all.filter((p) => p.pinned !== undefined).sort((a, b) => a.pinned! - b.pinned!);
  return [...pinned, ...all.filter((p) => p.pinned === undefined)];
}

export function getPostBySlug(slug: string) {
  const filePath = path.join(POSTS_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);
  return {
    slug,
    title: data.title as string,
    excerpt: data.excerpt as string,
    date: data.date as string,
    updated: (data.updated as string | undefined) ?? undefined,
    tag: data.tag as string,
    readingTime: estimateReadingTime(content),
    content,
    toc: extractToc(content),
  };
}

/** "Feb 24, 2026 · 4 min read" — the one date line every post card uses. */
export function formatPostMeta(date: string, readingTime: string): string {
  const day = new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  return `${day} · ${readingTime}`;
}
