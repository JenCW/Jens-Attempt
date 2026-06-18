import { fireEvent, render, screen, within } from "@testing-library/react";
import MortgageTimeline from "../MortgageTimeline";

describe("MortgageTimeline", () => {
  it("renders headings and both layout variants", () => {
    render(<MortgageTimeline />);

    expect(
      screen.getByText("Every Step, No Surprises")
    ).toBeInTheDocument();
    expect(screen.getByTestId("timeline-desktop")).toBeInTheDocument();
    expect(screen.getByTestId("timeline-mobile")).toBeInTheDocument();
  });

  it("expands and collapses a step on desktop", () => {
    render(<MortgageTimeline />);

    const stepButton = screen.getByTestId("timeline-step-1-desktop");
    fireEvent.click(stepButton);

    const desktop = screen.getByTestId("timeline-desktop");
    expect(
      within(desktop).getByText(/Quick financial snapshot over the phone/i)
    ).toBeInTheDocument();

    fireEvent.click(stepButton);
    expect(
      within(desktop).queryByText(/Quick financial snapshot over the phone/i)
    ).not.toBeInTheDocument();
  });

  it("only keeps one step expanded at a time", () => {
    render(<MortgageTimeline />);

    const firstStep = screen.getByTestId("timeline-step-1-desktop");
    const secondStep = screen.getByTestId("timeline-step-2-desktop");
    const desktop = screen.getByTestId("timeline-desktop");

    fireEvent.click(firstStep);
    expect(
      within(desktop).getByText(/Quick financial snapshot over the phone/i)
    ).toBeInTheDocument();

    fireEvent.click(secondStep);
    expect(
      within(desktop).queryByText(/Quick financial snapshot over the phone/i)
    ).not.toBeInTheDocument();
    expect(
      within(desktop).getByText(/Full application submitted/i)
    ).toBeInTheDocument();
  });

  it("shows CTA text for the active step", () => {
    render(<MortgageTimeline />);

    const secondStep = screen.getByTestId("timeline-step-2-desktop");
    fireEvent.click(secondStep);

    const desktop = screen.getByTestId("timeline-desktop");
    expect(within(desktop).getByText("Get Pre-Approved")).toBeInTheDocument();
  });
});
