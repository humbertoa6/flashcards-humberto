import { FC, useEffect, useState } from "react";
import { WordPart } from "../types/WordPart.ts";
import WordPartDetail from "./WordPartDetail.tsx";

interface WordPartsViewProps {
  levelId: string;
  sessionId: number;
}

const WordPartsList: FC<WordPartsViewProps> = ({ levelId, sessionId }) => {
  const [wordParts, setWordParts] = useState<WordPart[]>([]);
  const [selectedWordPart, setSelectedWordPart] = useState<WordPart | null>(null);

  useEffect(() => {
    // load word parts from http://localhost:3000/phonics_levels/:id/word_parts

    fetch(`/phonics_levels/${levelId}/word_parts`)
      .then((response) => response.json())
      .then((data) => setWordParts(data as WordPart[]))
      .catch((error) => console.error("Error fetching word parts", error));
  }, [levelId]);

  const handleWordPartClick = (id: number) => {
    setSelectedWordPart(wordParts.find((wp) => wp.id === id) || null);
  };

  const updateWordPartStatus = (wordPartId: number, status: "mastered" | "needs_work") => {
    setWordParts((prev) =>
      prev.map((wp) => (wp.id === wordPartId ? { ...wp, status } : wp))
    );
    setSelectedWordPart((prev) =>
      prev && prev.id === wordPartId ? { ...prev, status } : prev
    );
  };

  const recordReview = async (wordPartId: number, status: "mastered" | "needs_work") => {
    try {
      await fetch(`http://localhost:3000/study_sessions/${sessionId}/flashcard_reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word_part_id: wordPartId, status }),
      });
      updateWordPartStatus(wordPartId, status);
    } catch (error) {
      console.error("Error recording review:", error);
    }
  };

  const handleNeedsWork = () => {
    if (selectedWordPart) recordReview(selectedWordPart.id, "needs_work");
  };

  const handleMastered = () => {
    if (selectedWordPart) recordReview(selectedWordPart.id, "mastered");
  };

  return (
    <div className="my-4">
      <h2 className="text-xl mb-4">Word Parts</h2>
      {wordParts.map((wordPart) => (
        <button
          key={wordPart.id}
          type="button"
          className={`mr-2 mb-2 px-2 py-1 border rounded cursor-pointer
            ${wordPart.status === "mastered" ? "bg-green-300" : ""}
            ${wordPart.status === "needs_work" ? "bg-red-300" : ""}
          `}
          onClick={() => handleWordPartClick(wordPart.id)}
        >
          {wordPart.label}
        </button>
      ))}
      <hr />
      {selectedWordPart && (
        <WordPartDetail
          wordPart={selectedWordPart}
          onNeedsWork={handleNeedsWork}
          onMastered={handleMastered}
        />
      )}
    </div>
  );
};

export default WordPartsList;
