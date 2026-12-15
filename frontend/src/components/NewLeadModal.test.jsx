import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NewLeadModal from "./NewLeadModal";
import { createPublicLead } from "../services/leads";

vi.mock("../services/leads", () => ({
  createPublicLead: vi.fn(),
}));

describe("NewLeadModal", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("renders nothing while closed", () => {
    const { container } = render(<NewLeadModal open={false} onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("creates a lead from the sample data and closes", async () => {
    const created = { id: 5, name: "Sample" };
    createPublicLead.mockResolvedValue(created);
    const onClose = vi.fn();
    const onCreated = vi.fn();
    render(<NewLeadModal open onClose={onClose} onCreated={onCreated} />);

    fireEvent.click(screen.getByRole("button", { name: "Fill Sample Lead" }));
    expect(screen.getByLabelText(/Email/).value).toMatch(/^[^@]+\+\d{3}@.+\.example\.com$/);
    fireEvent.click(screen.getByRole("button", { name: "Create Lead" }));

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(created));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("stays open and shows the error when saving fails", async () => {
    createPublicLead.mockRejectedValue(new Error("Lead already exists"));
    const onClose = vi.fn();
    render(<NewLeadModal open onClose={onClose} />);

    fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: "Jordan Lee" } });
    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: "jordan@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Phone/), { target: { value: "+1 202 555 0148" } });
    fireEvent.click(screen.getByRole("button", { name: "Create Lead" }));

    expect(await screen.findByText("Lead already exists")).toBeInTheDocument();
    expect(createPublicLead).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Jordan Lee", company: null, message: null }),
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
