import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import LevelSelector from "./LevelSelector";

vi.mock("../hooks/useLevels", () => ({
  useLevels: vi.fn(),
}));

vi.mock("../hooks/useStudySession", () => ({
  useStudySession: vi.fn(),
}));

vi.mock("./WordPartsList", () => ({
  default: ({ levelId, sessionId }: any) => (
    <div data-testid="word-parts-list">
      WordPartsList rendered — levelId: {levelId}, sessionId: {sessionId}
    </div>
  ),
}));

import { useLevels } from "../hooks/useLevels";
import { useStudySession } from "../hooks/useStudySession";

describe("LevelSelector", () => {
  const mockUseLevels = useLevels as unknown as ReturnType<typeof vi.fn>;
  const mockUseStudySession = useStudySession as unknown as ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows loading state initially", () => {
    mockUseLevels.mockReturnValue({ levels: [], loading: true });
    mockUseStudySession.mockReturnValue({
      sessionId: null,
      startSession: vi.fn(),
      endSession: vi.fn(),
    });

    render(<LevelSelector />);
    expect(screen.getByText("Loading levels...")).toBeInTheDocument();
  });

  it("renders level options after loading", () => {
    mockUseLevels.mockReturnValue({
      loading: false,
      levels: [
        { id: 1, level_number: 1 },
        { id: 2, level_number: 2 },
      ],
    });

    mockUseStudySession.mockReturnValue({
      sessionId: null,
      startSession: vi.fn(),
      endSession: vi.fn(),
    });

    render(<LevelSelector />);
    expect(screen.getByRole("option", { name: "Select a level" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Level 1" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Level 2" })).toBeInTheDocument();
  });

  it("starts a new study session when a level is selected", async () => {
    const startSession = vi.fn();
    const endSession = vi.fn();

    mockUseLevels.mockReturnValue({
      loading: false,
      levels: [{ id: 1, level_number: 1 }],
    });

    mockUseStudySession.mockReturnValue({
      sessionId: 99,
      startSession,
      endSession,
    });

    render(<LevelSelector />);

    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "1" } });

    await waitFor(() => expect(endSession).toHaveBeenCalled());
    await waitFor(() => expect(startSession).toHaveBeenCalledWith(1));
  });

  it("renders WordPartsList when both selectedLevel and sessionId exist", async () => {
  mockUseLevels.mockReturnValue({
    loading: false,
    levels: [{ id: 1, level_number: 1 }],
  });

  mockUseStudySession.mockReturnValue({
    sessionId: 42,
    startSession: vi.fn(),
    endSession: vi.fn(),
  });

  render(<LevelSelector />);

  const select = screen.getByRole("combobox");
  fireEvent.change(select, { target: { value: "1" } });

  const wordPartsList = await screen.findByTestId("word-parts-list");
  expect(wordPartsList).toBeInTheDocument();
});

});
