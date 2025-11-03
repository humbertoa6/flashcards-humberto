import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import WordPartsList from "./WordPartsList";
import { useWordParts } from "../hooks/useWordParts";
import { WordPart } from "../types/WordPart";

vi.mock("../hooks/useWordParts");
vi.stubGlobal("fetch", vi.fn());

const mockUseWordParts = useWordParts as unknown as vi.Mock;

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("WordPartsList", () => {
  const mockWordParts: WordPart[] = [
    { id: 1, label: "cat", status: undefined },
    { id: 2, label: "dog", status: "needs_work" },
  ];

  it("shows loading state initially", () => {
    mockUseWordParts.mockReturnValue({
      wordParts: [],
      setWordParts: vi.fn(),
      loading: true,
    });

    render(<WordPartsList levelId="1" sessionId={123} />);
    expect(screen.getByText(/Loading word parts.../i)).toBeInTheDocument();
  });

  it("renders list of word parts", () => {
    mockUseWordParts.mockReturnValue({
      wordParts: mockWordParts,
      setWordParts: vi.fn(),
      loading: false,
    });

    render(<WordPartsList levelId="1" sessionId={123} />);
    expect(screen.getByText("cat")).toBeInTheDocument();
    expect(screen.getByText("dog")).toBeInTheDocument();
  });

  it("selects a word part when clicked", () => {
    mockUseWordParts.mockReturnValue({
      wordParts: mockWordParts,
      setWordParts: vi.fn(),
      loading: false,
    });

    render(<WordPartsList levelId="1" sessionId={123} />);
    const button = screen.getByText("cat");
    fireEvent.click(button);

    expect(screen.getByTestId("largeWordPart")).toHaveTextContent("cat");
  });

  it("records a 'Got it!' review and updates local state", async () => {
    const setWordParts = vi.fn();
    (fetch as vi.Mock).mockResolvedValueOnce({ ok: true });

    mockUseWordParts.mockReturnValue({
      wordParts: mockWordParts,
      setWordParts,
      loading: false,
    });

    render(<WordPartsList levelId="1" sessionId={123} />);

    const button = screen.getByText("cat");
    fireEvent.click(button);

    const gotItButton = screen.getByRole("button", { name: "Got it!" });
    fireEvent.click(gotItButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining("/study_sessions/123/flashcard_reviews"),
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ word_part_id: 1, status: "mastered" }),
        })
      );
    });

    expect(setWordParts).toHaveBeenCalled();
  });
});
