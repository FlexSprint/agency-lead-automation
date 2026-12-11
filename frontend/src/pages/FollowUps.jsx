import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import {
  cancelFollowUp,
  completeFollowUp,
  createFollowUp,
  fetchFollowUps,
  retryFollowUp,
} from "../services/followUps";
import { fetchLeads } from "../services/leads";

const FOLLOW_UP_STATUSES = ["Pending", "Processing", "Completed", "Failed", "Cancelled"];

function defaultDueInput() {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

function statusBadge(status) {
  if (status === "Completed") return "badge badge--converted";
  if (status === "Failed" || status === "Cancelled") return "badge badge--lost";
  if (status === "Processing") return "badge badge--qualified";
  return "badge badge--contacted";
}

export default function FollowUps() {
  const { token } = useAuth();
  const [searchParams] = useSearchParams();
  const initialLeadId = searchParams.get("leadId") || "";

  const [followUps, setFollowUps] = useState([]);
  const [leads, setLeads] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionBusyId, setActionBusyId] = useState(null);

  const [leadId, setLeadId] = useState(initialLeadId);
  const [dueAt, setDueAt] = useState(defaultDueInput);
  const [notes, setNotes] = useState("");
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [fuRes, leadsRes] = await Promise.all([
        fetchFollowUps(token, {
          page: 1,
          page_size: 50,
          status: statusFilter || undefined,
        }),
        fetchLeads(token, { page: 1, page_size: 50, sort_by: "created_at", sort_dir: "desc" }),
      ]);
      setFollowUps(fuRes.items || []);
      const leadItems = leadsRes.items || [];
      setLeads(leadItems);
      if (!leadId && leadItems.length > 0) {
        setLeadId(String(leadItems[0].id));
      }
    } catch (err) {
      setError(err.message || "Failed to load follow-ups.");
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSchedule(event) {
    event.preventDefault();
    if (!leadId) return;
    setCreating(true);
    setCreateMsg("");
    setError("");
    try {
      await createFollowUp(token, Number(leadId), {
        due_at: new Date(dueAt).toISOString(),
        notes: notes.trim() || null,
      });
      setNotes("");
      setCreateMsg("Follow-up scheduled into automation queue.");
      await loadData();
    } catch (err) {
      setError(err.message || "Could not schedule follow-up.");
    } finally {
      setCreating(false);
    }
  }

  async function runAction(id, fn) {
    setActionBusyId(id);
    setError("");
    try {
      await fn(token, id);
      await loadData();
    } catch (err) {
      setError(err.message || "Action failed.");
    } finally {
      setActionBusyId(null);
    }
  }

  const leadMap = Object.fromEntries(leads.map((l) => [l.id, l]));

  return (
    <AppLayout>
      <Header
        title="Follow-Up Automation"
        subtitle="Schedule reminders, track outbox deliveries, and trigger n8n workflows"
      />

      <section className="page">
        <div className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Schedule Automated Follow-Up</h2>
          </div>
          {leads.length === 0 ? (
            <p className="muted">
              Add a lead first on <Link to="/leads" className="text-link">Leads</Link> or via the{" "}
              <Link to="/capture" className="text-link">Public Form</Link> to schedule follow-ups.
            </p>
          ) : (
            <form className="modal-card__form" onSubmit={handleSchedule}>
              <div className="form-grid">
                <label className="field">
                  <span>Lead</span>
                  <select
                    value={leadId}
                    onChange={(e) => setLeadId(e.target.value)}
                    required
                  >
                    {leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        #{l.id} — {l.name} ({l.company || l.email})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Due Date &amp; Time</span>
                  <input
                    type="datetime-local"
                    value={dueAt}
                    onChange={(e) => setDueAt(e.target.value)}
                    required
                  />
                </label>
                <label className="field">
                  <span>Reminder Note</span>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Send Loom audit + pricing scope"
                  />
                </label>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? "Scheduling…" : "Schedule Follow-Up"}
                </button>
                {createMsg ? <span className="alert alert--success">{createMsg}</span> : null}
              </div>
            </form>
          )}
        </div>

        <div className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Automation Queue ({followUps.length})</h2>
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter follow-ups by status"
            >
              <option value="">All statuses</option>
              {FOLLOW_UP_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {error ? <p className="alert alert--error">{error}</p> : null}

          {loading ? (
            <p className="muted">Loading follow-ups…</p>
          ) : followUps.length === 0 ? (
            <p className="muted">No follow-ups scheduled yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="lead-table">
                <thead>
                  <tr>
                    <th>Lead</th>
                    <th>Due At</th>
                    <th>Status</th>
                    <th>Attempts</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {followUps.map((fu) => {
                    const matched = leadMap[fu.lead_id];
                    const busy = actionBusyId === fu.id;
                    return (
                      <tr key={fu.id}>
                        <td className="lead-table__name">
                          <Link to={`/leads/${fu.lead_id}`} className="text-link">
                            {matched ? matched.name : `Lead #${fu.lead_id}`}
                          </Link>
                        </td>
                        <td>{new Date(fu.due_at).toLocaleString()}</td>
                        <td>
                          <span className={statusBadge(fu.status)}>{fu.status}</span>
                        </td>
                        <td>
                          {fu.attempt_count}/{fu.max_attempts}
                        </td>
                        <td>{fu.notes || "—"}</td>
                        <td className="lead-table__actions">
                          <div className="inline-actions">
                            {fu.status === "Pending" || fu.status === "Failed" ? (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-small btn-primary"
                                  disabled={busy}
                                  onClick={() => runAction(fu.id, completeFollowUp)}
                                >
                                  Complete
                                </button>
                                {fu.status === "Failed" ? (
                                  <button
                                    type="button"
                                    className="btn btn-small"
                                    disabled={busy}
                                    onClick={() => runAction(fu.id, retryFollowUp)}
                                  >
                                    Retry
                                  </button>
                                ) : null}
                                <button
                                  type="button"
                                  className="btn btn-small btn-danger"
                                  disabled={busy}
                                  onClick={() => runAction(fu.id, cancelFollowUp)}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <span className="muted">—</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </AppLayout>
  );
}
