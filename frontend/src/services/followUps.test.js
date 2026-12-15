import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiRequest } from "./api";
import {
  cancelFollowUp,
  completeFollowUp,
  createFollowUp,
  fetchFollowUps,
  retryFollowUp,
} from "./followUps";

vi.mock("./api", () => ({ apiRequest: vi.fn() }));

describe("follow-up service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiRequest.mockResolvedValue({});
  });

  it("builds the list query and skips empty filters", async () => {
    await fetchFollowUps("token", { page: 1, page_size: 50, status: undefined });
    expect(apiRequest).toHaveBeenLastCalledWith("/api/follow-ups?page=1&page_size=50", {
      token: "token",
    });

    await fetchFollowUps("token");
    expect(apiRequest).toHaveBeenLastCalledWith("/api/follow-ups", { token: "token" });
  });

  it("creates a follow-up for a lead", async () => {
    const payload = { due_at: "2026-01-02T10:00:00.000Z", notes: null };
    await createFollowUp("token", 7, payload);
    expect(apiRequest).toHaveBeenCalledWith("/api/leads/7/follow-ups", {
      method: "POST",
      body: payload,
      token: "token",
    });
  });

  it.each([
    ["complete", completeFollowUp],
    ["cancel", cancelFollowUp],
    ["retry", retryFollowUp],
  ])("posts the %s action", async (action, fn) => {
    await fn("token", 3);
    expect(apiRequest).toHaveBeenCalledWith(`/api/follow-ups/3/${action}`, {
      method: "POST",
      token: "token",
    });
  });
});
