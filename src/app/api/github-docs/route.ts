import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { PORTFOLIO_REPOS } from "@/config/portfolio-repos";

interface DocFileItem {
  id: string;
  slug: string;
  date: string;
  title: string;
  subtitle?: string;
  summary?: string;
  path: string;
  repo: string;
  tags?: Array<{ label: string; color?: string }>;
  toc?: Array<{ id: string; label: string }>;
}

export interface DocGroupResponse {
  project: string;
  title: string;
  subtitle: string;
  archiveLabel: string;
  items: DocFileItem[];
}

const PROJECT_CONFIGS: Record<
  string,
  { title: string; subtitle: string; localFolderNames?: string[] }
> = {
  tripgenius: {
    title: "TripGenius docs",
    subtitle: "AI travel planning, route generation & itinerary state sync.",
    localFolderNames: ["tripgenius"],
  },
  metapilot: {
    title: "MetaPilot docs",
    subtitle: "AI assistant portal, workflow execution & multi-tenant specs.",
    localFolderNames: ["metapilot"],
  },
  fundingfledge: {
    title: "FundingFledge docs",
    subtitle: "Capital allocation pipelines, risk assessment & escrow contracts.",
    localFolderNames: ["funding-fledge", "fundingfledge"],
  },
  mentorhub: {
    title: "MentorHub docs",
    subtitle: "Realtime peer matching, session booking & WebRTC conferencing.",
    localFolderNames: ["mentor-hub", "mentorhub"],
  },
  cartera: {
    title: "Cartera docs",
    subtitle: "Personal finance ledger, double-entry accounting & bank sync.",
    localFolderNames: ["cartera"],
  },
  mesh: {
    title: "Mesh docs",
    subtitle: "P2P network topologies, zero-trust overlay & encrypted meshes.",
    localFolderNames: ["mesh"],
  },
  paper: {
    title: "Paper Ecosystem docs",
    subtitle: "Decentralized workflows, MCP servers & microservice backbones.",
    localFolderNames: ["paper-core", "paper"],
  },
};

function formatTitleFromFilename(fileName: string): string {
  const clean = fileName.replace(/\.mdx?$/i, "");
  // If it's already an uppercase/acronym name like AI_CHATBOT or API_REFERENCE
  if (clean.includes("_") || clean.includes("-")) {
    return clean
      .split(/[-_]/)
      .map((word) => {
        const u = word.toUpperCase();
        if (["AI", "API", "DB", "RBAC", "HMAC", "URL", "SDK", "CLI", "RPC"].includes(u)) {
          return u;
        }
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(" ");
  }
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function extractTocFromMarkdown(content: string): Array<{ id: string; label: string }> {
  const lines = content.split("\n");
  const toc: Array<{ id: string; label: string }> = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ")) {
      const heading = trimmed.replace(/^##\s+/, "").trim();
      const id = heading
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      toc.push({ id, label: heading });
    }
  }
  return toc.length > 0
    ? toc
    : [
        { id: "overview", label: "1. Overview" },
        { id: "architecture", label: "2. Architecture" },
        { id: "specifications", label: "3. Technical specifications" },
      ];
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const repoParam = searchParams.get("repo");
  const fileParam = searchParams.get("file");

  const token = process.env.GITHUB_TOKEN;
  const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME || "omghante";
  const localBasePath = "/run/media/omghante/storage/Github@omghante";

  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "omghante-portfolio-docs",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // --- SUB-REQUEST: Fetch raw markdown content for a specific document ---
  if (repoParam && fileParam) {
    try {
      // 1. Check local directory fallback
      const localFolderNames =
        PROJECT_CONFIGS[repoParam.toLowerCase()]?.localFolderNames || [repoParam];
      for (const folder of localFolderNames) {
        const localDocPath = path.join(localBasePath, folder, "docs", fileParam);
        if (fs.existsSync(localDocPath)) {
          const content = fs.readFileSync(localDocPath, "utf8");
          const toc = extractTocFromMarkdown(content);
          return NextResponse.json({ content, toc, source: "local" });
        }
      }

      // 2. Fetch from GitHub API (trying prod branch, then main)
      for (const branch of ["prod", "main"]) {
        const rawUrl = `https://raw.githubusercontent.com/${username}/${repoParam}/${branch}/docs/${encodeURIComponent(
          fileParam
        )}`;
        const res = await fetch(rawUrl, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          next: { revalidate: 1800 },
        });
        if (res.ok) {
          const content = await res.text();
          const toc = extractTocFromMarkdown(content);
          return NextResponse.json({ content, toc, source: "github", branch });
        }
      }

      return NextResponse.json(
        {
          content: `# ${formatTitleFromFilename(fileParam)}\n\nDocumentation for \`${repoParam}\`.\n\nLive document synced with GitHub \`${repoParam}/tree/prod/docs\`.`,
          toc: extractTocFromMarkdown(""),
          source: "placeholder",
        },
        { status: 200 }
      );
    } catch (err: any) {
      return NextResponse.json(
        { error: "Failed to fetch document content", message: err?.message },
        { status: 500 }
      );
    }
  }

  // --- MAIN REQUEST: Fetch all doc project groups dynamically ---
  const candidateRepos = [
    "tripgenius",
    "metapilot",
    "fundingfledge",
    "mentorhub",
    "cartera",
    "mesh",
    ...PORTFOLIO_REPOS.filter(
      (r) =>
        ![
          "tripgenius",
          "metapilot",
          "fundingfledge",
          "mentorhub",
          "cartera",
          "mesh",
        ].includes(r.toLowerCase())
    ),
  ];

  const projectGroups: DocGroupResponse[] = [];

  for (const repo of candidateRepos) {
    const config = PROJECT_CONFIGS[repo.toLowerCase()] || {
      title: `${repo.charAt(0).toUpperCase() + repo.slice(1)} docs`,
      subtitle: `System architecture and specifications for ${repo}.`,
      localFolderNames: [repo],
    };

    let docFiles: DocFileItem[] = [];

    // 1. Check GitHub API for prod branch (fallback main)
    try {
      let githubItems: any[] = [];
      for (const branch of ["prod", "main"]) {
        const ghRes = await fetch(
          `https://api.github.com/repos/${username}/${repo}/contents/docs?ref=${branch}`,
          { headers, next: { revalidate: 1800 } }
        );
        if (ghRes.ok) {
          const data = await ghRes.json();
          if (Array.isArray(data)) {
            githubItems = data.filter(
              (f) => f.type === "file" && f.name.endsWith(".md")
            );
            if (githubItems.length > 0) break;
          }
        }
      }

      if (githubItems.length > 0) {
        docFiles = githubItems.map((item, idx) => {
          const title = formatTitleFromFilename(item.name);
          return {
            id: `${repo}-${item.name.replace(/\.md$/i, "")}`,
            slug: item.name.replace(/\.md$/i, ""),
            date: "Nov 2026",
            title,
            path: item.name,
            repo,
            summary: `Technical specification and documentation from ${repo}/docs/${item.name}`,
          };
        });
      }
    } catch {
      // Ignore network errors and continue to local fallback
    }

    // 2. Check local folder fallback if GitHub returned no items
    if (docFiles.length === 0) {
      const folderNames = config.localFolderNames || [repo];
      for (const folder of folderNames) {
        const localDocDir = path.join(localBasePath, folder, "docs");
        if (fs.existsSync(localDocDir)) {
          try {
            const files = fs.readdirSync(localDocDir);
            const mdFiles = files.filter(
              (f) =>
                (f.endsWith(".md") || f.endsWith(".mdx")) &&
                !f.toLowerCase().includes("readme")
            );
            if (mdFiles.length > 0) {
              docFiles = mdFiles.slice(0, 8).map((f) => {
                const title = formatTitleFromFilename(f);
                return {
                  id: `${repo}-${f.replace(/\.mdx?$/i, "")}`,
                  slug: f.replace(/\.mdx?$/i, ""),
                  date: "Nov 2026",
                  title,
                  path: f,
                  repo,
                  summary: `Technical specification for ${title} in repository ${repo}.`,
                };
              });
              break;
            }
          } catch {
            // Continue
          }
        }
      }
    }

    // 3. Fallback to sensible defaults if neither remote nor local has docs yet
    if (docFiles.length === 0) {
      const defaultTitles: Record<string, string[]> = {
        tripgenius: [
          "TripGenius Core API Specification & Route Optimization",
          "Dynamic Graph Search for Multi-Modal Route Optimization",
          "Itinerary State Machine & Conflict-Free Offline Sync",
          "Geo-Spatial Clustering & POI Ranking Engine",
          "Multi-Modal Transit Fare Calculation & Currency Normalization",
        ],
        metapilot: [
          "MetaPilot Portal Overview & Core Architecture",
          "Scheduler Engine & Distributed Cron Dispatcher",
          "Multi-Tenant Workspace Isolation & RBAC Design",
          "Realtime WebSocket Event Stream & Fanout Pipeline",
          "Webhook Signature Verification & Ingress Safety",
        ],
        fundingfledge: [
          "FundingFledge Capital Pool & Escrow Smart Contracts",
          "Dynamic Risk Assessment & Underwriting Algorithm",
          "KYC/AML Identity Verification Ingress Webhooks",
          "Milestone-Based Disbursement State Machine",
          "Real-time Investor Portfolio & Ledger Sync",
        ],
        mentorhub: [
          "MentorHub Realtime Matching Engine & Availability Graph",
          "WebRTC Audio/Video Signaling & Media Mesh Gateway",
          "Session Booking & Conflict-Free Calendar Sync",
          "Skill Taxonomy & Recommendation Embedding Vectors",
          "Interactive Code Sandbox & Collaborative Canvas",
        ],
        cartera: [
          "Cartera Double-Entry Accounting Engine & Currency Ledger",
          "PostgreSQL Sharding & Streaming Replication Topology",
          "Automated Canary Health Scoring with ROLLBACKX",
          "Multi-Bank Financial Feed Parser & Plaid Ingress",
          "Zero-Trust Ingress with Cloudflare Tunnels",
        ],
        mesh: [
          "Mesh Peer-to-Peer Protocol & DHT Discovery",
          "Encrypted WireGuard Virtual Overlay Network",
          "Gossipsub High-Throughput Message Dissemination",
          "NAT Traversal & STUN/TURN Relay Topologies",
          "Zero-Trust Node Authentication & Key Exchange",
        ],
      };

      const titles = defaultTitles[repo.toLowerCase()] || [
        `${config.title} Core Architecture`,
        `${config.title} API Reference Specification`,
        `${config.title} Deployment & Infrastructure Topology`,
        `${config.title} Database Schema & Migrations`,
        `${config.title} Security Model & Access Policies`,
      ];

      const dates = ["Nov 06, 2026", "Oct 28, 2026", "Oct 14, 2026", "Sep 22, 2026", "Aug 19, 2026"];

      docFiles = titles.map((t, idx) => ({
        id: `${repo}-doc-${idx + 1}`,
        slug: `doc-${idx + 1}`,
        date: dates[idx % dates.length],
        title: t,
        path: `doc-${idx + 1}.md`,
        repo,
        summary: `Technical specification and architecture guidelines for ${t}.`,
      }));
    }

    projectGroups.push({
      project: repo,
      title: config.title,
      subtitle: config.subtitle,
      archiveLabel: "All docs →",
      items: docFiles,
    });
  }

  return NextResponse.json({ projectGroups });
}
