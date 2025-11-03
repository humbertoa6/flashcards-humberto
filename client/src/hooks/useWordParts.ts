import { useEffect, useState } from "react";
import { WordPart } from "../types/WordPart";
import { API_BASE_URL } from "../constants";

export const useWordParts = (levelId: string) => {
  const [wordParts, setWordParts] = useState<WordPart[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!levelId) return;
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/phonics_levels/${levelId}/word_parts`, { signal: controller.signal })
      .then((res) => res.json())
      .then(setWordParts)
      .catch((err) => {
        if (err.name !== "AbortError") console.error("Error fetching word parts:", err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [levelId]);

  return { wordParts, setWordParts, loading };
};
