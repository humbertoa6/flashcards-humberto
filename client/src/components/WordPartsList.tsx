import { FC, useEffect, useState } from "react";
import { WordPart } from "../types/WordPart.ts";
import WordPartDetail from "./WordPartDetail.tsx";

interface WordPartsViewProps {
  levelId: string;
}

const WordPartsList: FC<WordPartsViewProps> = ({ levelId }) => {
  const [wordParts, setWordParts] = useState<WordPart[]>([]);
  const [selectedWordPart, setSelectedWordPart] = useState<WordPart | null>(null);

  useEffect(() => {
    // load word parts from http://localhost:3000/phonics_levels/:id/word_parts
    fetch(`http://localhost:3000/phonics_levels/${levelId}/word_parts`)
      .then((response) => response.json())
      .then((data) => setWordParts(data as WordPart[]))
      .catch((error) => console.error("Error fetching word parts", error));
  }, [levelId]);

  const updateWordPartStatus = (wordPartId: number, status: "mastered" | "needs_work") => {
    setWordParts((prev) =>
      prev.map((wp) => (wp.id === wordPartId ? { ...wp, status } : wp))
    );
    setSelectedWordPart((prev) =>
      prev && prev.id === wordPartId ? { ...prev, status } : prev
    );
  };

  const updateStatusOnServer = async (wordPartId: number, status: "mastered" | "needs_work") => {
    try {
      await fetch(`http://localhost:3000/word_parts/${wordPartId}/update_status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      updateWordPartStatus(wordPartId, status);
    } catch (error) {
      console.error("Error updating word part status:", error);
    }
  };

  const handleWordPartClick = (wordPartId: number) => {
    setSelectedWordPart(wordParts.find((wp) => wp.id === wordPartId) || null);
  };

  const handleNeedsWork = () => {
    if (selectedWordPart) updateStatusOnServer(selectedWordPart.id, "needs_work");
  };

  const handleMastered = () => {
    if (selectedWordPart) updateStatusOnServer(selectedWordPart.id, "mastered");
  };

  return (
    <div className="my-4">
      <h2 className="text-xl mb-4">Word Parts</h2>
      {wordParts.map((wordPart) => (
        <button
          key={wordPart.id}
          type="button"
          className={`mr-2 mb-2 px-2 py-1 border rounded hover:bg-gray-200 cursor-pointer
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
