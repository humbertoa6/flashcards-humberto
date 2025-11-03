import { useState } from "react";
import { API_BASE_URL } from "../constants";

export const useStudySession = () => {
  const [sessionId, setSessionId] = useState<number | null>(null);

  const startSession = async (phonicsLevelId: number) => {
    const res = await fetch(`${API_BASE_URL}/study_sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phonics_level_id: phonicsLevelId }),
    });
    const data = await res.json();
    setSessionId(data.id);
  };

  const endSession = async () => {
    if (!sessionId) return;
    await fetch(`${API_BASE_URL}/study_sessions/${sessionId}/end`, {
      method: "PATCH",
    });
    setSessionId(null);
  };

  return { sessionId, startSession, endSession };
};
