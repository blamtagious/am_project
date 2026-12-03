"use client";

import { useCallback, useEffect, useState } from "react";

interface HealthPayload {
  ok: boolean;
  service: string;
  timestamp: string;
  runtime: {
    nodeVersion: string;
    env: string;
    region: string;
    url: string | null;
  };
  git: {
    provider: string;
    repoOwner: string;
    repoSlug: string;
    branch: string;
    commitSha: string;
    commitMessage: string | null;
  };
}

interface EchoPayload {
  ok: boolean;
  echo?: string;
  requestId?: string;
  receivedAt?: string;
  region?: string;
  error?: string;
}

interface InitialMetadata {
  env: string;
  region: string;
  repo: string;
  branch: string;
  commitSha: string;
}

export function ConnectionDashboard({ initial }: { initial: InitialMetadata }) {
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [healthLatency, setHealthLatency] = useState<number | null>(null);
  const [healthStatus, setHealthStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [healthError, setHealthError] = useState<string | null>(null);

  const [message, setMessage] = useState("Hello from am_project");
  const [echoResult, setEchoResult] = useState<EchoPayload | null>(null);
  const [echoLatency, setEchoLatency] = useState<number | null>(null);
  const [echoLoading, setEchoLoading] = useState(false);

  const runHealthCheck = useCallback(async () => {
    setHealthStatus("loading");
    setHealthError(null);
    const started = performance.now();

    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      const elapsed = Math.round(performance.now() - started);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as HealthPayload;
      setHealth(data);
      setHealthLatency(elapsed);
      setHealthStatus("ok");
    } catch (err) {
      setHealthStatus("error");
      setHealthError(err instanceof Error ? err.message : "Request failed");
    }
  }, []);

  useEffect(() => {
    void runHealthCheck();
  }, [runHealthCheck]);

  async function runEchoTest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEchoLoading(true);
    const started = performance.now();

    try {
      const res = await fetch("/api/echo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const elapsed = Math.round(performance.now() - started);
      const data = (await res.json()) as EchoPayload;
      setEchoResult(data);
      setEchoLatency(elapsed);
    } catch (err) {
      setEchoResult({
        ok: false,
        error: err instanceof Error ? err.message : "Request failed",
      });
      setEchoLatency(null);
    } finally {
      setEchoLoading(false);
    }
  }

  const badgeClass =
    healthStatus === "ok"
      ? "badge ok"
      : healthStatus === "error"
        ? "badge err"
        : "badge warn";

  const badgeText =
    healthStatus === "ok"
      ? `Connected (${healthLatency ?? 0} ms)`
      : healthStatus === "error"
        ? `Check failed`
        : "Checking API...";

  return (
    <main className="shell">
      <header className="header">
        <div className="title-group">
          <h1>am_project Connection Check</h1>
          <p className="subtitle">
            Verifying GitHub → Vercel deployment and serverless API round-trips.
          </p>
        </div>
        <div className={badgeClass}>
          <span className="dot" />
          <span>{badgeText}</span>
        </div>
      </header>

      <section className="grid" aria-label="Deployment metadata">
        <div className="card">
          <div className="card-label">GitHub Repository</div>
          <div className="card-value">{initial.repo}</div>
          <div className="card-meta">
            branch: {health?.git.branch ?? initial.branch} · sha:{" "}
            {health?.git.commitSha ?? initial.commitSha}
          </div>
        </div>

        <div className="card">
          <div className="card-label">Vercel Runtime</div>
          <div className="card-value">{health?.runtime.env ?? initial.env}</div>
          <div className="card-meta">
            region: {health?.runtime.region ?? initial.region} ·{" "}
            {health?.runtime.nodeVersion ?? "node"}
          </div>
        </div>

        <div className="card">
          <div className="card-label">API Health Latency</div>
          <div className="card-value">
            {healthLatency !== null ? `${healthLatency} ms` : "—"}
          </div>
          <div className="card-meta">
            {health?.timestamp ? `last ok: ${health.timestamp}` : "GET /api/health"}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">GET /api/health</h2>
          <button
            type="button"
            className="btn"
            onClick={() => void runHealthCheck()}
            disabled={healthStatus === "loading"}
          >
            {healthStatus === "loading" ? "Pinging..." : "Re-run Ping"}
          </button>
        </div>
        <pre className="code-block">
          {healthError
            ? JSON.stringify({ ok: false, error: healthError }, null, 2)
            : health
              ? JSON.stringify(health, null, 2)
              : "Loading /api/health..."}
        </pre>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2 className="panel-title">POST /api/echo</h2>
          {echoLatency !== null && (
            <span className="card-meta">round-trip: {echoLatency} ms</span>
          )}
        </div>
        <form className="row" onSubmit={runEchoTest}>
          <input
            className="input"
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a test payload..."
            aria-label="Test payload message"
          />
          <button type="submit" className="btn" disabled={echoLoading}>
            {echoLoading ? "Sending..." : "Send POST"}
          </button>
        </form>
        <pre className="code-block">
          {echoResult
            ? JSON.stringify(echoResult, null, 2)
            : 'Click "Send POST" to test a serverless POST round-trip.'}
        </pre>
      </section>
    </main>
  );
}
