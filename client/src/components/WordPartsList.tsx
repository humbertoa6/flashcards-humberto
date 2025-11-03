import { FC, useState } from "react";
import { useWordParts } from "../hooks/useWordParts";
import { WordPart } from "../types/WordPart";
import WordPartDetail from "./WordPartDetail";
import { API_BASE_URL } from "../constants";

interface Props {
  levelId: string;
  sessionId: number;
}

const WordPartsList: FC<Props> = ({ levelId, sessionId }) => {
  const { wordParts, setWordParts, loading } = useWordParts(levelId);
  const [selected, setSelected] = useState<WordPart | null>(null);

  const updateLocalStatus = (id: number, status: "mastered" | "needs_work") => {
    setWordParts((prev) =>
      prev.map((wp) => (wp.id === id ? { ...wp, status } : wp))
    );
    setSelected((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
  };

  const recordReview = async (id: number, status: "mastered" | "needs_work") => {
    try {
      await fetch(`${API_BASE_URL}/study_sessions/${sessionId}/flashcard_reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word_part_id: id, status }),
      });
      updateLocalStatus(id, status);
    } catch (error) {
      console.error("Error recording review:", error);
    }
  };

  if (loading) return <p>Loading word parts...</p>;

  return (
    <div className="my-4">
      <h2 className="text-xl mb-4">Word Parts</h2>

      {wordParts.map((wp) => (
        <button
          key={wp.id}
          type="button"
          className={`mr-2 mb-2 px-2 py-1 border rounded cursor-pointer
            ${wp.status === "mastered" ? "bg-green-300" : ""}
            ${wp.status === "needs_work" ? "bg-red-300" : ""}
          `}
          onClick={() => setSelected(wp)}
        >
          {wp.label}
        </button>
      ))}

      <hr />

      {selected && (
        <WordPartDetail
          wordPart={selected}
          onNeedsWork={() => recordReview(selected.id, "needs_work")}
          onMastered={() => recordReview(selected.id, "mastered")}
        />
      )}
    </div>
  );
};

export default WordPartsList;
