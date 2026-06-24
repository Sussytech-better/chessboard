import React from "react";

interface Piece {
  type: string;
  color: "white" | "black";
}

interface GameInfoProps {
  playerColor: "white" | "black";
  currentPlayer: "white" | "black";
  status: string;
  captured: Piece[];
  difficulty: number;
  moveCount: number;
  onResign: () => void;
  onNewGame: () => void;
}

const PIECE_NAMES: { [key: string]: string } = {
  pawn: "Pawn",
  rook: "Rook",
  knight: "Knight",
  bishop: "Bishop",
  queen: "Queen",
  king: "King",
  archbishop: "Archbishop",
  chancellor: "Chancellor",
  amazon: "Amazon",
  camel: "Camel",
  zebra: "Zebra",
  nightrider: "Nightrider",
  princess: "Princess",
  empress: "Empress",
};

export const GameInfo: React.FC<GameInfoProps> = ({
  playerColor,
  currentPlayer,
  status,
  captured,
  difficulty,
  moveCount,
  onResign,
  onNewGame,
}) => {
  const capturedByPlayer = captured.filter((p) => p.color !== playerColor);
  const capturedByAI = captured.filter((p) => p.color === playerColor);

  const getDifficultyLabel = (level: number): string => {
    const labels = ["Beginner", "Intermediate", "Challenging", "Expert", "Master"];
    return labels[level - 1] || "Unknown";
  };

  const getStatusMessage = (): string => {
    if (status === "active") {
      if (currentPlayer === playerColor) {
        return "Your turn!";
      } else {
        return "AI is thinking...";
      }
    } else if (status === "checkmate") {
      return currentPlayer === playerColor ? "Checkmate! You lost." : "Checkmate! You won!";
    } else if (status === "stalemate") {
      return "Stalemate - Draw!";
    }
    return status;
  };

  return (
    <div className="game-info">
      <div className="info-card">
        <h3>Game Status</h3>
        <p className={`status ${status}`}>{getStatusMessage()}</p>
        <p>Difficulty: <strong>{getDifficultyLabel(difficulty)}</strong></p>
        <p>Moves: <strong>{moveCount}</strong></p>
        <p>You are playing: <strong>{playerColor.toUpperCase()}</strong></p>
      </div>

      <div className="captured-pieces">
        <div className="captured-section">
          <h4>You Captured</h4>
          <div className="pieces-list">
            {capturedByPlayer.length === 0 ? (
              <p className="empty">-</p>
            ) : (
              capturedByPlayer.map((piece, idx) => (
                <span key={idx} className="captured-piece" title={PIECE_NAMES[piece.type]}>
                  {piece.type.substring(0, 1).toUpperCase()}
                </span>
              ))
            )}
          </div>
        </div>

        <div className="captured-section">
          <h4>AI Captured</h4>
          <div className="pieces-list">
            {capturedByAI.length === 0 ? (
              <p className="empty">-</p>
            ) : (
              capturedByAI.map((piece, idx) => (
                <span key={idx} className="captured-piece" title={PIECE_NAMES[piece.type]}>
                  {piece.type.substring(0, 1).toUpperCase()}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="actions">
        <button className="btn btn-danger" onClick={onResign} disabled={status !== "active"}>
          Resign
        </button>
        <button className="btn btn-secondary" onClick={onNewGame}>
          New Game
        </button>
      </div>
    </div>
  );
};
