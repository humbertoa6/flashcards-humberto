import { renderHook, waitFor, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useLevels } from "./useLevels";
import { API_BASE_URL } from "../constants";

describe("useLevels", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it("starts with loading true and empty levels", () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      json: async () => [],
    } as Response);

    const { result } = renderHook(() => useLevels());

    expect(result.current.loading).toBe(true);
    expect(result.current.levels).toEqual([]);
  });

  it("fetches levels and updates state", async () => {
    const mockLevels = [
      { id: 1, level_number: 1 },
      { id: 2, level_number: 2 },
    ];

    vi.spyOn(global, "fetch").mockResolvedValue({
      json: async () => mockLevels,
    } as Response);

    const { result } = renderHook(() => useLevels());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.levels).toEqual(mockLevels);
    });

    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/phonics_levels`,
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
  });

  it("handles fetch error gracefully", async () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(global, "fetch").mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useLevels());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Error fetching levels:",
      expect.any(Error)
    );
  });

  it("aborts fetch on unmount", async () => {
    const abortSpy = vi.fn();
    const mockAbortController = vi.fn(() => ({
      signal: {},
      abort: abortSpy,
    }));

    vi.stubGlobal("AbortController", mockAbortController as any);

    vi.spyOn(global, "fetch").mockResolvedValue({
      json: async () => [],
    } as Response);

    const { unmount } = renderHook(() => useLevels());

    act(() => {
      unmount();
    });

    expect(abortSpy).toHaveBeenCalled();
  });
});
