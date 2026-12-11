import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import App from "./App";

vi.mock("./pages/Dashboard", () => ({
  default: () => <div>Dashboard page</div>,
}));

vi.mock("./pages/Leads", () => ({
  default: () => <div>Leads page</div>,
}));

vi.mock("./pages/LeadDetails", () => ({
  default: () => <div>Lead details page</div>,
}));

vi.mock("./pages/FollowUps", () => ({
  default: () => <div>Follow-ups page</div>,
}));

vi.mock("./pages/PublicIntake", () => ({
  default: () => <div>Public intake page</div>,
}));

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App routes", () => {
  it.each([
    ["/", "Dashboard page"],
    ["/leads", "Leads page"],
    ["/leads/7", "Lead details page"],
    ["/follow-ups", "Follow-ups page"],
    ["/capture", "Public intake page"],
    ["/login", "Dashboard page"],
  ])("renders %s", (path, text) => {
    renderAt(path);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it("redirects unknown routes to the dashboard", () => {
    renderAt("/unknown");
    expect(screen.getByText("Dashboard page")).toBeInTheDocument();
  });
});
