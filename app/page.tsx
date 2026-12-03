import { ConnectionDashboard } from "./components/connection-dashboard";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initial = {
    env: process.env.VERCEL_ENV ?? "local",
    region: process.env.VERCEL_REGION ?? "local",
    repo: `${process.env.VERCEL_GIT_REPO_OWNER ?? "blamtagious"}/${
      process.env.VERCEL_GIT_REPO_SLUG ?? "am_project"
    }`,
    branch: process.env.VERCEL_GIT_COMMIT_REF ?? "main",
    commitSha: process.env.VERCEL_GIT_COMMIT_SHA
      ? process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7)
      : "local",
  };

  return <ConnectionDashboard initial={initial} />;
}
