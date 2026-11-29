import { NextResponse } from "next/server";
import { PORTFOLIO_REPOS } from "@/config/portfolio-repos";

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  fork: boolean;
  topics?: string[];
  pushed_at: string;
  updated_at: string;
  owner: {
    login: string;
  };
}

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  const mainDomain = process.env.NEXT_PUBLIC_MAIN_DOMAIN || "omghante.me";
  const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME || "omghante";
  const paperOrg = process.env.NEXT_PUBLIC_PAPER_ORG || "artificialpaper";

  // Normalize allowed repository names to lowercase
  const targetRepos = PORTFOLIO_REPOS.map((r) => r.toLowerCase());
  const trackPaperEcosystem = targetRepos.includes("paper");

  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "omghante-dynamic-portfolio",
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    // 1. Fetch repositories dynamically from GitHub API
    const [userReposRes, orgReposRes] = await Promise.allSettled([
      fetch(
        `https://api.github.com/users/${username}/repos?per_page=100&type=owner&sort=pushed`,
        { headers }
      ),
      fetch(
        `https://api.github.com/orgs/${paperOrg}/repos?per_page=100&type=all&sort=pushed`,
        { headers }
      ),
    ]);

    const userRepos: GitHubRepo[] = [];
    const orgRepos: GitHubRepo[] = [];

    if (userReposRes.status === "fulfilled" && userReposRes.value.ok) {
      const data = await userReposRes.value.json();
      if (Array.isArray(data)) {
        userRepos.push(...data);
      }
    }

    if (orgReposRes.status === "fulfilled" && orgReposRes.value.ok) {
      const data = await orgReposRes.value.json();
      if (Array.isArray(data)) {
        orgRepos.push(...data);
      }
    }

    const projectsWithProdStats: any[] = [];

    // 2. Handle "paper" as a single unified project tracking all artificialpaper repositories
    if (trackPaperEcosystem && orgRepos.length > 0) {
      // Find the most recently updated repo / commit on 'prod' across ALL artificialpaper repos
      let latestPaperProdDate: string | null = null;
      let latestPaperPushDate: string = orgRepos[0].pushed_at || orgRepos[0].updated_at;
      let totalPaperStars = 0;
      let paperDescription =
        "Agentic AI & token-streaming LLM inference gateway, voice runtime & tools ecosystem.";

      await Promise.all(
        orgRepos.map(async (repo) => {
          totalPaperStars += repo.stargazers_count || 0;

          // Track latest push across the organization
          const pushTime = new Date(repo.pushed_at || repo.updated_at).getTime();
          if (pushTime > new Date(latestPaperPushDate).getTime()) {
            latestPaperPushDate = repo.pushed_at || repo.updated_at;
          }

          if (repo.name === "paper-core" && repo.description) {
            paperDescription = repo.description;
          }

          // Check if this repository has a commit on the 'prod' branch
          try {
            const prodRes = await fetch(
              `https://api.github.com/repos/${paperOrg}/${repo.name}/commits?sha=prod&per_page=1`,
              { headers }
            );
            if (prodRes.ok) {
              const commits = await prodRes.json();
              if (Array.isArray(commits) && commits.length > 0) {
                const commitDate =
                  commits[0]?.commit?.committer?.date ||
                  commits[0]?.commit?.author?.date;
                if (commitDate) {
                  if (
                    !latestPaperProdDate ||
                    new Date(commitDate).getTime() > new Date(latestPaperProdDate).getTime()
                  ) {
                    latestPaperProdDate = commitDate;
                  }
                }
              }
            }
          } catch {
            // Ignore individual fetch errors
          }
        })
      );

      projectsWithProdStats.push({
        id: "artificialpaper-paper",
        name: "paper",
        subdomain: "paper",
        liveUrl: `https://paper.${mainDomain}`,
        repoUrl: `https://github.com/${paperOrg}`,
        description: paperDescription,
        stars: totalPaperStars,
        updatedAt: latestPaperProdDate || latestPaperPushDate,
        hasProdBranch: !!latestPaperProdDate,
        org: "paper",
      });
    }

    // 3. Handle individual repositories matching PORTFOLIO_REPOS
    const filteredUserRepos = userRepos.filter((repo) => {
      if (repo.fork) return false;
      const nameLower = repo.name.toLowerCase();
      // Exclude 'paper' from user repos check since it is handled by the organization
      return targetRepos.includes(nameLower) && nameLower !== "paper";
    });

    await Promise.all(
      filteredUserRepos.map(async (repo) => {
        const owner = repo.owner.login;
        const prodCommitsUrl = `https://api.github.com/repos/${owner}/${repo.name}/commits?sha=prod&per_page=1`;

        let prodCommitDate: string | null = null;
        let prodCommitMessage: string | null = null;

        try {
          const prodRes = await fetch(prodCommitsUrl, { headers });
          if (prodRes.ok) {
            const commits = await prodRes.json();
            if (Array.isArray(commits) && commits.length > 0) {
              const latest = commits[0];
              prodCommitDate =
                latest?.commit?.committer?.date ||
                latest?.commit?.author?.date ||
                null;
              prodCommitMessage = latest?.commit?.message || null;
            }
          }
        } catch {
          // If prod branch check fails or not found, proceed
        }

        const subdomain = repo.name.toLowerCase().replace(/[^a-z0-9]/g, "");
        const effectiveUpdatedAt =
          prodCommitDate || repo.pushed_at || repo.updated_at;

        projectsWithProdStats.push({
          id: `${owner}-${repo.name}`,
          name: repo.name,
          subdomain,
          liveUrl: repo.homepage || `https://${subdomain}.${mainDomain}`,
          repoUrl: repo.html_url,
          description:
            repo.description || "Open source software project by Om Ghante.",
          stars: repo.stargazers_count,
          updatedAt: effectiveUpdatedAt,
          hasProdBranch: !!prodCommitDate,
          prodCommitMessage,
          org: "default",
        });
      })
    );

    // 4. Reorder: Most recently updated on prod branch comes first (#1)
    projectsWithProdStats.sort((a, b) => {
      if (a.hasProdBranch && !b.hasProdBranch) return -1;
      if (!a.hasProdBranch && b.hasProdBranch) return 1;

      const timeA = new Date(a.updatedAt).getTime();
      const timeB = new Date(b.updatedAt).getTime();
      return timeB - timeA;
    });

    return NextResponse.json(
      {
        total: projectsWithProdStats.length,
        projects: projectsWithProdStats,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch GitHub projects dynamically", details: String(error) },
      { status: 500 }
    );
  }
}
