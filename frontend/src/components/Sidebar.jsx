import { NavLink } from "react-router-dom";
import BrandLogo from "./BrandLogo";

const LINKS = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/leads", label: "Leads" },
  { to: "/follow-ups", label: "Follow-Ups" },
  { to: "/capture", label: "Public Intake Form" },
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
      <nav className="sidebar__nav">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `sidebar__link${isActive ? " sidebar__link--active" : ""}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <p className="sidebar__footer">AI-assisted lead pipeline</p>
    </aside>
  );
}
