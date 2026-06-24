import React, { useState, useEffect } from "react";
import axios from "axios";

interface Board {
  name: string;
  description: string;
  variant: string;
}

interface BoardSelectionProps {
  onGameStart: (boardName: string, difficulty: number) => void;
}

export const BoardSelection: React.FC<BoardSelectionProps> = ({ onGameStart }) => {
  const [boards, setBoards] = useState<Board[]>([]);
  const [selectedBoard, setSelectedBoard] = useState<string>("");
  const [difficulty, setDifficulty] = useState<number>(3);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBoards = async () => {
      try {
        const response = await axios.get("/api/boards");
        setBoards(response.data.boards);
        if (response.data.boards.length > 0) {
          setSelectedBoard(response.data.boards[0].name);
        }
      } catch (err) {
        setError("Failed to load board templates");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBoards();
  }, []);

  const handleStart = () => {
    if (selectedBoard) {
      onGameStart(selectedBoard, difficulty);
    }
  };

  if (loading) {
    return <div className="container"><p>Loading board templates...</p></div>;
  }

  return (
    <div className="container board-selection">
      <h1>🎯 Fairy Chess Board</h1>

      <div className="card">
        <h2>Start New Game</h2>

        {error && <p className="error">{error}</p>}

        <div className="form-group">
          <label htmlFor="board-select">Choose Board Type:</label>
          <select
            id="board-select"
            value={selectedBoard}
            onChange={(e) => setSelectedBoard(e.target.value)}
          >
            {boards.map((board) => (
              <option key={board.name} value={board.name}>
                {board.name} - {board.description}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="difficulty">AI Difficulty:</label>
          <div className="difficulty-selector">
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                className={`difficulty-btn ${difficulty === level ? "active" : ""}`}
                onClick={() => setDifficulty(level)}
              >
                {level}
              </button>
            ))}
          </div>
          <p className="difficulty-text">
            {difficulty === 1 && "Beginner - Easy"}
            {difficulty === 2 && "Intermediate - Moderate"}
            {difficulty === 3 && "Intermediate - Challenging"}
            {difficulty === 4 && "Expert - Very Hard"}
            {difficulty === 5 && "Master - Extremely Hard"}
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleStart}>
          Start Game
        </button>
      </div>
    </div>
  );
};
