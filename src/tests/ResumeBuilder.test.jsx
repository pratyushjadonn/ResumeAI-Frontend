import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ResumeBuilder from "../components/ResumeBuilder";
import {
  createSection,
  deleteSection,
  generateSectionSummary,
  generateSummary,
  getAiHistory,
  getResumes,
  getSections,
  improveSectionWithAi,
  runAtsCheck,
  toggleSectionVisibility,
  updateResume,
  updateResumeAtsScore,
  updateSection,
} from "../api/client";

jest.mock("../api/client", () => ({
  createSection: jest.fn(),
  deleteSection: jest.fn(),
  generateSectionSummary: jest.fn(),
  generateSummary: jest.fn(),
  getAiHistory: jest.fn(),
  getResumes: jest.fn(),
  getSections: jest.fn(),
  improveSectionWithAi: jest.fn(),
  runAtsCheck: jest.fn(),
  toggleSectionVisibility: jest.fn(),
  updateResume: jest.fn(),
  updateResumeAtsScore: jest.fn(),
  updateSection: jest.fn(),
}));

describe("ResumeBuilder component", () => {
  const user = { id: 1, name: "Test User", email: "test@example.com" };
  let resumes;
  let sections;
  const waitForBuilderToLoad = async () => {
    await waitFor(() => {
      expect(screen.getByLabelText("Section Content")).toHaveValue("Initial summary");
    });
  };

  beforeEach(() => {
    resumes = [
      {
        id: 1,
        title: "Frontend Resume",
        targetRole: "React Developer",
        status: "DRAFT",
        templateKey: "clean-minimal",
        atsScore: 72,
        language: "en",
      },
    ];

    sections = [
      {
        id: 101,
        title: "Professional Summary",
        type: "SUMMARY",
        content: "Initial summary",
        visible: true,
        displayOrder: 1,
        aiGenerated: false,
      },
      {
        id: 102,
        title: "Work Experience",
        type: "EXPERIENCE",
        content: "Initial experience",
        visible: true,
        displayOrder: 2,
        aiGenerated: false,
      },
    ];

    getResumes.mockResolvedValue({ content: resumes });
    getAiHistory.mockResolvedValue([]);
    getSections.mockImplementation(() => Promise.resolve([...sections]));
    createSection.mockImplementation(async (_userId, _resumeId, payload) => {
      const newSection = {
        id: 200 + sections.length,
        displayOrder: sections.length + 1,
        ...payload,
      };
      sections = [...sections, newSection];
      return newSection;
    });
    updateSection.mockImplementation(async (_userId, _resumeId, sectionId, payload) => {
      sections = sections.map((section) => (
        section.id === sectionId ? { ...section, ...payload } : section
      ));
      return sections.find((section) => section.id === sectionId);
    });
    deleteSection.mockImplementation(async (_userId, _resumeId, sectionId) => {
      sections = sections.filter((section) => section.id !== sectionId);
    });
    generateSectionSummary.mockResolvedValue({ summary: "AI written summary" });
    generateSummary.mockResolvedValue({ summary: "Generated summary" });
    improveSectionWithAi.mockResolvedValue({ improvedContent: "Improved content" });
    runAtsCheck.mockResolvedValue({ score: 80, missingKeywords: ["React"] });
    updateResume.mockResolvedValue(resumes[0]);
    updateResumeAtsScore.mockResolvedValue({});
    toggleSectionVisibility.mockResolvedValue({});
    window.confirm = jest.fn(() => true);
  });

  test("renders resume sections", async () => {
    render(<ResumeBuilder user={user} initialResumeId="1" />);

    await waitForBuilderToLoad();

    expect(screen.getAllByText("Professional Summary").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Work Experience").length).toBeGreaterThan(0);
  });

  test("adds new section", async () => {
    const userEventInstance = userEvent.setup();

    render(<ResumeBuilder user={user} initialResumeId="1" />);

    await waitForBuilderToLoad();
    await userEventInstance.click(screen.getByRole("button", { name: /Add Section/i }));
    await userEventInstance.type(screen.getByPlaceholderText("e.g. Achievements"), "Achievements");
    await userEventInstance.type(
      screen.getByPlaceholderText("Write content. Use '-' in new lines if you want bullet points."),
      "Won hackathon"
    );
    await userEventInstance.click(screen.getAllByRole("button", { name: /^Add Section$/i })[1]);

    await waitFor(() => expect(createSection).toHaveBeenCalled());
    expect(screen.getAllByText("Achievements").length).toBeGreaterThan(0);
  });

  test("updates section content", async () => {
    const userEventInstance = userEvent.setup();

    render(<ResumeBuilder user={user} initialResumeId="1" />);

    await waitForBuilderToLoad();
    const sectionContent = screen.getByLabelText("Section Content");

    await userEventInstance.clear(sectionContent);
    await userEventInstance.type(sectionContent, "Updated summary content");
    await userEventInstance.click(screen.getByRole("button", { name: "Save Section" }));

    await waitFor(() => {
      expect(updateSection).toHaveBeenCalledWith(
        1,
        1,
        101,
        expect.objectContaining({ content: "Updated summary content" })
      );
    });
  });

  test("deletes section", async () => {
    const userEventInstance = userEvent.setup();

    render(<ResumeBuilder user={user} initialResumeId="1" />);

    await waitForBuilderToLoad();
    const deleteButtons = screen.getAllByTitle("Delete section");
    await userEventInstance.click(deleteButtons[1]);

    await waitFor(() => expect(deleteSection).toHaveBeenCalledWith(1, 1, 102));
    await waitFor(() => expect(screen.queryByText("Work Experience")).not.toBeInTheDocument());
  });

  test("AI generate button click", async () => {
    const userEventInstance = userEvent.setup();

    render(<ResumeBuilder user={user} initialResumeId="1" />);

    await waitForBuilderToLoad();
    await userEventInstance.click(screen.getByRole("button", { name: "AI Section Summary" }));

    await waitFor(() => expect(generateSectionSummary).toHaveBeenCalled());
    expect(screen.getByLabelText("Section Content")).toHaveValue("AI written summary");
  });
});
