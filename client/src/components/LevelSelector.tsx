import { useState } from "react";
import { useLevels } from "../hooks/useLevels";
import { useStudySession } from "../hooks/useStudySession";
import WordPartsList from "./WordPartsList";

/** A component that displays a level selector, whose values are loaded from the /phonics_levels endpoint.
 * The current level default to null, and is updated when the user selects a new level.
 * That new level then triggers a fetch to the /phonics_levels/:id/word_parts endpoint, which is used to update the content of the page.
 */

const LevelSelector = () => {
  const { levels, loading } = useLevels();
  const { sessionId, startSession, endSession } = useStudySession();
  const [selectedLevel, setSelectedLevel] = useState<string>("");

  const handleLevelChange = async (newLevelId: string) => {
    if (sessionId) await endSession();

    setSelectedLevel(newLevelId);
    if (newLevelId) await startSession(Number(newLevelId));
  };

  return (
    <div>
      <h1 className="text-2xl my-4">Phonics Level</h1>

      {loading ? (
        <p>Loading levels...</p>
      ) : (
        <select
          value={selectedLevel}
          onChange={(e) => handleLevelChange(e.target.value)}
          className="w-full mb-4 border rounded p-2"
        >
          <option value="">Select a level</option>
          {levels.map((lvl) => (
            <option key={lvl.id} value={lvl.id}>
              Level {lvl.level_number}
            </option>
          ))}
        </select>
      )}

      <hr />

      {selectedLevel && sessionId && (
        <WordPartsList levelId={selectedLevel} sessionId={sessionId} />
      )}
    </div>
  );
};

export default LevelSelector;
