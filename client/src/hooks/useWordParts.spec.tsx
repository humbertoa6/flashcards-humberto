import { renderHook, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useWordParts } from "./useWordParts";
import { API_BASE_URL } from "../constants";

describe("useWordParts", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("starts with loading true and empty wordParts", () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      json: async () => [],
    } as Response);

    const { result } = renderHook(() => useWordParts("1"));
    expect(result.current.loading).toBe(true);
    expect(result.current.wordParts).toEqual([]);
  });

  it("fetches word parts when levelId is provided", async () => {
    const mockParts = [
      { id: 1, label: "a", status: "mastered" },
      { id: 2, label: "b", status: "needs_work" },
    ];

    vi.spyOn(global, "fetch").mockResolvedValue({
      json: async () => mockParts,
    } as Response);

    const { result } = renderHook(() => useWordParts("1"));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.wordParts).toEqual(mockParts);
    });

    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/phonics_levels/1/word_parts`,
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  it("does not fetch when levelId is empty", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    renderHook(() => useWordParts(""));

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("handles fetch error gracefully", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(global, "fetch").mockRejectedValue(new Error("Network fail"));

    const { result } = renderHook(() => useWordParts("2"));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(consoleSpy).toHaveBeenCalledWith(
      "Error fetching word parts:",
      expect.any(Error)
    );
    consoleSpy.mockRestore();
  });

  it("aborts fetch on unmount", () => {
    const abortSpy = vi.fn();
    const mockAbortController = vi.fn(() => ({
      signal: {},
      abort: abortSpy,
    }));

    vi.stubGlobal("AbortController", mockAbortController as any);

    vi.spyOn(global, "fetch").mockResolvedValue({
      json: async () => [],
    } as Response);

    const { unmount } = renderHook(() => useWordParts("1"));
    act(() => unmount());
    expect(abortSpy).toHaveBeenCalled();
  });

  it("allows updating wordParts with setWordParts", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      json: async () => [],
    } as Response);

    const { result } = renderHook(() => useWordParts("1"));

    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.setWordParts([{ id: 99, label: "x", status: "mastered" }]);
    });

    expect(result.current.wordParts).toEqual([
      { id: 99, label: "x", status: "mastered" },
    ]);
  });
});
