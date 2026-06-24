import React, { useState, useEffect } from "react";
import { gameApi, GameState, Move } from "../api/gameApi";
import { ChessBoard } from "./ChessBoard";
import { GameInfo } from "./GameInfo";
import { BoardSelection } from "./BoardSelection";

export const GameContainer: React.FC = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedSquare, setSelectedSquare] = useState<{ row: number; col: number } | null>(null);
  const [legalMoves, setLegalMoves] = useState<Array<{ from: string; to: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [aiThinking, setAiThinking] = useState(false);

  // Handle square click
  const handleSquareClick = async (row: number, col: number) => {
    if (!gameState || loading || aiThinking || gameState.status !== "active") {
      return;
    }

    // Convert row, col to algebraic notation
    const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
    const clickedSquare = files[col] + (8 - row);

    if (selectedSquare) {
      const fromSquare =
        files[selectedSquare.col] + (8 - selectedSquare.row);

      // Check if this is a legal move
      const isLegal = legalMoves.some(
        (move) => move.from === fromSquare && move.to === clickedSquare
      );

      if (isLegal) {
        // Make the move
        await makePlayerMove({
          from: fromSquare,
          to: clickedSquare,
        });
        setSelectedSquare(null);
      } else {
        // Select new square
        setSelectedSquare({ row, col });
      }
    } else {
      setSelectedSquare({ row, col });
    }
  };

  // Make player move
  const makePlayerMove = async (move: Move) => {
    if (!gameState) return;

    setLoading(true);
    try {
      const result = await gameApi.makeMove(gameState.id, move);
      setGameState(result.gameState);
      setLegalMoves(result.legalMoves);

      // If game is still active and it's AI's turn, get AI move
      if (result.gameState.status === "active" && result.gameState.currentPlayer !== gameState.playerColor) {
        setTimeout(() => getAIMove(result.gameState.id), 500);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to make move");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Get AI move
  const getAIMove = async (gameId: string) => {
    setAiThinking(true);
    try {
      const result = await gameApi.getAIMove(gameId);
      setGameState(result.gameState);
      setLegalMoves(result.legalMoves);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to get AI move");
      console.error(err);
    } finally {
      setAiThinking(false);
    }
  };

  // Start new game
  const startNewGame = async (boardName: string, difficulty: number) => {
    setLoading(true);
    setError("");
    try {
      const result = await gameApi.createGame(boardName, "white", difficulty);
      setGameState(result.game);
      const gameData = await gameApi.getGameState(result.gameId);
      setLegalMoves(gameData.legalMoves);
      setSelectedSquare(null);
    } catch (err: any) {
      setError("Failed to start game");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Resign game
  const handleResign = async () => {
    if (!gameState) return;
    try {
      const result = await gameApi.resign(gameState.id);
      setGameState(result.game);
    } catch (err) {
      console.error("Failed to resign:", err);
    }
  };

  // If no game is active, show board selection
  if (!gameState) {
    return <BoardSelection onGameStart={startNewGame} />;
  }

  return (
    <div className="game-container">
      <div className="game-main">
        <h1>♟ Fairy Chess Board ♞</h1>

        {error && <div className="error-message">{error}</div>}

        <div className="game-content">
          <div className="game-board">
            <ChessBoard
              board={gameState.board}
              onSquareClick={handleSquareClick}
              selectedSquare={selectedSquare}
              legalMoves={legalMoves}
              currentPlayer={gameState.currentPlayer}
              playerColor={gameState.playerColor}
            />
            {(loading || aiThinking) && <div className="loading">Thinking...</div>}
          </div>

          <GameInfo
            playerColor={gameState.playerColor}
            currentPlayer={gameState.currentPlayer}
            status={gameState.status}
            captured={gameState.captured}
            difficulty={gameState.difficulty}
            moveCount={gameState.history.length}
            onResign={handleResign}
            onNewGame={() => setGameState(null)}
          />
        </div>
      </div>
    </div>
  );
};
