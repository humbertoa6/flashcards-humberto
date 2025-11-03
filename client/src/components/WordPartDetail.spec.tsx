import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import WordPartDetail from "./WordPartDetail";
import { WordPart } from "../types/WordPart";

beforeEach(() => cleanup());

describe("WordPartDetail", () => {
  const wordPart: WordPart = { id: 1, label: "test" };

  it("calls the onNeedsWork callback when the 'Needs work' button is clicked", () => {
    const onNeedsWork = vi.fn();
    const onMastered = vi.fn();

    render(
      <WordPartDetail
        wordPart={wordPart}
        onMastered={onMastered}
        onNeedsWork={onNeedsWork}
      />
    );

    const needsWorkButton = screen.getByRole("button", { name: "Needs work" });
    fireEvent.click(needsWorkButton);

    expect(onNeedsWork).toHaveBeenCalledTimes(1);
    expect(onMastered).not.toHaveBeenCalled();
  });

  it("calls the onMastered callback when the 'Got it!' button is clicked", () => {
    const onNeedsWork = vi.fn();
    const onMastered = vi.fn();

    render(
      <WordPartDetail
        wordPart={wordPart}
        onMastered={onMastered}
        onNeedsWork={onNeedsWork}
      />
    );

    const masteredButton = screen.getByRole("button", { name: "Got it!" });
    fireEvent.click(masteredButton);

    expect(onMastered).toHaveBeenCalledTimes(1);
    expect(onNeedsWork).not.toHaveBeenCalled();
  });
});
