import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import Header from "../components/Header";
import Icon from "../components/Icon";
import LeadTable from "../components/LeadTable";
import NewLeadModal from "../components/NewLeadModal";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import { fetchDashboardStats, fetchLeads } from "../services/leads";

const STAGES = [
  { key: "new", label: "New", color: "#93C5FD" },
  { key: "contacted", label: "Contacted", color: "#3B82F6" },
  { key: "qualified", label: "Qualified", color: "#1D4ED8" },
  { key: "converted", label: "Converted", color: "#10B981" },
  { key: "lost", label: "Lost", color: "#D0D5DD" },
];

const CHART_W = 600;
const CHART_H = 220;

function niceScale(value) {
  const max = Math.max(value, 1);
  const magnitude = 10 ** Math.floor(Math.log10(max));
  const step =
    [0.1, 0.2, 0.5, 1, 2, 5, 10]
      .map((s) => Math.max(1, s * magnitude))
      .find((s) => Math.ceil(max / s) <= 5) ?? magnitude * 10;
  const top = step * Math.ceil(max / step);
  const ticks = [];
  for (let t = top; t >= 0; t -= step) ticks.push(t);
  return { top, ticks };
}

function shortDate(value) {
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function percent(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 1000) / 10;
}

export default function Dashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [statsData, leadsData] = await Promise.all([
        fetchDashboardStats(token),
        fetchLeads(token, {
          page: 1,
          page_size: 5,
          sort_by: "created_at",
          sort_dir: "desc",
        }),
      ]);
      setStats(statsData);
      setRecent(leadsData.items);
    } catch (err) {
      setError(err.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const maxSource = useMemo(() => {
    const counts = stats?.by_source?.map((item) => item.count) ?? [0];
    return Math.max(1, ...counts);
  }, [stats]);

  const trend = useMemo(() => {
    const days = stats?.leads_over_time ?? [];
    if (days.length === 0) return null;
    const { top, ticks } = niceScale(Math.max(...days.map((d) => d.count)));
    const step = days.length > 1 ? CHART_W / (days.length - 1) : 0;
    const points = days.map((d, i) => [
      days.length > 1 ? i * step : CHART_W / 2,
      CHART_H - (d.count / top) * CHART_H,
    ]);
    const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const area = `${line} L${points[points.length - 1][0].toFixed(1)} ${CHART_H} L${points[0][0].toFixed(1)} ${CHART_H} Z`;
    const labelIdx = [...new Set([0, Math.floor((days.length - 1) / 2), days.length - 1])];
    return {
      line,
      area,
      ticks,
      labels: labelIdx.map((i) => shortDate(days[i].date)),
      total: days.reduce((sum, d) => sum + d.count, 0),
    };
  }, [stats]);

  const pipeline = useMemo(() => {
    if (!stats) return null;
    const total = STAGES.reduce((sum, s) => sum + (stats[s.key] || 0), 0);
    let offset = 0;
    const segments = STAGES.map((s) => {
      const count = stats[s.key] || 0;
      const pct = percent(count, total);
      const segment = { ...s, count, pct, dash: `${Math.max(0, pct - 0.6)} ${100 - Math.max(0, pct - 0.6)}`, offset: -offset };
      offset += pct;
      return segment;
    });
    const winRate = percent(stats.converted || 0, total);
    const active = (stats.new || 0) + (stats.contacted || 0) + (stats.qualified || 0);
    return { total, segments, winRate, active };
  }, [stats]);

  return (
    <AppLayout>
      <Header
        title="Dashboard"
        subtitle="Agency lead overview"
        actions={
          <button type="button" className="btn btn-primary btn-small" onClick={() => setModalOpen(true)}>
            <Icon name="plus" size={15} strokeWidth={2.4} />
            New Lead
          </button>
        }
      />
      <section className="page">
        {error ? <p className="alert alert--error">{error}</p> : null}
        {loading ? (
          <p className="muted">Loading dashboard…</p>
        ) : !stats ? (
          <p className="muted">
            Dashboard data is unavailable. Please refresh and try again.
          </p>
        ) : (
          <>
            <div className="hero">
              <div className="hero__copy">
                <span className="hero__eyebrow">
                  <span className="status-dot" aria-hidden="true" />
                  Pipeline live
                </span>
                <h2>Your lead pipeline at a glance</h2>
                <p>
                  <b>{pipeline.active} active leads</b> are moving through your pipeline. Capture new inquiries from the
                  public form, and let AI score each lead and draft your first reply.
                </p>
                <div className="hero__actions">
                  <Link className="btn btn-primary" to="/leads">
                    Open leads
                    <Icon name="arrow" size={16} />
                  </Link>
                  <Link className="btn btn-ghost-dark" to="/follow-ups">
                    Follow-up queue
                  </Link>
                </div>
              </div>
              <div className="hero__metrics">
                <div className="hero-metric">
                  <span>Win rate</span>
                  <strong>{pipeline.winRate}%</strong>
                  <small>Converted of all leads</small>
                </div>
                <div className="hero-metric">
                  <span>Last 30 days</span>
                  <strong>{trend ? `+${trend.total}` : "—"}</strong>
                  <small>New leads captured</small>
                </div>
              </div>
            </div>

            <div className="stat-grid">
              <StatCard label="Total leads" value={stats.total_leads} icon="leads" />
              <StatCard label="New" value={stats.new} accent="blue" icon="inbox" />
              <StatCard label="Contacted" value={stats.contacted} accent="amber" icon="phone" />
              <StatCard label="Qualified" value={stats.qualified} accent="purple" icon="sparkle" />
              <StatCard label="Converted" value={stats.converted} accent="green" icon="check" />
              <StatCard label="Lost" value={stats.lost} accent="red" icon="x" />
            </div>

            <div className="dashboard-grid dashboard-grid--charts">
              <div className="panel">
                <div className="panel__head">
                  <div>
                    <h2 className="panel__title">Lead volume</h2>
                    <p className="panel__sub">New leads per day, last 30 days</p>
                  </div>
                </div>
                {!trend ? (
                  <p className="muted">No recent lead activity.</p>
                ) : (
                  <>
                    <div className="trend-chart">
                      <div className="trend-chart__axis" aria-hidden="true">
                        {trend.ticks.map((t, i) => (
                          <span key={i}>{t}</span>
                        ))}
                      </div>
                      <div
                        className="trend-chart__plot"
                        style={{ backgroundSize: `100% ${100 / Math.max(trend.ticks.length - 1, 1)}%` }}
                      >
                        <svg
                          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
                          preserveAspectRatio="none"
                          role="img"
                          aria-label="Leads per day over the last 30 days"
                        >
                          <defs>
                            <linearGradient id="lp-area" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0" stopColor="#2563EB" stopOpacity="0.22" />
                              <stop offset="1" stopColor="#2563EB" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path d={trend.area} fill="url(#lp-area)" />
                          <path
                            d={trend.line}
                            fill="none"
                            stroke="#2563EB"
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                      </div>
                    </div>
                    <div className="trend-chart__labels">
                      {trend.labels.map((label, i) => (
                        <span key={i}>{label}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="panel">
                <div>
                  <h2 className="panel__title">Pipeline stages</h2>
                  <p className="panel__sub">Share of leads in each stage</p>
                </div>
                <div className="donut">
                  <svg width="176" height="176" viewBox="0 0 42 42" aria-hidden="true">
                    <circle cx="21" cy="21" r="15.9" fill="none" stroke="#F2F4F7" strokeWidth="5" />
                    {pipeline.segments.map((s) =>
                      s.pct > 0 ? (
                        <circle
                          key={s.key}
                          cx="21"
                          cy="21"
                          r="15.9"
                          fill="none"
                          stroke={s.color}
                          strokeWidth="5"
                          strokeDasharray={s.dash}
                          strokeDashoffset={s.offset}
                        />
                      ) : null
                    )}
                  </svg>
                  <div className="donut__center">
                    <strong>{pipeline.winRate}%</strong>
                    <span>win rate</span>
                  </div>
                </div>
                <div className="legend">
                  {pipeline.segments.map((s) => (
                    <div className="legend__row" key={s.key}>
                      <span className="legend__swatch" style={{ background: s.color }} />
                      {s.label}
                      <span className="legend__pct">{s.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="panel">
                <div className="panel__head">
                  <div>
                    <h2 className="panel__title">Latest leads</h2>
                    <p className="panel__sub">The five most recent inquiries</p>
                  </div>
                  <div className="inline-actions">
                    <Link className="btn btn-small" to="/leads">
                      View all
                    </Link>
                  </div>
                </div>
                <LeadTable leads={recent} loading={false} compact />
              </div>

              <div className="panel">
                <div>
                  <h2 className="panel__title">Leads by source</h2>
                  <p className="panel__sub">Where your inquiries come from</p>
                </div>
                {stats.by_source.length === 0 ? (
                  <p className="muted">No source data yet.</p>
                ) : (
                  <div className="source-list">
                    {stats.by_source.map((item) => (
                      <div className="source-row" key={item.source}>
                        <span className="source-row__label" title={item.source}>
                          {item.source}
                        </span>
                        <span className="source-row__track">
                          <span
                            className="source-row__bar"
                            style={{
                              width: `${(item.count / maxSource) * 100}%`,
                            }}
                          />
                        </span>
                        <span className="source-row__count">{item.count}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </section>
      <NewLeadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={loadDashboard}
      />
    </AppLayout>
  );
}
