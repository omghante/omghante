"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeSlug from "rehype-slug";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import MermaidDiagram from "@/components/MermaidDiagram";

function normalizeMarkdownMath(markdown: string): string {
  const lines = markdown.split("\n");
  const out: string[] = [];
  let inCodeFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inCodeFence = !inCodeFence;
      out.push(line);
      continue;
    }
    if (inCodeFence) {
      out.push(line);
      continue;
    }

    // Single-line display math: $$...$$
    if (trimmed.startsWith("$$") && trimmed.endsWith("$$") && trimmed.length > 4) {
      const inner = trimmed.slice(2, -2).trim();
      out.push("", "$$", inner, "$$", "");
      continue;
    }

    // Opening $$ with content on same line: $$...
    if (trimmed.startsWith("$$") && trimmed.length > 2) {
      out.push("", "$$", trimmed.slice(2).trimStart());
      continue;
    }

    // Closing $$ with content on same line: ...$$
    if (trimmed.endsWith("$$") && trimmed.length > 2) {
      out.push(trimmed.slice(0, -2).trimEnd(), "$$", "");
      continue;
    }

    out.push(line);
  }

  return out.join("\n");
}
import {
  ChevronLeft,
  FileText,
  Server,
  Cloud,
  Layers,
  Terminal,
  Cpu,
  Shield,
  Smile,
  Meh,
  Frown,
} from "lucide-react";

export interface DocBlogItem {
  id: string;
  slug: string;
  date: string;
  title: string;
  subtitle?: string;
  summary?: string;
  path?: string;
  repo?: string;
  tags?: Array<{ label: string; icon?: React.ReactNode; color?: string }>;
  toc?: Array<{ id: string; label: string }>;
  content?: React.ReactNode;
}

export interface DocProjectGroup {
  project: string;
  title: string;
  subtitle: string;
  archiveLabel?: string;
  items: DocBlogItem[];
}

export interface DocBlogViewerProps {
  type: "blog" | "doc";
  siteName?: string;
  badgeLabel?: string;
  categoryLabel?: string;
  itemsGroupLabel?: string;
  overviewTitle?: string;
  overviewSubtitle?: string;
  sectionTitle?: string;
  sectionSubtitle?: string;
  archiveLabel?: string;
  items?: DocBlogItem[];
  projectGroups?: DocProjectGroup[];
  initialItemId?: string | null;
  // Fallbacks
  backHref?: string;
  backLabel?: string;
  date?: string;
  title?: string;
  subtitle?: string;
  tags?: Array<{ label: string; icon?: React.ReactNode; color?: string }>;
  toc?: Array<{ id: string; label: string }>;
  children?: React.ReactNode;
}

export default function DocBlogViewer({
  type,
  siteName = "Om Ghante",
  badgeLabel,
  categoryLabel,
  itemsGroupLabel,
  overviewTitle,
  overviewSubtitle,
  sectionTitle,
  sectionSubtitle,
  archiveLabel,
  items,
  projectGroups,
  initialItemId = null,
  backHref = "/",
  backLabel,
  date = "Nov 6, 2026",
  title = "Building My Homelab: Proxmox, Docker, Dokploy and Cloudflare",
  subtitle = "How I turned an ASUS ROG laptop into a small self-hosted deployment platform, from Proxmox and Ubuntu Server to Docker, Dokploy and Cloudflare Tunnel.",
  tags,
  toc,
  children,
}: DocBlogViewerProps) {
  const isBlog = type === "blog";

  const defaultBadgeLabel = badgeLabel || (isBlog ? "Blog" : "Docs");
  const defaultCategoryLabel = categoryLabel || (isBlog ? "WRITING" : "DOCUMENTATION");
  const defaultItemsGroupLabel = itemsGroupLabel || (isBlog ? "ARTICLES" : "SYSTEM DOCS");
  const defaultBackLabel = backLabel || (isBlog ? "All posts" : "All docs");

  const defaultOverviewTitle =
    overviewTitle || (isBlog ? "Notes from building" : "System documentation");
  const defaultOverviewSubtitle =
    overviewSubtitle ||
    (isBlog
      ? "Ideas, experiments, and lessons from building software and exploring the systems behind it."
      : "Detailed architecture specifications, service topologies, and deployment pipelines across repositories.");

  const defaultSectionTitle =
    sectionTitle || (isBlog ? "Recent blog posts" : "Recent documentation");
  const defaultSectionSubtitle =
    sectionSubtitle ||
    (isBlog
      ? "Long-form essays I have written recently."
      : "Architecture specifications, API designs, and system topologies.");
  const defaultArchiveLabel = archiveLabel || (isBlog ? "Full archive →" : "All docs →");

  const defaultTags = tags || [
    { label: "Homelab", color: "text-blue-600 bg-blue-50 border-blue-200" },
    {
      label: "Proxmox",
      icon: <Server className="h-3 w-3 text-orange-500" />,
      color: "text-neutral-700 bg-neutral-50 border-neutral-200",
    },
    {
      label: "Ubuntu",
      icon: <Cpu className="h-3 w-3 text-orange-600" />,
      color: "text-neutral-700 bg-neutral-50 border-neutral-200",
    },
    {
      label: "Docker",
      icon: <Layers className="h-3 w-3 text-sky-500" />,
      color: "text-neutral-700 bg-neutral-50 border-neutral-200",
    },
    {
      label: "Dokploy",
      icon: <Terminal className="h-3 w-3 text-blue-500" />,
      color: "text-neutral-700 bg-neutral-50 border-neutral-200",
    },
    {
      label: "Cloudflare",
      icon: <Cloud className="h-3 w-3 text-amber-500" />,
      color: "text-neutral-700 bg-neutral-50 border-neutral-200",
    },
    {
      label: "Self-hosting",
      icon: <Shield className="h-3 w-3 text-purple-500" />,
      color: "text-neutral-700 bg-neutral-50 border-neutral-200",
    },
  ];

  const defaultToc = toc || [
    { id: "the-architecture", label: "1. The architecture" },
    { id: "hardware-and-host", label: "2. Hardware and host operating system" },
    { id: "proxmox-networking", label: "3. Proxmox networking" },
    { id: "creating-ubuntu-vm", label: "4. Creating the Ubuntu Server VM" },
    { id: "preparing-ubuntu", label: "5. Preparing Ubuntu for administration" },
    { id: "installing-docker", label: "6. Installing Docker Engine" },
    { id: "installing-dokploy", label: "7. Installing Dokploy" },
    { id: "remote-access", label: "8. Remote access with Cloudflare Tunnel" },
    { id: "deploying-apps", label: "9. Deploying applications from Git" },
  ];

  const flattenedGroupItems = projectGroups
    ? projectGroups.flatMap((g) => g.items)
    : [];

  const defaultItemsList: DocBlogItem[] =
    items ||
    (flattenedGroupItems.length > 0
      ? flattenedGroupItems
      : [
          {
            id: "homelab",
            slug: "homelab",
            date: date,
            title: title,
            subtitle: subtitle,
            tags: defaultTags,
            toc: defaultToc,
          },
        ]);

  const [selectedId, setSelectedId] = useState<string | null>(initialItemId);
  const [activeTocId, setActiveTocId] = useState<string>("the-architecture");
  const [feedback, setFeedback] = useState<"happy" | "neutral" | "unhappy" | null>(null);

  const [docContent, setDocContent] = useState<string | null>(null);
  const [customToc, setCustomToc] = useState<Array<{ id: string; label: string }> | null>(null);
  const [docLoading, setDocLoading] = useState(false);

  const isOverview = selectedId === null;
  const currentItem = defaultItemsList.find((it) => it.id === selectedId) || defaultItemsList[0];

  const activeProjectGroup = projectGroups?.find((g) =>
    g.items.some((it) => it.id === selectedId)
  );

  const selectedPath = currentItem?.path;
  const selectedRepo = currentItem?.repo;
  const hasCustomContent = Boolean(currentItem?.content);

  useEffect(() => {
    if (!selectedId) {
      setDocContent(null);
      setCustomToc(null);
      return;
    }

    if (hasCustomContent || !selectedPath) {
      setDocContent(null);
      setCustomToc(null);
      return;
    }

    const endpoint = isBlog
      ? `/api/github-blogs?file=${encodeURIComponent(selectedPath)}`
      : selectedRepo
      ? `/api/github-docs?repo=${encodeURIComponent(selectedRepo)}&file=${encodeURIComponent(selectedPath)}`
      : null;

    if (!endpoint) return;

    let isMounted = true;
    setDocLoading(true);
    fetch(endpoint)
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.content) {
          setDocContent(data.content);
          if (Array.isArray(data.toc) && data.toc.length > 0) {
            setCustomToc(data.toc);
            setActiveTocId(data.toc[0].id);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setDocLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedId, isBlog, selectedPath, selectedRepo, hasCustomContent]);

  const currentToc = customToc || currentItem.toc || defaultToc;
  const currentTags = currentItem.tags || defaultTags;

  return (
    <div className="min-h-screen bg-white text-neutral-900 font-sans selection:bg-neutral-900 selection:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-neutral-100">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm">
            <Link
              href="/"
              className="font-medium text-neutral-900 hover:text-black transition-colors"
            >
              {siteName}
            </Link>
            <span className="text-neutral-300">/</span>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className={`transition-colors ${
                isOverview
                  ? "font-medium text-neutral-900"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              {defaultBadgeLabel}
            </button>
            {!isOverview && (
              <>
                <span className="text-neutral-300">/</span>
                <span className="text-neutral-400 truncate max-w-[180px] sm:max-w-xs md:max-w-md">
                  {currentItem.title}
                </span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 3-Column Main Body */}
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Column (Sidebar) */}
          <aside className="lg:col-span-3 hidden lg:block">
            <div className="sticky top-24 space-y-8 pr-4">
              {/* Category / Overview */}
              <div>
                <div className="text-[11px] font-semibold tracking-wider uppercase text-neutral-400 mb-3">
                  {defaultCategoryLabel}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors text-left ${
                    isOverview
                      ? "bg-neutral-100 text-neutral-900 font-medium shadow-[inset_0_1px_0_0_rgba(0,0,0,0.04)]"
                      : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                  }`}
                >
                  <FileText className="h-4 w-4 text-neutral-400" />
                  <span>Overview</span>
                </button>
              </div>

              {/* Articles / Docs List (Only shown when viewing an article, hidden on Overview) */}
              {!isOverview && (
                <div>
                  <div className="text-[11px] font-semibold tracking-wider uppercase text-neutral-400 mb-3">
                    {activeProjectGroup
                      ? activeProjectGroup.title.toUpperCase()
                      : defaultItemsGroupLabel}
                  </div>
                  <ul className="space-y-1">
                    {(activeProjectGroup
                      ? activeProjectGroup.items
                      : defaultItemsList
                    ).map((art) => {
                      const isSelected = selectedId === art.id;
                      return (
                        <li key={art.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(art.id);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className={`w-full text-left block text-xs leading-relaxed px-3 py-2.5 rounded-lg transition-colors ${
                              isSelected
                                ? "bg-neutral-100 text-neutral-900 font-medium shadow-[inset_0_1px_0_0_rgba(0,0,0,0.04)]"
                                : "text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50"
                            }`}
                          >
                            {art.title}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </aside>

          {/* Center Column: Overview or Full Article */}
          <main
            className={`${
              isOverview
                ? "lg:col-span-9 xl:col-span-9"
                : "lg:col-span-6 xl:col-span-6"
            } min-w-0`}
          >
            {isOverview ? (
              /* --- OVERVIEW VIEW --- */
              <div className="space-y-8">
                {/* Header Section */}
                <div>
                  <div className="text-xs font-semibold tracking-wider text-blue-600 uppercase mb-2">
                    {defaultCategoryLabel}
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 leading-tight">
                    {defaultOverviewTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-neutral-600 mt-3 leading-relaxed max-w-2xl">
                    {defaultOverviewSubtitle}
                  </p>
                </div>

                <div className="border-b border-neutral-100 pt-2" />

                {/* If projectGroups is provided (specifically for Docs): Render 2x2 Grid */}
                {projectGroups && projectGroups.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12">
                    {projectGroups.map((group, gIdx) => (
                      <div key={gIdx} className="space-y-2">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-neutral-900">
                            {group.title}
                          </h2>
                          <span className="text-neutral-400 select-none">•</span>
                          <button
                            type="button"
                            onClick={() => {
                              if (group.items.length > 0) {
                                setSelectedId(group.items[0].id);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }
                            }}
                            className="text-xs sm:text-sm font-normal text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            {group.archiveLabel || "All docs →"}
                          </button>
                        </div>
                        <p className="mb-4 text-xs sm:text-sm text-neutral-600">
                          {group.subtitle}
                        </p>

                        {/* Doc list: Date : Title */}
                        <div className="space-y-2 font-sans">
                          {group.items.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-baseline gap-2 sm:gap-2.5 py-0.5 group/row"
                            >
                              <span className="font-mono text-xs text-neutral-400 select-none whitespace-nowrap">
                                {item.date} :
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedId(item.id);
                                  window.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                                className="text-left text-xs sm:text-sm text-blue-600 hover:text-blue-700 transition-colors group-hover/row:underline underline-offset-2 truncate"
                                title={item.title}
                              >
                                {item.title}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* Single Column List (specifically for Blogs) */
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <h2 className="text-2xl font-bold tracking-tight text-neutral-900">
                        {defaultSectionTitle}
                      </h2>
                      <span className="text-neutral-400 select-none">•</span>
                      <span className="text-sm font-normal text-blue-600">
                        {defaultArchiveLabel}
                      </span>
                    </div>
                    <p className="mb-6 text-sm text-neutral-600">
                      {defaultSectionSubtitle}
                    </p>

                    <div className="space-y-3 font-sans">
                      {defaultItemsList.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-baseline gap-2 sm:gap-3 py-1 group/row"
                        >
                          <span className="font-mono text-xs sm:text-sm text-neutral-400 select-none whitespace-nowrap">
                            {item.date} :
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(item.id);
                              window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className="text-left text-sm sm:text-base text-blue-600 hover:text-blue-700 transition-colors group-hover/row:underline underline-offset-2"
                          >
                            {item.title}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* --- SINGLE ARTICLE / DOCUMENT VIEW --- */
              <>
                {/* Back to all posts/docs button */}
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 transition-colors mb-6 group cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                    <span>{defaultBackLabel}</span>
                  </button>
                </div>

                {/* Date */}
                <div className="text-xs font-mono tracking-wide text-neutral-400 uppercase">
                  {currentItem.date}
                </div>

                {/* Main H1 Title */}
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 mt-3 leading-tight">
                  {currentItem.title}
                </h1>

                {/* Subtitle */}
                {currentItem.subtitle && (
                  <p className="text-sm sm:text-base text-neutral-600 mt-4 leading-relaxed">
                    {currentItem.subtitle}
                  </p>
                )}

                {/* Tags Row */}
                <div className="flex flex-wrap items-center gap-1.5 mt-5">
                  {currentTags.map((t, idx) => (
                    <span
                      key={idx}
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        t.color || "text-neutral-700 bg-neutral-50 border-neutral-200"
                      }`}
                    >
                      {t.icon}
                      <span>{t.label}</span>
                    </span>
                  ))}
                </div>

                <div className="border-b border-neutral-100 my-8" />

                {/* Article Content */}
                {docLoading ? (
                  <div className="space-y-6 animate-pulse">
                    <div className="h-4 w-3/4 bg-neutral-200 rounded" />
                    <div className="h-4 w-5/6 bg-neutral-100 rounded" />
                    <div className="h-32 bg-neutral-50 rounded-xl border border-neutral-100" />
                    <div className="h-4 w-2/3 bg-neutral-100 rounded" />
                  </div>
                ) : docContent ? (
                  <article className="text-neutral-700 text-sm sm:text-base leading-relaxed min-w-0">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkMath]}
                      rehypePlugins={[
                        rehypeSlug,
                        [rehypeKatex, { strict: false, throwOnError: false }],
                      ]}
                      components={{
                        h1: ({ children }) => (
                          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mt-8 mb-4 scroll-mt-24">
                            {children}
                          </h1>
                        ),
                        h2: ({ id, children }) => (
                          <h2
                            id={id}
                            className="text-xl font-bold tracking-tight text-neutral-900 mt-10 mb-4 scroll-mt-24"
                          >
                            {children}
                          </h2>
                        ),
                        h3: ({ id, children }) => (
                          <h3
                            id={id}
                            className="text-lg font-semibold tracking-tight text-neutral-900 mt-8 mb-3 scroll-mt-24"
                          >
                            {children}
                          </h3>
                        ),
                        h4: ({ id, children }) => (
                          <h4
                            id={id}
                            className="text-base font-semibold tracking-tight text-neutral-900 mt-6 mb-2.5 scroll-mt-24"
                          >
                            {children}
                          </h4>
                        ),
                        p: ({ children }) => <p className="mb-4 leading-relaxed">{children}</p>,
                        ul: ({ children }) => (
                          <ul className="list-disc pl-6 mb-4 space-y-1.5">{children}</ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="list-decimal pl-6 mb-4 space-y-1.5">{children}</ol>
                        ),
                        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                        blockquote: ({ children }) => (
                          <blockquote className="border-l-2 border-neutral-300 pl-4 italic text-neutral-600 my-5">
                            {children}
                          </blockquote>
                        ),
                        hr: () => <hr className="border-neutral-100 my-8" />,
                        a: ({ href, children }) => (
                          <a
                            href={href}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-blue-600 hover:text-blue-700 underline underline-offset-2"
                          >
                            {children}
                          </a>
                        ),
                        pre: ({ children }) => {
                          const child = React.Children.only(children) as React.ReactElement<{
                            className?: string;
                            children?: React.ReactNode;
                          }>;
                          if (
                            React.isValidElement(child) &&
                            typeof child.props?.className === "string" &&
                            child.props.className.includes("language-mermaid")
                          ) {
                            const chartText = String(child.props.children ?? "").replace(
                              /\n$/,
                              ""
                            );
                            return <MermaidDiagram chart={chartText} />;
                          }
                          return (
                            <pre className="my-5 p-4 rounded-xl bg-neutral-50 border border-neutral-200/80 font-mono text-xs text-neutral-800 leading-relaxed overflow-x-auto">
                              {children}
                            </pre>
                          );
                        },
                        code: ({ className, children, ...props }) => {
                          const isBlock = Boolean(className?.includes("language-"));
                          if (isBlock) {
                            return (
                              <code className={`${className} font-mono text-xs`} {...props}>
                                {children}
                              </code>
                            );
                          }
                          return (
                            <code
                              className="px-1.5 py-0.5 rounded bg-neutral-100 font-mono text-xs text-neutral-800"
                              {...props}
                            >
                              {children}
                            </code>
                          );
                        },
                        table: ({ children }) => (
                          <div className="my-6 overflow-x-auto rounded-xl border border-neutral-200">
                            <table className="w-full text-left text-xs sm:text-sm border-collapse">
                              {children}
                            </table>
                          </div>
                        ),
                        thead: ({ children }) => (
                          <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-900 font-semibold">
                            {children}
                          </thead>
                        ),
                        th: ({ children }) => <th className="px-4 py-2.5">{children}</th>,
                        td: ({ children }) => (
                          <td className="px-4 py-2.5 border-t border-neutral-100">{children}</td>
                        ),
                      }}
                    >
                      {normalizeMarkdownMath(docContent)}
                    </ReactMarkdown>
                  </article>
                ) : currentItem.content || children || (
                  <article className="space-y-10 text-neutral-700 text-sm sm:text-base leading-relaxed">
                    <section id="the-architecture">
                      <h2 className="text-xl font-bold tracking-tight text-neutral-900 mb-4">
                        1. The architecture
                      </h2>
                      <p className="mb-4">
                        The primary goal of this homelab is to provide an isolated,
                        predictable execution environment for microservices, background
                        workers, and containerized databases without incurring cloud
                        compute expenses during active research and prototyping.
                      </p>
                      <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80 font-mono text-xs text-neutral-800 leading-relaxed overflow-x-auto">
                        <pre>
{`[Cloudflare Edge] 
      │ (Argo Tunnel / HTTPS)
      ▼
[Host: Proxmox VE 8.x]
      │
      ├── [VM 100: Ubuntu Server LTS] (Docker Engine + Dokploy)
      └── [VM 101: Staging & Database Isolation]`}
                        </pre>
                      </div>
                    </section>

                    <section id="hardware-and-host">
                      <h2 className="text-xl font-bold tracking-tight text-neutral-900 mb-4">
                        2. Hardware and host operating system
                      </h2>
                      <p className="mb-4">
                        Configured on multi-core compute with NVMe high-throughput
                        storage partitions to sustain low I/O latency under concurrent
                        load. Proxmox VE acts as the bare-metal hypervisor, providing
                        snapshot-based backups and memory deduplication (KSM).
                      </p>
                    </section>

                    <section id="proxmox-networking">
                      <h2 className="text-xl font-bold tracking-tight text-neutral-900 mb-4">
                        3. Proxmox networking
                      </h2>
                      <p className="mb-4">
                        A Linux bridge (<code className="px-1.5 py-0.5 rounded bg-neutral-100 font-mono text-xs text-neutral-800">vmbr0</code>)
                        connects the physical Ethernet interface to the virtual guest
                        machines, ensuring static DHCP assignments on the local LAN.
                      </p>
                    </section>
                  </article>
                )}
              </>
            )}
          </main>

          {/* Right Column (Table of Contents) - Only displayed when viewing an article */}
          {!isOverview && (
            <aside className="lg:col-span-3 xl:col-span-3 hidden lg:block">
              <div className="sticky top-24 pl-4 border-l border-neutral-100">
                <div className="text-[11px] font-semibold tracking-wider uppercase text-neutral-400 mb-4">
                  ON THIS PAGE
                </div>
                <nav aria-label="Table of contents">
                  <ul className="space-y-2.5">
                    {currentToc.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          onClick={() => setActiveTocId(item.id)}
                          className={`block text-xs leading-snug transition-colors ${
                            activeTocId === item.id
                              ? "text-neutral-900 font-medium"
                              : "text-neutral-500 hover:text-neutral-900"
                          }`}
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>

                {/* Was this helpful? Feedback Widget */}
                <div className="mt-8 pt-6 border-t border-neutral-100">
                  <p className="text-xs text-neutral-500 mb-2.5">
                    Was this helpful?
                  </p>
                  {feedback ? (
                    <p className="text-xs text-neutral-600 font-medium transition-all">
                      Thanks for your feedback!
                    </p>
                  ) : (
                    <div className="inline-flex items-center gap-2.5 px-3 py-1.5 border border-neutral-200/80 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                      <button
                        type="button"
                        onClick={() => setFeedback("happy")}
                        aria-label="Helpful"
                        className="text-neutral-400 hover:text-emerald-600 transition-colors hover:scale-110 active:scale-95"
                      >
                        <Smile className="h-4 w-4 stroke-[1.75]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeedback("neutral")}
                        aria-label="Somewhat helpful"
                        className="text-neutral-400 hover:text-amber-600 transition-colors hover:scale-110 active:scale-95"
                      >
                        <Meh className="h-4 w-4 stroke-[1.75]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeedback("unhappy")}
                        aria-label="Not helpful"
                        className="text-neutral-400 hover:text-red-500 transition-colors hover:scale-110 active:scale-95"
                      >
                        <Frown className="h-4 w-4 stroke-[1.75]" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
