import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

export interface BlogItemResponse {
  id: string;
  slug: string;
  date: string;
  rawTimestamp: number;
  title: string;
  subtitle?: string;
  summary?: string;
  path: string;
  tags: Array<{ label: string }>;
  toc: Array<{ id: string; label: string }>;
}

const LOCAL_BLOGS_DIR = "/run/media/omghante/storage/Github@omghante/easy-blogs";
const BLOGS_REPO = "easy-blogs";

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function extractTocFromMarkdown(content: string): Array<{ id: string; label: string }> {
  const lines = content.split("\n");
  const toc: Array<{ id: string; label: string }> = [];
  let inCodeBlock = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    if (trimmed.startsWith("## ")) {
      const label = trimmed.replace(/^##\s+/, "").trim();
      toc.push({ id: slugifyHeading(label), label });
    }
  }
  return toc;
}

function formatShortDate(dateInput: string | Date): string {
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return "Aug 03, 2026";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatTitleFromFilename(filePath: string): string {
  const base = path.basename(filePath).replace(/\.mdx?$/i, "");
  return base
    .split(/[-_]/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function parseBlogMarkdown(
  rawText: string,
  filePath: string,
  fallbackDate: string | Date
) {
  const parsed = matter(rawText);
  const data = parsed.data || {};
  const lines = parsed.content.split("\n");

  let title = typeof data.title === "string" ? data.title.trim() : "";
  let subtitle =
    typeof data.subtitle === "string"
      ? data.subtitle.trim()
      : typeof data.summary === "string"
      ? data.summary.trim()
      : typeof data.description === "string"
      ? data.description.trim()
      : "";

  let firstH1Index = -1;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!title && trimmed.startsWith("# ")) {
      title = trimmed.replace(/^#\s+/, "").trim();
      firstH1Index = i;
      continue;
    }
    if (!subtitle && trimmed.startsWith("> ")) {
      subtitle = trimmed
        .replace(/^>\s+/, "")
        .replace(/^\*\*(.*)\*\*$/, "$1")
        .trim();
    }
    if (title && subtitle) break;
  }

  if (!title) {
    title = formatTitleFromFilename(filePath);
  }

  // Strip the leading H1 line from body so it isn't duplicated under the page H1
  const bodyLines =
    firstH1Index >= 0
      ? [...lines.slice(0, firstH1Index), ...lines.slice(firstH1Index + 1)]
      : lines;
  const cleanBody = bodyLines.join("\n").trim();

  const dateValue = data.date || fallbackDate;
  const formattedDate = formatShortDate(dateValue);
  const rawTimestamp = new Date(dateValue).getTime() || 0;

  let tags: Array<{ label: string }> = [];
  if (Array.isArray(data.tags)) {
    tags = data.tags.map((t) => ({ label: String(t) }));
  } else {
    const folder = path.dirname(filePath);
    if (folder && folder !== ".") {
      tags = [{ label: folder.split("/")[0] }];
    }
  }

  const toc = extractTocFromMarkdown(cleanBody);

  return {
    title,
    subtitle,
    date: formattedDate,
    rawTimestamp,
    tags,
    toc,
    cleanBody,
  };
}

function collectLocalMarkdownFiles(dir: string, baseDir: string = dir): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectLocalMarkdownFiles(fullPath, baseDir));
    } else if (
      entry.isFile() &&
      /\.mdx?$/i.test(entry.name) &&
      entry.name.toLowerCase() !== "readme.md"
    ) {
      results.push(path.relative(baseDir, fullPath));
    }
  }
  return results;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fileParam = searchParams.get("file");

  const token = process.env.GITHUB_TOKEN;
  const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME || "omghante";

  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "omghante-portfolio-blogs",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // --- SUB-REQUEST: Fetch single blog post content ---
  if (fileParam) {
    try {
      const localPath = path.join(LOCAL_BLOGS_DIR, fileParam);
      if (fs.existsSync(localPath)) {
        const raw = fs.readFileSync(localPath, "utf8");
        const stat = fs.statSync(localPath);
        const parsed = parseBlogMarkdown(raw, fileParam, stat.mtime);
        return NextResponse.json({
          content: parsed.cleanBody,
          toc: parsed.toc,
          source: "local",
        });
      }

      const encodedPath = fileParam.split("/").map(encodeURIComponent).join("/");
      for (const branch of ["main", "prod", "master"]) {
        const res = await fetch(
          `https://api.github.com/repos/${username}/${BLOGS_REPO}/contents/${encodedPath}?ref=${branch}`,
          {
            headers: {
              ...headers,
              Accept: "application/vnd.github.v3.raw",
            },
            next: { revalidate: 1800 },
          }
        );
        if (res.ok) {
          const raw = await res.text();
          const parsed = parseBlogMarkdown(raw, fileParam, new Date());
          return NextResponse.json({
            content: parsed.cleanBody,
            toc: parsed.toc,
            source: "github",
            branch,
          });
        }
      }

      return NextResponse.json(
        { error: "Blog post not found", file: fileParam },
        { status: 404 }
      );
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Unknown error";
      return NextResponse.json(
        { error: "Failed to fetch blog content", message },
        { status: 500 }
      );
    }
  }

  // --- MAIN REQUEST: Discover all .md/.mdx files in omghante/easy-blogs ---
  try {
    let posts: BlogItemResponse[] = [];

    // 1. Try GitHub Recursive Tree API
    for (const branch of ["main", "prod", "master"]) {
      const treeRes = await fetch(
        `https://api.github.com/repos/${username}/${BLOGS_REPO}/git/trees/${branch}?recursive=1`,
        { headers, next: { revalidate: 1800 } }
      );
      if (!treeRes.ok) continue;

      const treeData = await treeRes.json();
      const treeEntries: Array<{ path: string; type: string }> = Array.isArray(
        treeData.tree
      )
        ? treeData.tree
        : [];

      const mdFiles = treeEntries.filter(
        (item) =>
          item.type === "blob" &&
          /\.mdx?$/i.test(item.path) &&
          !item.path.startsWith(".") &&
          path.basename(item.path).toLowerCase() !== "readme.md"
      );

      if (mdFiles.length > 0) {
        posts = await Promise.all(
          mdFiles.map(async (entry) => {
            const encodedPath = entry.path
              .split("/")
              .map(encodeURIComponent)
              .join("/");

            const [rawRes, commitRes] = await Promise.allSettled([
              fetch(
                `https://api.github.com/repos/${username}/${BLOGS_REPO}/contents/${encodedPath}?ref=${branch}`,
                {
                  headers: {
                    ...headers,
                    Accept: "application/vnd.github.v3.raw",
                  },
                  next: { revalidate: 1800 },
                }
              ),
              fetch(
                `https://api.github.com/repos/${username}/${BLOGS_REPO}/commits?path=${encodeURIComponent(
                  entry.path
                )}&sha=${branch}&per_page=1`,
                { headers, next: { revalidate: 1800 } }
              ),
            ]);

            let commitDate: string | Date = new Date();
            if (commitRes.status === "fulfilled" && commitRes.value.ok) {
              const commits = await commitRes.value.json();
              if (Array.isArray(commits) && commits[0]?.commit?.author?.date) {
                commitDate = commits[0].commit.author.date;
              }
            }

            let rawText = "";
            if (rawRes.status === "fulfilled" && rawRes.value.ok) {
              rawText = await rawRes.value.text();
            }

            const parsed = parseBlogMarkdown(rawText, entry.path, commitDate);
            const slug = entry.path
              .replace(/\.mdx?$/i, "")
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");

            return {
              id: slug,
              slug,
              date: parsed.date,
              rawTimestamp: parsed.rawTimestamp,
              title: parsed.title,
              subtitle: parsed.subtitle,
              summary: parsed.subtitle,
              path: entry.path,
              tags: parsed.tags,
              toc: parsed.toc,
            };
          })
        );
        break;
      }
    }

    // 2. Local disk fallback if GitHub API returned nothing
    if (posts.length === 0 && fs.existsSync(LOCAL_BLOGS_DIR)) {
      const localFiles = collectLocalMarkdownFiles(LOCAL_BLOGS_DIR);
      posts = localFiles.map((relPath) => {
        const fullPath = path.join(LOCAL_BLOGS_DIR, relPath);
        const rawText = fs.readFileSync(fullPath, "utf8");
        const stat = fs.statSync(fullPath);
        const parsed = parseBlogMarkdown(rawText, relPath, stat.mtime);
        const slug = relPath
          .replace(/\.mdx?$/i, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

        return {
          id: slug,
          slug,
          date: parsed.date,
          rawTimestamp: parsed.rawTimestamp,
          title: parsed.title,
          subtitle: parsed.subtitle,
          summary: parsed.subtitle,
          path: relPath,
          tags: parsed.tags,
          toc: parsed.toc,
        };
      });
    }

    posts.sort((a, b) => b.rawTimestamp - a.rawTimestamp);
    return NextResponse.json({ posts });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: "Failed to load blogs", message, posts: [] },
      { status: 500 }
    );
  }
}

