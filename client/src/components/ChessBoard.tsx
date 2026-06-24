import React, { useEffect, useState } from "react";
import "./ChessBoard.css";

interface Piece {
  type: string;
  color: "white" | "black";
  points: number;
}

interface Square {
  piece: Piece | null;
  row: number;
  col: number;
}

interface ChessBoardProps {
  board: (Piece | null)[][];
  onSquareClick: (row: number, col: number) => void;
  selectedSquare: { row: number; col: number } | null;
  legalMoves: Array<{ from: string; to: string }>;
  currentPlayer: "white" | "black";
  playerColor: "white" | "black";
}

const PIECE_SYMBOLS: { [key: string]: string } = {
  pawn: "♟",
  rook: "♜",
  knight: "♞",
  bishop: "♝",
  queen: "♛",
  king: "♚",
  archbishop: "🔯", // Custom symbol for archbishop
  chancellor: "⬡", // Custom symbol for chancellor
  amazon: "👑", // Custom symbol for amazon
  camel: "🐪",
  zebra: "🦓",
  nightrider: "✨",
  princess: "💎",
  empress: "👸",
};

export const ChessBoard: React.FC<ChessBoardProps> = ({
  board,
  onSquareClick,
  selectedSquare,
  legalMoves,
  currentPlayer,
  playerColor,
}) => {
  const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const ranks = [8, 7, 6, 5, 4, 3, 2, 1];

  const coordsToAlgebraic = (row: number, col: number): string => {
    return files[col] + (8 - row);
  };

  const isLegalMove = (fromRow: number, fromCol: number, toRow: number, toCol: number): boolean => {
    if (!selectedSquare) return false;
    const from = coordsToAlgebraic(selectedSquare.row, selectedSquare.col);
    const to = coordsToAlgebraic(toRow, toCol);
    return legalMoves.some((move) => move.from === from && move.to === to);
  };

  const isHighlighted = (row: number, col: number): boolean => {
    if (!selectedSquare) return false;
    return selectedSquare.row === row && selectedSquare.col === col;
  };

  const getPieceColor = (piece: Piece): "white-piece" | "black-piece" => {
    return piece.color === "white" ? "white-piece" : "black-piece";
  };

  const isPlayerTurn = currentPlayer === playerColor;

  return (
    <div className="board-container">
      <div className="board">
        {board.map((row, rowIndex) =>
          row.map((piece, colIndex) => {
            const isSelected = isHighlighted(rowIndex, colIndex);
            const isLegal = selectedSquare && isLegalMove(selectedSquare.row, selectedSquare.col, rowIndex, colIndex);
            const square = coordsToAlgebraic(rowIndex, colIndex);

            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`square ${(rowIndex + colIndex) % 2 === 0 ? "light" : "dark"} ${
                  isSelected ? "selected" : ""
                } ${isLegal ? "legal-move" : ""}`}
                onClick={() => isPlayerTurn && onSquareClick(rowIndex, colIndex)}
              >
                <div className="square-label">
                  {colIndex === 0 && <span className="rank">{ranks[rowIndex]}</span>}
                  {rowIndex === 7 && <span className="file">{files[colIndex]}</span>}
                </div>

                {piece && (
                  <div className={`piece ${getPieceColor(piece)}`} title={`${piece.color} ${piece.type}`}>
                    {PIECE_SYMBOLS[piece.type] || "?"}
                  </div>
                )}

                {isLegal && <div className="legal-indicator"></div>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
