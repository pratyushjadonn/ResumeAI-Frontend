import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TemplateSelector from "../components/TemplateSelector";
import { getTemplates } from "../api/client";

jest.mock("../api/client", () => ({
  getTemplates: jest.fn(),
}));

describe("TemplateSelector component", () => {
  const templates = [
    {
      id: "modern-professional",
      templateKey: "modern-professional",
      name: "Modern Professional",
      category: "Professional",
      accentColor: "#4f46e5",
      layoutStyle: "Modern",
      premium: false,
    },
    {
      id: "clean-minimal",
      templateKey: "clean-minimal",
      name: "Clean Minimal",
      category: "Minimal",
      accentColor: "#0f766e",
      layoutStyle: "Minimal",
      premium: false,
    },
  ];

  beforeEach(() => {
    localStorage.clear();
    getTemplates.mockResolvedValue(templates);
  });

  test("renders templates", async () => {
    render(<TemplateSelector />);

    expect(await screen.findByText("Modern Professional")).toBeInTheDocument();
    expect(screen.getByText("Clean Minimal")).toBeInTheDocument();
  });

  test("selects template", async () => {
    const user = userEvent.setup();
    const onNavigate = jest.fn();

    render(<TemplateSelector onNavigate={onNavigate} />);

    await user.click(await screen.findByText("Modern Professional"));
    await user.click(screen.getByRole("button", { name: /Use Template/i }));

    expect(localStorage.getItem("resumeai_selected_template_key")).toBe("modern-professional");
    expect(onNavigate).toHaveBeenCalledWith("resumes");
  });

  test("highlights selected template", async () => {
    const user = userEvent.setup();

    render(<TemplateSelector />);

    const templateTitle = await screen.findByText("Clean Minimal");
    await user.click(templateTitle);

    expect(templateTitle.closest(".template-card")).toHaveClass("selected");
    expect(screen.getByRole("button", { name: /Use Template/i })).toBeInTheDocument();
  });
});
