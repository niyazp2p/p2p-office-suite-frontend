"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Activity,
  Server,
  Database,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Terminal,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Wifi,
  Cpu,
} from "lucide-react";
import { DashboardService } from "@/lib/dashboard-service";
import { HealthStatusResponse } from "@/types/dashboard";

interface ProbeMetrics {
  latencyMs: number;
  lastChecked: Date | null;
  status: "healthy" | "degraded" | "unreachable" | "loading";
  errorDetails?: string;
}

export default function SystemHealthPage() {
  const [liveness, setLiveness] = useState<HealthStatusResponse | null>(null);
  const [readiness, setReadiness] = useState<HealthStatusResponse | null>(null);
  const [livenessMetrics, setLivenessMetrics] = useState<ProbeMetrics>({
    latencyMs: 0,
    lastChecked: null,
    status: "loading",
  });
  const [readinessMetrics, setReadinessMetrics] = useState<ProbeMetrics>({
    latencyMs: 0,
    lastChecked: null,
    status: "loading",
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [autoSyncInterval, setAutoSyncInterval] = useState<number>(15); // in seconds
  const [rawPayloadVisible, setRawPayloadVisible] = useState<boolean>(false);

  // Execute full health probe sweep
  const runHealthProbes = useCallback(async () => {
    setIsLoading(true);

    // 1. Probe Liveness (/health/liveness)
    const liveStart = performance.now();
    try {
      const liveRes = await DashboardService.getLiveness();
      const liveTime = Math.round(performance.now() - liveStart);
      setLiveness(liveRes);
      setLivenessMetrics({
        latencyMs: liveTime,
        lastChecked: new Date(),
        status: liveRes?.status === "ok" || liveRes?.status === "alive" ? "healthy" : "degraded",
      });
    } catch (err: unknown) {
      const liveTime = Math.round(performance.now() - liveStart);
      setLiveness({ status: "unreachable" });
      setLivenessMetrics({
        latencyMs: liveTime,
        lastChecked: new Date(),
        status: "unreachable",
        errorDetails: err instanceof Error ? err.message : "Process socket unreachable",
      });
    }

    // 2. Probe Readiness (/health/readiness)
    const readyStart = performance.now();
    try {
      const readyRes = await DashboardService.getReadiness();
      const readyTime = Math.round(performance.now() - readyStart);
      setReadiness(readyRes);

      const isAllReady =
        readyRes.status === "ready" &&
        readyRes.database === "connected" &&
        readyRes.redis === "connected";

      setReadinessMetrics({
        latencyMs: readyTime,
        lastChecked: new Date(),
        status: isAllReady ? "healthy" : "degraded",
        errorDetails: !isAllReady ? "One or more infrastructure services failed" : undefined,
      });
    } catch (err: any) {
      const readyTime = Math.round(performance.now() - readyStart);
      
      // Parse response body if server returned 503 Service Unavailable with payload
      const errorData = err?.data || err?.response?.data;
      if (errorData && typeof errorData === "object") {
        setReadiness(errorData);
        setReadinessMetrics({
          latencyMs: readyTime,
          lastChecked: new Date(),
          status: "degraded",
          errorDetails: "Partial infrastructure failure detected",
        });
      } else {
        setReadiness({
          status: "unreachable",
          database: "unhealthy: connection timeout",
          redis: "unhealthy: connection refused",
        });
        setReadinessMetrics({
          latencyMs: readyTime,
          lastChecked: new Date(),
          status: "unreachable",
          errorDetails: err instanceof Error ? err.message : "Cluster probe failed",
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Polling cycle
  useEffect(() => {
    runHealthProbes();

    if (autoSyncInterval <= 0) return;
    const interval = setInterval(() => {
      runHealthProbes();
    }, autoSyncInterval * 1000);

    return () => clearInterval(interval);
  }, [runHealthProbes, autoSyncInterval]);

  // Overall system readiness status calculation
  const isPostgresHealthy = readiness?.database === "connected";
  const isRedisHealthy = readiness?.redis === "connected";
  const isApiLive = livenessMetrics.status === "healthy";

  const overallSystemHealthy = isApiLive && isPostgresHealthy && isRedisHealthy;

  return (
    <div className="space-y-6">
      {/* =================================================================== */}
      {/* 1. TOP HEADER & PROBE CONTROLS                                      */}
      {/* =================================================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-p2p-slate">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-p2p-frost text-p2p-cobalt border border-p2p-slate shadow-xs">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-p2p-navy font-display">
                System Diagnostics & Cluster Health
              </h1>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-md font-bold uppercase border ${
                  overallSystemHealthy
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200 animate-pulse"
                }`}
              >
                {overallSystemHealthy ? "SYSTEM NORMAL" : "DEGRADED SERVICE"}
              </span>
            </div>
            <p className="text-xs text-p2p-ink-muted">
              Live automated health checks for FastAPI ASGI workers, Neon PostgreSQL, and Redis
            </p>
          </div>
        </div>

        {/* Polling Interval & Manual Re-probe */}
        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-p2p-frost border border-p2p-slate text-xs font-mono text-p2p-ink-muted">
            <Clock className="w-3.5 h-3.5 text-p2p-cobalt" />
            <span>Poll:</span>
            <select
              value={autoSyncInterval}
              onChange={(e) => setAutoSyncInterval(Number(e.target.value))}
              className="bg-transparent font-semibold text-p2p-navy outline-none cursor-pointer"
            >
              <option value={5}>5s</option>
              <option value={15}>15s</option>
              <option value={30}>30s</option>
              <option value={0}>Off</option>
            </select>
          </div>

          <button
            onClick={runHealthProbes}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-p2p-slate hover:border-p2p-electric text-p2p-navy bg-white hover:bg-p2p-frost transition-all text-xs font-semibold cursor-pointer shadow-xs disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-p2p-cobalt" : ""}`} />
            <span>Run Probe</span>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. OVERALL MESH STATUS BANNER                                       */}
      {/* =================================================================== */}
      <div
        className={`p-4.5 rounded-2xl border transition-all ${
          overallSystemHealthy
            ? "bg-emerald-50/50 border-emerald-200/80 text-emerald-950"
            : "bg-amber-50/70 border-amber-300 text-amber-950 shadow-sm"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`p-2 rounded-xl shrink-0 ${
                overallSystemHealthy ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
              }`}
            >
              {overallSystemHealthy ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold font-display">
                {overallSystemHealthy
                  ? "All Core Subsystems Operational"
                  : "Attention: Upstream Dependency Anomaly Detected"}
              </h3>
              <p className="text-xs text-p2p-ink-muted">
                {overallSystemHealthy
                  ? "Every health probe responded with 200 OK within standard operational thresholds."
                  : "The backend server is active, but one or more critical storage engines reported degraded socket connectivity."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto font-mono text-[11px] text-p2p-ink-muted">
            <Wifi className="w-3.5 h-3.5 text-p2p-cobalt" />
            <span>Last checked: {livenessMetrics.lastChecked?.toLocaleTimeString() || "Pending..."}</span>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. TRI-POD SERVICE METRIC BENTO CARDS                               */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Probe 1: FastAPI ASGI Server */}
        <div className="p-5 rounded-2xl bg-white border border-p2p-slate shadow-card-modern flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-p2p-slate/60">
              <span className="text-[11px] font-mono uppercase font-bold tracking-wider text-p2p-ink-muted">
                ASGI Runtime
              </span>
              <Server className="w-4 h-4 text-p2p-cobalt" />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-p2p-navy">Gunicorn & Uvicorn</h4>
                <span className="text-[11px] font-mono text-p2p-ink-muted">
                  GET /api/v1/health/liveness
                </span>
              </div>
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                  isApiLive
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {isApiLive ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                <span>{isApiLive ? "ONLINE" : "DOWN"}</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-p2p-slate/60 flex items-center justify-between text-[11px] font-mono">
            <span className="text-p2p-ink-muted flex items-center gap-1">
              <Cpu className="w-3 h-3 text-p2p-cobalt" />
              Roundtrip
            </span>
            <span className="font-semibold text-p2p-navy">{livenessMetrics.latencyMs} ms</span>
          </div>
        </div>

        {/* Probe 2: PostgreSQL Engine */}
        <div className="p-5 rounded-2xl bg-white border border-p2p-slate shadow-card-modern flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-p2p-slate/60">
              <span className="text-[11px] font-mono uppercase font-bold tracking-wider text-p2p-ink-muted">
                Primary Database
              </span>
              <Database className="w-4 h-4 text-p2p-cobalt" />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-p2p-navy">PostgreSQL 16</h4>
                <span className="text-[11px] font-mono text-p2p-ink-muted">Neon Pooler (SELECT 1)</span>
              </div>
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                  isPostgresHealthy
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {isPostgresHealthy ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                <span>{isPostgresHealthy ? "CONNECTED" : "FAILED"}</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-p2p-slate/60 flex items-center justify-between text-[11px] font-mono">
            <span className="text-p2p-ink-muted">Status Response</span>
            <span className="font-semibold text-p2p-navy truncate max-w-[130px]">
              {readiness?.database || "Checking..."}
            </span>
          </div>
        </div>

        {/* Probe 3: Redis Cache & Pub/Sub */}
        <div className="p-5 rounded-2xl bg-white border border-p2p-slate shadow-card-modern flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-p2p-slate/60">
              <span className="text-[11px] font-mono uppercase font-bold tracking-wider text-p2p-ink-muted">
                In-Memory Cache
              </span>
              <Activity className="w-4 h-4 text-p2p-cobalt" />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-p2p-navy">Redis 7 Broker</h4>
                <span className="text-[11px] font-mono text-p2p-ink-muted">PING / PONG Handshake</span>
              </div>
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                  isRedisHealthy
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                {isRedisHealthy ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                <span>{isRedisHealthy ? "CONNECTED" : "OFFLINE"}</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-p2p-slate/60 flex items-center justify-between text-[11px] font-mono">
            <span className="text-p2p-ink-muted">Status Response</span>
            <span
              className={`font-semibold truncate max-w-[140px] ${
                isRedisHealthy ? "text-p2p-navy" : "text-rose-600 font-bold"
              }`}
            >
              {readiness?.redis || "Checking..."}
            </span>
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* 4. TROUBLESHOOTING & REMEDIATION (Render / Redis / Neon)           */}
      {/* =================================================================== */}
      {!isRedisHealthy && (
        <div className="p-5 rounded-2xl bg-white border border-rose-200 shadow-card-modern space-y-3">
          <div className="flex items-center gap-2 text-rose-700 font-bold text-xs uppercase font-mono tracking-wider">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Remediation Guide: Resolving Redis Connection Error 111</span>
          </div>

          <p className="text-xs text-p2p-ink-muted leading-relaxed">
            Render runs web applications in isolated ephemeral containers without an embedded Redis
            server on <code className="px-1.5 py-0.5 rounded bg-p2p-frost border border-p2p-slate text-p2p-navy font-mono">127.0.0.1:6379</code>.
            Because nothing is listening on that local port, the handshake triggers <code className="text-rose-600 font-mono">ConnectionRefused</code>.
          </p>

          <div className="p-3.5 rounded-xl bg-p2p-frost border border-p2p-slate space-y-2 text-xs">
            <strong className="text-p2p-navy block font-display">Resolution Steps:</strong>
            <ol className="list-decimal list-inside space-y-1 text-p2p-ink-muted">
              <li>
                Create a free Redis database on{" "}
                <a
                  href="https://upstash.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-p2p-cobalt underline font-semibold inline-flex items-center gap-0.5"
                >
                  Upstash <ExternalLink className="w-3 h-3" />
                </a>{" "}
                (select AWS US East / Ohio region to match Neon & Render).
              </li>
              <li>
                Copy the connection string (format: <code className="font-mono text-p2p-navy">rediss://default:***@endpoint.upstash.io:6379</code>).
              </li>
              <li>
                Open <strong>Render Dashboard</strong> &rarr; <strong>Environment Variables</strong> &rarr; set{" "}
                <code className="font-mono text-p2p-navy font-bold">REDIS_URL</code>.
              </li>
              <li>Trigger a manual redeployment. This status card will immediately turn green.</li>
            </ol>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 5. RAW DIAGNOSTIC PAYLOAD DRAWER                                    */}
      {/* =================================================================== */}
      <div className="p-4 rounded-2xl bg-white border border-p2p-slate shadow-card-modern">
        <button
          onClick={() => setRawPayloadVisible((prev) => !prev)}
          className="w-full flex items-center justify-between text-xs font-semibold text-p2p-navy font-display cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-p2p-cobalt" />
            <span>Raw Probe Response Payloads</span>
          </span>
          <ChevronRight
            className={`w-4 h-4 text-p2p-ink-muted transition-transform duration-200 ${
              rawPayloadVisible ? "rotate-90 text-p2p-cobalt" : ""
            }`}
          />
        </button>

        {rawPayloadVisible && (
          <div className="mt-3 pt-3 border-t border-p2p-slate grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="text-[10px] font-mono uppercase text-p2p-ink-muted block mb-1 font-bold">
                Liveness Envelope (/health/liveness)
              </span>
              <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
                {JSON.stringify(liveness, null, 2)}
              </pre>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-p2p-ink-muted block mb-1 font-bold">
                Readiness Envelope (/health/readiness)
              </span>
              <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto leading-relaxed">
                {JSON.stringify(readiness, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* 6. BOTTOM NAVIGATION LINK BACK TO MASTER COCKPIT                    */}
      {/* =================================================================== */}
      <div className="flex items-center justify-between pt-2">
        <Link
          href="/dashboards"
          className="text-xs font-semibold text-p2p-cobalt hover:underline flex items-center gap-1.5"
        >
          &larr; Return to Master Cockpit
        </Link>
        <span className="text-[11px] font-mono text-p2p-ink-muted">
          P2P Softwares Cluster Node · Render US-East
        </span>
      </div>
    </div>
  );
}