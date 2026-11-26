// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "@/testing/render";
import { TicketStub } from "./TicketStub";

describe("TicketStub", () => {
  it("shows a lock and no member price to guests", () => {
    renderWithProviders(<TicketStub publicTotal={88_600} />);
    expect(screen.getByText("Reveal price")).toBeInTheDocument();
    expect(screen.getByText("$886")).toBeInTheDocument();
    expect(screen.queryByText("$725")).not.toBeInTheDocument();
  });
  it("shows members the plain price when the hotel gives no saving", () => {
    renderWithProviders(<TicketStub publicTotal={88_600} member />);
    expect(screen.getByText("$886").closest("s")).toBeNull();
    expect(screen.queryByText("Reveal price")).not.toBeInTheDocument();
  });
  it("shows the struck public price and the member price to members", () => {
    renderWithProviders(<TicketStub publicTotal={88_600} memberTotal={72_500} />);
    expect(screen.getByText("$725")).toBeInTheDocument();
    expect(screen.getByText("$886").closest("s")).not.toBeNull();
    expect(screen.getByText("18% off")).toBeInTheDocument();
  });
});
