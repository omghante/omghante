"use client";

import React, { useEffect, useState } from "react";
import { Github, ArrowUpRight, Star } from "@/components/icons";
import { Globe, GitBranch } from "lucide-react";

interface DynamicProject {
  id: string;
  name: string;
  subdomain: string;
  liveUrl: string;
  repoUrl: string;
  description: string;
  stars: number;
  updatedAt: string;
  hasProdBranch: boolean;
  prodCommitMessage?: string | null;
  org: string;
}

const MAIN_DOMAIN =
  process.env.NEXT_PUBLIC_MAIN_DOMAIN || "omghante.me";

export default function RecentProjects() {
  const [projects, setProjects] = useState<DynamicProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadDynamicGithubProjects() {
      try {
        const res = await fetch("/api/github-projects");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && Array.isArray(data.projects)) {
            setProjects(data.projects);
          }
        }
      } catch (err) {
        console.error("Error loading dynamic GitHub projects:", err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDynamicGithubProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section
      id="projects"
      className="mb-16 scroll-mt-16 md:mb-24 lg:mb-36 lg:scroll-mt-24"
      aria-label="Recent projects"
    >
      {/* Mobile Sticky Header */}
      <div className="sticky top-0 z-20 -mx-6 mb-4 w-screen bg-white/75 px-6 py-5 backdrop-blur md:-mx-12 md:px-12 lg:sr-only lg:relative lg:top-auto lg:mx-auto lg:w-full lg:px-0 lg:py-0 lg:opacity-0">
        <h2 className="text-sm font-bold uppercase tracking-widest text-neutral-900 lg:sr-only">
          Projects
        </h2>
      </div>

      {/* Header: "Recent projects • All projects →" */}
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
          Recent projects
        </h2>
        <span className="text-neutral-400 select-none">•</span>
        <a
          href={`https://${MAIN_DOMAIN}/projects`}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 text-sm font-normal text-blue-600 hover:text-blue-700 transition-colors group/link"
        >
          <span>All projects</span>
          <span className="transition-transform group-hover/link:translate-x-0.5">
            →
          </span>
        </a>
      </div>

      <p className="mb-6 text-sm text-neutral-600">
        Side projects I have built and maintain in the open.
      </p>

      {/* Dynamic List from GitHub API */}
      {loading ? (
        <div className="space-y-3 py-2">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="grid grid-cols-[18px_140px_1fr] sm:grid-cols-[20px_180px_1fr] items-center gap-2.5 sm:gap-4 py-2 animate-pulse"
            >
              <div className="h-4 w-4 bg-neutral-200 rounded" />
              <div className="h-4 w-28 bg-neutral-200 rounded" />
              <div className="h-4 w-3/4 bg-neutral-100 rounded" />
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="text-sm text-neutral-400 py-4">
          No repositories found. Add your GITHUB_TOKEN to view live projects.
        </div>
      ) : (
        <div className="space-y-1 font-sans">
          {projects.map((proj) => {
            return (
              <div
                key={proj.id}
                className="group grid grid-cols-[18px_140px_1fr] sm:grid-cols-[20px_180px_1fr] items-baseline gap-2.5 sm:gap-4 py-2 px-2 -mx-2 rounded hover:bg-neutral-50/80 transition-colors"
              >
                {/* Column 1: GitHub Icon with Live Hover Preview */}
                <div className="relative flex items-center justify-start group/ghpreview">
                  <a
                    href={proj.repoUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center justify-center text-neutral-400 hover:text-neutral-900 transition-colors"
                    aria-label={`View ${proj.name} on GitHub`}
                  >
                    <Github className="h-4 w-4" />
                  </a>

                  {/* GitHub Hover Preview Popover */}
                  <div className="pointer-events-none absolute bottom-full left-0 mb-2 z-50 w-72 sm:w-80 rounded-xl border border-neutral-200/90 bg-white p-4 shadow-2xl transition-all duration-150 transform scale-95 opacity-0 group-hover/ghpreview:scale-100 group-hover/ghpreview:opacity-100">
                    <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                      <div className="flex items-center gap-2">
                        <Github className="h-4 w-4 text-neutral-800" />
                        <span className="text-xs font-semibold text-neutral-900 font-mono truncate max-w-[170px]">
                          {proj.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-neutral-600 bg-neutral-100 px-2 py-0.5 rounded-full font-medium">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span>{proj.stars.toLocaleString()}</span>
                      </div>
                    </div>

                    <p className="text-xs text-neutral-600 mt-2.5 leading-relaxed line-clamp-3">
                      {proj.description}
                    </p>

                    <div className="mt-3 pt-2 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-400">
                      <div className="flex items-center gap-1">
                        <GitBranch className="h-3 w-3" />
                        <span>
                          {proj.hasProdBranch ? "prod branch" : "main branch"}
                        </span>
                      </div>
                      <span className="text-blue-600 font-medium inline-flex items-center gap-0.5">
                        github.com
                        <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Column 2: Project Name with Live Landing Page Hover Preview */}
                <div className="relative group/livepreview min-w-0">
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="font-medium text-blue-600 hover:text-blue-700 no-underline hover:no-underline transition-colors block truncate"
                  >
                    {proj.name}
                  </a>

                  {/* Landing Page Hover Preview Popover */}
                  <div className="pointer-events-none absolute bottom-full left-0 mb-2 z-50 w-72 sm:w-84 rounded-xl border border-neutral-200/90 bg-white shadow-2xl transition-all duration-150 transform scale-95 opacity-0 group-hover/livepreview:scale-100 group-hover/livepreview:opacity-100 overflow-hidden">
                    {/* Browser Mockup Bar */}
                    <div className="bg-neutral-100 px-3 py-2 border-b border-neutral-200/70 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
                      </div>
                      <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white text-[11px] font-mono text-neutral-600 shadow-sm truncate max-w-[190px]">
                        <Globe className="h-2.5 w-2.5 text-neutral-400 shrink-0" />
                        <span className="truncate">
                          {proj.subdomain}.{MAIN_DOMAIN}
                        </span>
                      </div>
                      <div className="w-2" />
                    </div>

                    {/* Preview Content */}
                    <div className="p-3.5">
                      <div className="flex items-center justify-between mb-1.5">
                        <h4 className="text-sm font-bold text-neutral-900 tracking-tight">
                          {proj.name}
                        </h4>
                        {proj.hasProdBranch && (
                          <span className="text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/60 px-2 py-0.5 rounded-full">
                            prod branch verified
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-600 leading-relaxed mb-3 line-clamp-3">
                        {proj.description}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t border-neutral-100 text-[11px]">
                        <span className="text-emerald-600 flex items-center gap-1 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          Live Subdomain
                        </span>
                        <span className="text-blue-600 font-medium inline-flex items-center gap-0.5">
                          Open Project
                          <ArrowUpRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Column 3: Description fetched directly from GitHub */}
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm text-neutral-600 truncate">
                    {proj.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
