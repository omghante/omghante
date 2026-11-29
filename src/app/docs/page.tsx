"use client";

import React, { useEffect, useState } from "react";
import DocBlogViewer, { DocProjectGroup } from "@/components/DocBlogViewer";

export default function DocsPage() {
  const [projectGroups, setProjectGroups] = useState<DocProjectGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadDynamicGithubDocs() {
      try {
        const res = await fetch("/api/github-docs");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && Array.isArray(data.projectGroups)) {
            setProjectGroups(data.projectGroups);
          }
        }
      } catch (err) {
        console.error("Error loading dynamic GitHub docs:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDynamicGithubDocs();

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
              <span className="text-neutral-500">Docs</span>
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
                  <div className="h-4 w-28 bg-neutral-200 rounded mb-3" />
                  <div className="h-9 w-64 bg-neutral-200 rounded mb-3" />
                  <div className="h-4 w-96 bg-neutral-100 rounded" />
                </div>
                <div className="border-b border-neutral-100 pt-2" />
                {/* 2x2 Grid Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="space-y-3">
                      <div className="h-6 w-48 bg-neutral-200 rounded" />
                      <div className="h-3 w-64 bg-neutral-100 rounded" />
                      <div className="space-y-2 pt-2">
                        {[...Array(5)].map((_, j) => (
                          <div key={j} className="h-3.5 w-full bg-neutral-100 rounded" />
                        ))}
                      </div>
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

  // Display top 4 projects as the exact 2x2 grid (TripGenius, MetaPilot, FundingFledge / Cartera, Mesh / MentorHub)
  const displayGroups =
    projectGroups.length >= 4 ? projectGroups.slice(0, 4) : projectGroups;

  return (
    <DocBlogViewer
      type="doc"
      siteName="Om Ghante"
      badgeLabel="Docs"
      categoryLabel="DOCUMENTATION"
      itemsGroupLabel="SYSTEM DOCS"
      overviewTitle="System documentation"
      overviewSubtitle="Detailed architecture specifications, service topologies, and deployment pipelines across repositories."
      backHref="/"
      backLabel="All docs"
      projectGroups={displayGroups}
    />
  );
}
