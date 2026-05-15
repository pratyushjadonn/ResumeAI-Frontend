import React from "react";
import { render, screen } from "@testing-library/react";
import AtsScore from "../components/AtsScore";

describe("AtsScore component", () => {
  test("displays ATS score", () => {
    render(<AtsScore score={84} />);

    expect(screen.getByText("Current ATS score: 84")).toBeInTheDocument();
  });

  test("renders loading state", () => {
    render(<AtsScore loading />);

    expect(screen.getByText("Loading ATS score...")).toBeInTheDocument();
  });

  test("renders error state", () => {
    render(<AtsScore error="Unable to load ATS score" />);

    expect(screen.getByRole("alert")).toHaveTextContent("Unable to load ATS score");
  });
});
