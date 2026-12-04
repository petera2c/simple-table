"use client";

import React, { useMemo, useState } from "react";
import { SearchOutlined, CalendarOutlined, TagOutlined } from "@ant-design/icons";
import Link from "next/link";
import {
  BLOG_POSTS,
  BlogPostMetadata,
  getFrameworkIdFromTags,
} from "@/constants/blogPosts";
import {
  FRAMEWORK_HUB_BY_ID,
  FRAMEWORK_HUB_IDS,
  type HubFrameworkId,
} from "@/constants/frameworkIntegrationHub";
import PageWrapper from "@/components/PageWrapper";

type FrameworkFilter = HubFrameworkId | "all";

function BlogCard({ post }: { post: BlogPostMetadata }) {
  return (
    <div className="h-full bg-surface border border-line rounded-lg p-6">
      <Link href={`/blog/${post.slug}`} className="block">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-muted text-sm">
            <CalendarOutlined />
            <span>
              {(() => {
                // Parse YYYY-MM-DD format correctly without timezone conversion
                const [year, month, day] = post.createdAt.split("-").map(Number);
                const date = new Date(year, month - 1, day); // month is 0-indexed
                return date.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                });
              })()}
            </span>
          </div>

          <h3 className="mb-2 text-ink text-xl font-semibold">
            {post.title}
          </h3>

          <p className="text-muted mb-3 line-clamp-3">{post.description}</p>

          <div className="flex flex-wrap gap-1">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="border border-line text-muted px-2 py-1 rounded text-xs flex items-center gap-1"
              >
                <TagOutlined className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </div>
  );
}

interface BlogPageContentProps {
  /** Optional framework to pre-filter on. Used by /blog/topic/[framework] landing pages. */
  initialFramework?: FrameworkFilter;
  /** Hide the framework filter chips. Used by per-framework landing pages where the filter is fixed. */
  hideFrameworkFilter?: boolean;
  /** Optional H1 override for landing pages. */
  heading?: string;
  /** Optional intro paragraph override. */
  intro?: React.ReactNode;
  /** Extra posts (e.g. Soro RSS) merged into the index. Hand-authored posts win on slug clash. */
  extraPosts?: BlogPostMetadata[];
}

export default function BlogPageContent({
  initialFramework = "all",
  hideFrameworkFilter = false,
  heading,
  intro,
  extraPosts = [],
}: BlogPageContentProps = {}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [frameworkFilter, setFrameworkFilter] = useState<FrameworkFilter>(initialFramework);

  const sortedBlogPosts = useMemo(() => {
    const bySlug = new Map<string, BlogPostMetadata>();
    for (const post of extraPosts) {
      bySlug.set(post.slug, post);
    }
    // Hand-authored registry wins over RSS on conflicts.
    for (const post of BLOG_POSTS) {
      bySlug.set(post.slug, post);
    }
    return Array.from(bySlug.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [extraPosts]);

  const visiblePosts = useMemo<BlogPostMetadata[]>(() => {
    const trimmed = searchQuery.trim();
    const base =
      trimmed === ""
        ? sortedBlogPosts
        : sortedBlogPosts.filter((post) => {
            const q = trimmed.toLowerCase();
            return (
              post.title.toLowerCase().includes(q) ||
              post.description.toLowerCase().includes(q) ||
              post.tags.some((tag: string) => tag.toLowerCase().includes(q)) ||
              post.slug.toLowerCase().includes(q)
            );
          });
    if (frameworkFilter === "all") return base;
    return base.filter((post) => getFrameworkIdFromTags(post.tags) === frameworkFilter);
  }, [searchQuery, frameworkFilter, sortedBlogPosts]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  };

  return (
    <PageWrapper>
      <header className="text-center mb-12">
        <h1 className="text-ink mb-4 text-4xl font-bold">
          {heading ?? "Simple Table Blog"}
        </h1>
        <p className="text-muted text-lg max-w-2xl mx-auto mb-8">
          {intro ??
            "Tutorials and comparisons for React, Vue, Angular, Svelte, Solid, and vanilla TypeScript—with Simple Table across every stack."}
        </p>

        <div className="max-w-md mx-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Search blog posts..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full px-4 py-3 pl-12 text-ink bg-surface border border-line rounded-lg placeholder:text-muted focus:outline-none focus:border-accent"
            />
            <SearchOutlined className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted" />
          </div>
        </div>

        {!hideFrameworkFilter ? (
          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-2"
            role="tablist"
            aria-label="Filter posts by framework"
          >
            {(["all", ...FRAMEWORK_HUB_IDS] as FrameworkFilter[]).map((id) => {
              const label =
                id === "all" ? "All frameworks" : FRAMEWORK_HUB_BY_ID[id as HubFrameworkId].label;
              const active = frameworkFilter === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFrameworkFilter(id)}
                  className={
                    active
                      ? "px-3 py-1.5 rounded-full text-sm font-medium bg-accent text-white border border-accent"
                      : "px-3 py-1.5 rounded-full text-sm font-medium bg-surface text-muted border border-line hover:text-ink"
                  }
                >
                  {label}
                </button>
              );
            })}
          </div>
        ) : null}
      </header>

      {(searchQuery || frameworkFilter !== "all") && (
        <div className="mb-8">
          <span className="text-muted">
            {visiblePosts.length > 0
              ? `Showing ${visiblePosts.length} post${visiblePosts.length === 1 ? "" : "s"}${
                  searchQuery ? ` matching "${searchQuery}"` : ""
                }${
                  frameworkFilter !== "all"
                    ? ` for ${FRAMEWORK_HUB_BY_ID[frameworkFilter as HubFrameworkId].label}`
                    : ""
                }`
              : `No posts found${searchQuery ? ` matching "${searchQuery}"` : ""}${
                  frameworkFilter !== "all"
                    ? ` for ${FRAMEWORK_HUB_BY_ID[frameworkFilter as HubFrameworkId].label}`
                    : ""
                }`}
          </span>
        </div>
      )}

      {visiblePosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
          {visiblePosts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 mb-16">
          <h3 className="text-muted mb-4 text-2xl font-semibold">
            No blog posts found
          </h3>
          <p className="text-muted">
            Try adjusting your search terms or browse all available posts.
          </p>
        </div>
      )}
    </PageWrapper>
  );
}
