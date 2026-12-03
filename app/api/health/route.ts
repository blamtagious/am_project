import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = {
    ok: true,
    service: "am_project",
    timestamp: new Date().toISOString(),
    runtime: {
      nodeVersion: process.version,
      env: process.env.VERCEL_ENV ?? "local",
      region: process.env.VERCEL_REGION ?? "local",
      url: process.env.VERCEL_URL ?? null,
    },
    git: {
      provider: process.env.VERCEL_GIT_PROVIDER ?? "github",
      repoOwner: process.env.VERCEL_GIT_REPO_OWNER ?? "blamtagious",
      repoSlug: process.env.VERCEL_GIT_REPO_SLUG ?? "am_project",
      branch: process.env.VERCEL_GIT_COMMIT_REF ?? "local",
      commitSha: process.env.VERCEL_GIT_COMMIT_SHA
        ? process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7)
        : "local",
      commitMessage: process.env.VERCEL_GIT_COMMIT_MESSAGE ?? null,
    },
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
