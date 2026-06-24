import { Piece, BoardSetup, PieceConfig, PIECE_VALUES } from "../types/chess.js";

// Standard chess piece set
const STANDARD_PIECES: PieceConfig[] = [
  // White pieces
  { type: "king", color: "white", startPositions: ["e1"] },
  { type: "queen", color: "white", startPositions: ["d1"] },
  { type: "rook", color: "white", startPositions: ["a1", "h1"] },
  { type: "bishop", color: "white", startPositions: ["c1", "f1"] },
  { type: "knight", color: "white", startPositions: ["b1", "g1"] },
  { type: "pawn", color: "white", startPositions: ["a2", "b2", "c2", "d2", "e2", "f2", "g2", "h2"] },
  // Black pieces
  { type: "king", color: "black", startPositions: ["e8"] },
  { type: "queen", color: "black", startPositions: ["d8"] },
  { type: "rook", color: "black", startPositions: ["a8", "h8"] },
  { type: "bishop", color: "black", startPositions: ["c8", "f8"] },
  { type: "knight", color: "black", startPositions: ["b8", "g8"] },
  { type: "pawn", color: "black", startPositions: ["a7", "b7", "c7", "d7", "e7", "f7", "g7", "h7"] },
];

// Extended fairy chess piece set with many fairy pieces
const FAIRY_PIECES: PieceConfig[] = [
  // White pieces (standard)
  { type: "king", color: "white", startPositions: ["e1"] },
  { type: "emperor", color: "white", startPositions: ["d1"] }, // Emperor instead of queen
  { type: "chancellor", color: "white", startPositions: ["a1"] },
  { type: "archbishop", color: "white", startPositions: ["h1"] },
  { type: "bisrook", color: "white", startPositions: ["c1"] },
  { type: "amazonrider", color: "white", startPositions: ["f1"] },
  { type: "pawn", color: "white", startPositions: ["a2", "b2", "c2", "d2", "e2", "f2", "g2", "h2"] },
  // Black pieces (fairy)
  { type: "king", color: "black", startPositions: ["e8"] },
  { type: "emperor", color: "black", startPositions: ["d8"] }, // Emperor instead of queen
  { type: "chancellor", color: "black", startPositions: ["a8"] },
  { type: "archbishop", color: "black", startPositions: ["h8"] },
  { type: "bisrook", color: "black", startPositions: ["c8"] },
  { type: "amazonrider", color: "black", startPositions: ["f8"] },
  { type: "pawn", color: "black", startPositions: ["a7", "b7", "c7", "d7", "e7", "f7", "g7", "h7"] },
];

// Ultra Fairy Chess - all exotic pieces
const ULTRA_FAIRY_PIECES: PieceConfig[] = [
  // White pieces
  { type: "king", color: "white", startPositions: ["e1"] },
  { type: "emperor", color: "white", startPositions: ["d1"] },
  { type: "amazon", color: "white", startPositions: ["a1"] },
  { type: "chancellor", color: "white", startPositions: ["b1"] },
  { type: "archbishop", color: "white", startPositions: ["c1"] },
  { type: "amazonrider", color: "white", startPositions: ["f1"] },
  { type: "bisrook", color: "white", startPositions: ["g1"] },
  { type: "dragon", color: "white", startPositions: ["h1"] },
  { type: "pawn", color: "white", startPositions: ["a2", "b2", "c2", "d2", "e2", "f2", "g2", "h2"] },
  // Black pieces
  { type: "king", color: "black", startPositions: ["e8"] },
  { type: "emperor", color: "black", startPositions: ["d8"] },
  { type: "amazon", color: "black", startPositions: ["a8"] },
  { type: "chancellor", color: "black", startPositions: ["b8"] },
  { type: "archbishop", color: "black", startPositions: ["c8"] },
  { type: "amazonrider", color: "black", startPositions: ["f8"] },
  { type: "bisrook", color: "black", startPositions: ["g8"] },
  { type: "dragon", color: "black", startPositions: ["h8"] },
  { type: "pawn", color: "black", startPositions: ["a7", "b7", "c7", "d7", "e7", "f7", "g7", "h7"] },
];

// Standard chess board setup
export const STANDARD_BOARD: BoardSetup = {
  name: "Standard Chess",
  description: "Classic 8x8 chess board with standard FIDE rules",
  variant: "standard",
  pieces: STANDARD_PIECES,
  initialBoard: createBoardFromPieces(STANDARD_PIECES),
};

// Fairy chess variant
export const FAIRY_BOARD: BoardSetup = {
  name: "Fairy Chess",
  description: "Extended chess with fairy pieces (Emperor, Chancellor, Archbishop, Bisrook, Amazon Rider)",
  variant: "fairy",
  pieces: FAIRY_PIECES,
  initialBoard: createBoardFromPieces(FAIRY_PIECES),
};

// Ultra Fairy variant with more exotic pieces
export const ULTRA_FAIRY_BOARD: BoardSetup = {
  name: "Ultra Fairy Chess",
  description: "Maximum fairy chess chaos with Emperor, Amazon, Dragon, Amazon Rider, and more",
  variant: "fairy",
  pieces: ULTRA_FAIRY_PIECES,
  initialBoard: createBoardFromPieces(ULTRA_FAIRY_PIECES),
};

// Helper function to create board from piece configurations
function createBoardFromPieces(pieces: PieceConfig[]): (Piece | null)[][] {
  const board: (Piece | null)[][] = Array(8)
    .fill(null)
    .map(() => Array(8).fill(null));

  const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const ranks = [8, 7, 6, 5, 4, 3, 2, 1];

  pieces.forEach((config: PieceConfig) => {
    config.startPositions.forEach((pos: string) => {
      const fileIndex = files.indexOf(pos[0]);
      const rankIndex = ranks.indexOf(parseInt(pos[1]));

      if (fileIndex !== -1 && rankIndex !== -1) {
        board[rankIndex][fileIndex] = {
          type: config.type,
          color: config.color,
          moved: false,
          points: PIECE_VALUES[config.type],
        };
      }
    });
  });

  return board;
}

// Available board templates
export const BOARD_TEMPLATES: BoardSetup[] = [STANDARD_BOARD, FAIRY_BOARD, ULTRA_FAIRY_BOARD];

// Get template by name
export function getBoardTemplate(name: string): BoardSetup | undefined {
  return BOARD_TEMPLATES.find((template: BoardSetup) => template.name === name);
}

// Create custom board from raw configuration
export function createCustomBoard(
  name: string,
  description: string,
  pieces: PieceConfig[]
): BoardSetup {
  return {
    name,
    description,
    variant: "custom",
    pieces,
    initialBoard: createBoardFromPieces(pieces),
  };
}
