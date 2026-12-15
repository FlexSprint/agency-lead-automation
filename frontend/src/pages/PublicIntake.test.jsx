import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PublicIntake from "./PublicIntake";
import { createPublicLead } from "../services/leads";

vi.mock("../services/leads", () => ({
  createPublicLead: vi.fn(),
}));

function fillAndSubmit() {
  const fill = (label, value) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fill(/Full Name/, " Jordan Lee ");
  fill(/Work Email/, "jordan@example.com");
  fill(/Phone/, "+1 202 555 0148");
  fill(/How can we help/, "Need a dashboard");
  fireEvent.click(screen.getByRole("button", { name: "Submit Project Inquiry" }));
}

describe("PublicIntake", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    render(
      <MemoryRouter>
        <PublicIntake />
      </MemoryRouter>,
    );
  });

  it("submits a trimmed inquiry, confirms it and clears the form", async () => {
    createPublicLead.mockResolvedValue({ id: 42, name: "Jordan Lee" });
    fillAndSubmit();

    expect(await screen.findByText(/Lead #42/)).toBeInTheDocument();
    expect(createPublicLead).toHaveBeenCalledWith({
      name: "Jordan Lee",
      email: "jordan@example.com",
      phone: "+1 202 555 0148",
      company: null,
      source: "website",
      message: "Need a dashboard",
    });
    expect(screen.getByLabelText(/Full Name/)).toHaveValue("");
  });

  it("shows the server error and keeps what was typed", async () => {
    createPublicLead.mockRejectedValue(new Error("Phone number is invalid"));
    fillAndSubmit();

    expect(await screen.findByText("Phone number is invalid")).toBeInTheDocument();
    expect(screen.getByLabelText(/Work Email/)).toHaveValue("jordan@example.com");
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Submit Project Inquiry" })).toBeEnabled(),
    );
  });
});
