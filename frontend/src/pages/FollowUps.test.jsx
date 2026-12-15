import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import FollowUps from "./FollowUps";
import {
  cancelFollowUp,
  completeFollowUp,
  createFollowUp,
  fetchFollowUps,
  retryFollowUp,
} from "../services/followUps";
import { fetchLeads } from "../services/leads";

vi.mock("../context/AuthContext", () => ({
  useAuth: () => ({ token: "test-token", user: null, logout: vi.fn() }),
}));

vi.mock("../services/followUps", () => ({
  cancelFollowUp: vi.fn(),
  completeFollowUp: vi.fn(),
  createFollowUp: vi.fn(),
  fetchFollowUps: vi.fn(),
  retryFollowUp: vi.fn(),
}));

vi.mock("../services/leads", () => ({
  fetchLeads: vi.fn(),
}));

const leads = [
  { id: 1, name: "Jordan Lee", email: "jordan@example.com", company: "Acme Studio" },
  { id: 2, name: "Morgan Chen", email: "morgan@example.com", company: null },
];

function followUp(overrides = {}) {
  return {
    id: 10,
    lead_id: 1,
    due_at: "2026-01-02T10:00:00Z",
    status: "Pending",
    attempt_count: 0,
    max_attempts: 3,
    notes: "Send pricing",
    ...overrides,
  };
}

function renderPage(path = "/follow-ups") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <FollowUps />
    </MemoryRouter>,
  );
}

describe("FollowUps", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    fetchLeads.mockResolvedValue({ items: leads });
    fetchFollowUps.mockResolvedValue({ items: [] });
  });

  it("offers only the actions each status allows", async () => {
    fetchFollowUps.mockResolvedValue({
      items: [
        followUp(),
        followUp({ id: 11, lead_id: 2, status: "Failed", attempt_count: 3, notes: "Call back" }),
        followUp({ id: 12, lead_id: 99, status: "Completed", notes: null }),
        followUp({ id: 13, status: "Processing", notes: "In progress" }),
      ],
    });
    renderPage();

    const pending = (await screen.findByText("Send pricing")).closest("tr");
    expect(within(pending).getByRole("link", { name: "Jordan Lee" })).toHaveAttribute(
      "href",
      "/leads/1",
    );
    expect(within(pending).getByRole("button", { name: "Complete" })).toBeInTheDocument();
    expect(within(pending).queryByRole("button", { name: "Retry" })).not.toBeInTheDocument();

    const failed = screen.getByText("Call back").closest("tr");
    expect(within(failed).getByText("3/3")).toBeInTheDocument();
    expect(within(failed).getByRole("button", { name: "Retry" })).toBeInTheDocument();

    const completed = screen.getByText("Lead #99").closest("tr");
    expect(within(completed).queryByRole("button")).not.toBeInTheDocument();
  });

  it("shows the empty states when there are no leads or follow-ups", async () => {
    fetchLeads.mockResolvedValue({ items: [] });
    renderPage();

    expect(await screen.findByText("No follow-ups scheduled yet.")).toBeInTheDocument();
    expect(screen.getByText(/Add a lead first/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Schedule Follow-Up" })).not.toBeInTheDocument();
  });

  it("shows a loading error", async () => {
    fetchFollowUps.mockRejectedValue(new Error("Queue unavailable"));
    renderPage();
    expect(await screen.findByText("Queue unavailable")).toBeInTheDocument();
  });

  it("schedules a follow-up for the lead in the URL", async () => {
    createFollowUp.mockResolvedValue({});
    renderPage("/follow-ups?leadId=2");

    fireEvent.change(await screen.findByLabelText("Reminder Note"), {
      target: { value: "  Send audit  " },
    });
    fireEvent.change(screen.getByLabelText(/Due Date/), {
      target: { value: "2026-02-03T09:30" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Schedule Follow-Up" }));

    await waitFor(() =>
      expect(createFollowUp).toHaveBeenCalledWith("test-token", 2, {
        due_at: new Date("2026-02-03T09:30").toISOString(),
        notes: "Send audit",
      }),
    );
    expect(
      await screen.findByText("Follow-up scheduled into automation queue."),
    ).toBeInTheDocument();
    expect(fetchFollowUps).toHaveBeenCalledTimes(2);
  });

  it("shows an error when scheduling fails", async () => {
    createFollowUp.mockRejectedValue(new Error("Due date is in the past"));
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name: "Schedule Follow-Up" }));

    expect(await screen.findByText("Due date is in the past")).toBeInTheDocument();
  });

  it.each([
    ["Complete", completeFollowUp],
    ["Retry", retryFollowUp],
    ["Cancel", cancelFollowUp],
  ])("runs the %s action and reloads the queue", async (name, action) => {
    action.mockResolvedValue({});
    fetchFollowUps.mockResolvedValue({ items: [followUp({ status: "Failed" })] });
    renderPage();

    fireEvent.click(await screen.findByRole("button", { name }));

    await waitFor(() => expect(action).toHaveBeenCalledWith("test-token", 10));
    await waitFor(() => expect(fetchFollowUps).toHaveBeenCalledTimes(2));
  });

  it("filters the queue by status", async () => {
    renderPage();
    await screen.findByText("No follow-ups scheduled yet.");

    fireEvent.change(screen.getByLabelText("Filter follow-ups by status"), {
      target: { value: "Failed" },
    });

    await waitFor(() =>
      expect(fetchFollowUps).toHaveBeenLastCalledWith("test-token", {
        page: 1,
        page_size: 50,
        status: "Failed",
      }),
    );
  });
});
