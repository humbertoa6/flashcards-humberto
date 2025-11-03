import { renderHook, act, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useStudySession } from "./useStudySession";
import { API_BASE_URL } from "../constants";

describe("useStudySession", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("starts with null sessionId", () => {
    const { result } = renderHook(() => useStudySession());
    expect(result.current.sessionId).toBeNull();
  });

  it("creates a new study session and sets sessionId", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      json: async () => ({ id: 123 }),
    } as Response);

    const { result } = renderHook(() => useStudySession());

    await act(async () => {
      await result.current.startSession(1);
    });

    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/study_sessions`,
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phonics_level_id: 1 }),
      })
    );

    expect(result.current.sessionId).toBe(123);
  });

  it("ends the current session and clears sessionId", async () => {
    
    vi.spyOn(global, "fetch").mockResolvedValueOnce({
      json: async () => ({ id: 123 }),
    } as Response);

    const { result } = renderHook(() => useStudySession());

    
    await act(async () => {
      await result.current.startSession(1);
    });

    
    vi.spyOn(global, "fetch").mockResolvedValueOnce({
      json: async () => ({}),
    } as Response);

    await act(async () => {
      await result.current.endSession();
    });

    expect(fetch).toHaveBeenCalledWith(
      `${API_BASE_URL}/study_sessions/123/end`,
      expect.objectContaining({ method: "PATCH" })
    );

    expect(result.current.sessionId).toBeNull();
  });

  it("does nothing if endSession is called with no active session", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    const { result } = renderHook(() => useStudySession());

    await act(async () => {
      await result.current.endSession();
    });

    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("handles network errors gracefully", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(global, "fetch").mockRejectedValueOnce(new Error("Network fail"));

    const { result } = renderHook(() => useStudySession());

    await act(async () => {
      try {
        await result.current.startSession(1);
      } catch {
        
      }
    });

    expect(result.current.sessionId).toBeNull();
    consoleSpy.mockRestore();
  });
});
