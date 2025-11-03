import { useEffect, useState } from "react";
import { Level } from "../types/Level";
import { API_BASE_URL } from "../constants";

export const useLevels = () => {
  const [levels, setLevels] = useState<Level[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/phonics_levels`, { signal: controller.signal })
      .then((res) => res.json())
      .then(setLevels)
      .catch((err) => {
        if (err.name !== "AbortError") console.error("Error fetching levels:", err);
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  return { levels, loading };
};
