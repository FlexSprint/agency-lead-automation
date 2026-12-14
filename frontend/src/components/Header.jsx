import { useAuth } from "../context/AuthContext";
import Icon from "./Icon";

function initials(text) {
  return String(text || "")
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function Header({ title, subtitle, actions }) {
  const { user, logout } = useAuth();

  return (
    <header className="app-header">
      <div className="app-header__titles">
        <h1>{title}</h1>
        {subtitle ? <p className="muted">{subtitle}</p> : null}
      </div>
      <div className="app-header__user">
        {actions}
        {user ? (
          <>
            <span className="app-header__identity">
              <span className="avatar" aria-hidden="true">
                {initials(user.full_name || user.email)}
              </span>
              {user.full_name || user.email}
              {user.role ? <span className="pill">{user.role}</span> : null}
            </span>
            <button type="button" className="btn btn-ghost btn-small" onClick={logout}>
              <Icon name="logout" size={15} />
              Log out
            </button>
          </>
        ) : (
          <span className="app-header__identity">
            <span className="avatar" aria-hidden="true">
              LP
            </span>
            Workspace
            <span className="pill">Live</span>
          </span>
        )}
      </div>
    </header>
  );
}
