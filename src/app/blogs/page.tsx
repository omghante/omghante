"use client";

import React, { useEffect, useState } from "react";
import DocBlogViewer, { DocBlogItem } from "@/components/DocBlogViewer";

export default function BlogPage() {
  const [posts, setPosts] = useState<DocBlogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadDynamicGithubBlogs() {
      try {
        const res = await fetch("/api/github-blogs");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && Array.isArray(data.posts)) {
            setPosts(data.posts);
          }
        }
      } catch (err) {
        console.error("Error loading dynamic GitHub blogs:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDynamicGithubBlogs();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-neutral-900 font-sans selection:bg-neutral-900 selection:text-white">
        <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-neutral-100">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-neutral-900">Om Ghante</span>
              <span className="text-neutral-300">/</span>
              <span className="text-neutral-500">Blog</span>
            </div>
          </div>
        </header>

        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <aside className="lg:col-span-3 hidden lg:block">
              <div className="space-y-4">
                <div className="h-3 w-20 bg-neutral-100 rounded animate-pulse" />
                <div className="h-8 w-32 bg-neutral-100 rounded-lg animate-pulse" />
              </div>
            </aside>
            <main className="lg:col-span-9 xl:col-span-9 min-w-0">
              <div className="space-y-8 animate-pulse">
                <div>
                  <div className="h-4 w-20 bg-neutral-200 rounded mb-3" />
                  <div className="h-9 w-72 bg-neutral-200 rounded mb-3" />
                  <div className="h-4 w-96 bg-neutral-100 rounded" />
                </div>
                <div className="border-b border-neutral-100 pt-2" />
                <div className="space-y-3">
                  <div className="h-6 w-56 bg-neutral-200 rounded" />
                  <div className="h-4 w-64 bg-neutral-100 rounded mb-4" />
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3 py-1">
                      <div className="h-4 w-28 bg-neutral-200 rounded" />
                      <div className="h-4 w-3/5 bg-neutral-100 rounded" />
                    </div>
                  ))}
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DocBlogViewer
      type="blog"
      siteName="Om Ghante"
      badgeLabel="Blog"
      categoryLabel="WRITING"
      itemsGroupLabel="ARTICLES"
      overviewTitle="Notes from building"
      overviewSubtitle="Ideas, experiments, and lessons from building software and exploring the systems behind it."
      sectionTitle="Recent blog posts"
      sectionSubtitle="Long-form essays I have written recently."
      archiveLabel="Full archive →"
      backHref="/"
      backLabel="All posts"
      items={posts}
    />
  );
}
