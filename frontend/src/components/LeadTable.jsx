import { Link } from "react-router-dom";
import Icon from "./Icon";
import StatusBadge from "./StatusBadge";

const AVATAR_COLORS = ["#F97316", "#8B5CF6", "#0EA5E9", "#EC4899", "#14B8A6", "#64748B", "#EAB308"];

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function initials(name) {
  return String(name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function avatarColor(name) {
  const text = String(name || "");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export default function LeadTable({ leads, loading, compact = false }) {
  if (loading) {
    return <p className="muted">Loading leads…</p>;
  }
  if (!leads || leads.length === 0) {
    return (
      <div className="empty-state">
        <p>No leads found.</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="lead-table">
        <thead>
          <tr>
            <th className="lead-table__check">
              <input type="checkbox" className="lead-check" aria-label="Select all leads" />
            </th>
            <th>Lead</th>
            {compact ? null : <th>Phone</th>}
            <th>Source</th>
            <th>Status</th>
            <th>Created</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id}>
              <td className="lead-table__check">
                <input
                  type="checkbox"
                  className="lead-check"
                  aria-label={`Select ${lead.name}`}
                />
              </td>
              <td>
                <div className="lead-cell">
                  <span
                    className="lead-cell__avatar"
                    style={{ background: avatarColor(lead.name) }}
                    aria-hidden="true"
                  >
                    {initials(lead.name)}
                  </span>
                  <div>
                    <span className="lead-table__name">{lead.name}</span>
                    <span className="lead-cell__email">{lead.email}</span>
                  </div>
                </div>
              </td>
              {compact ? null : <td>{lead.phone}</td>}
              <td>{lead.source || "—"}</td>
              <td>
                <StatusBadge status={lead.status} />
              </td>
              <td>{formatDate(lead.created_at)}</td>
              <td className="lead-table__actions">
                <Link
                  className="icon-btn"
                  to={`/leads/${lead.id}`}
                  aria-label={`View ${lead.name}`}
                  title="View lead"
                >
                  <Icon name="arrow" size={15} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
