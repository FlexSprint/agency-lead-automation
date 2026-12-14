import { NavLink } from "react-router-dom";
import BrandLogo from "./BrandLogo";
import Icon from "./Icon";

const SECTIONS = [
  {
    label: "Workspace",
    links: [
      { to: "/", label: "Dashboard", icon: "dashboard", end: true },
      { to: "/leads", label: "Leads", icon: "leads" },
      { to: "/follow-ups", label: "Follow-Ups", icon: "calendar" },
    ],
  },
  {
    label: "Capture",
    links: [{ to: "/capture", label: "Public Intake Form", icon: "form" }],
  },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <BrandLogo size={36} />
        <div className="sidebar__brand-copy">
          <span className="sidebar__brand-text">LeadPulse AI</span>
          <span className="sidebar__brand-sub">Lead Automation CRM</span>
        </div>
      </div>
      {SECTIONS.map((section) => (
        <div key={section.label}>
          <span className="sidebar__section-label">{section.label}</span>
          <nav className="sidebar__nav" aria-label={section.label}>
            {section.links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `sidebar__link${isActive ? " sidebar__link--active" : ""}`
                }
              >
                <Icon name={link.icon} />
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      ))}
      <div className="sidebar__footer">
        <span className="status-dot" aria-hidden="true" />
        <div>
          <b>AI pipeline active</b>
          Scoring and reply drafts on
        </div>
      </div>
    </aside>
  );
}
