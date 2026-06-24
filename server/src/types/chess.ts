// Chess piece types - standard and fairy
export type PieceType =
  // Standard pieces
  | "pawn"
  | "rook"
  | "knight"
  | "bishop"
  | "queen"
  | "king"
  // Fairy chess pieces
  | "archbishop" // Bishop + Knight (6 points)
  | "chancellor" // Rook + Knight (8 points)
  | "amazon" // Queen + Knight (12 points)
  | "camel" // 3-1 jump (3.5 points)
  | "zebra" // 3-2 jump (4 points)
  | "giraffe" // 4-1 jump (5 points)
  | "nightrider" // Multiple knight moves in one direction (6 points)
  | "bisrook" // Rook + Bishop limited to 3 squares, can jump (7 points)
  | "amazonrider" // Queen + Nightrider (11 points)
  | "dragon" // Bishop + Camel (7 points)
  | "warlord" // Rook + Zebra (8 points)
  | "centaur" // Queen + Camel (10 points)
  | "emperor" // King + Knight (mega piece, 13 points)
  | "phoenix" // Bishop + Zebra (6 points)
  | "warrior" // Rook + Camel (8 points)
  | "wizard" // Can jump 2 squares in any direction (6 points)
  | "cardinal" // Bishop + Camel (7 points)
  | "paladin" // Rook + Zebra (8 points)
  | "princess" // Bishop + Knight (alias for archbishop, 6 points)
  | "empress" // Rook + Knight (alias for chancellor, 8 points);

export type Color = "white" | "black";

export interface Piece {
  type: PieceType;
  color: Color;
  moved?: boolean;
  points: number; // Piece value in centipawns (1 point = 100 centipawns)
}

export interface BoardSquare {
  piece: Piece | null;
  rank: number; // 1-8
  file: string; // a-h
}

export interface Move {
  from: string; // e.g., "e2"
  to: string; // e.g., "e4"
  promotion?: PieceType; // For pawn promotion
  capturedPiece?: Piece; // Piece that was captured
}

export interface GameState {
  id: string;
  board: (Piece | null)[][]; // 8x8 board representation
  currentPlayer: Color;
  history: Move[];
  captured: Piece[];
  status: "active" | "checkmate" | "stalemate" | "draw" | "abandoned";
  check: boolean;
  difficulty: 1 | 2 | 3 | 4 | 5; // 1-5 for Stockfish difficulty levels
  playerColor: Color;
  boardSetup: BoardSetup;
  whitePoints: number; // Total points white has captured
  blackPoints: number; // Total points black has captured
}

export interface BoardSetup {
  name: string;
  description: string;
  initialBoard: (Piece | null)[][];
  variant: "standard" | "fairy" | "custom";
  pieces: PieceConfig[];
}

export interface PieceConfig {
  type: PieceType;
  startPositions: string[]; // e.g., ["e1"] for standard king position
  color: Color;
  movePattern?: string; // Custom move patterns for fairy pieces
}

export interface GameResponse {
  gameState: GameState;
  legalMoves: Move[];
  message: string;
}

export interface AIResponse {
  move: Move;
  evaluation: number; // Centipawns
  depth: number;
}

// Piece point values (in centipawns, so multiply by 100 for actual points)
export const PIECE_VALUES: Record<PieceType, number> = {
  pawn: 100,
  knight: 300,
  bishop: 300,
  rook: 500,
  queen: 900,
  king: 0, // King is invaluable
  archbishop: 600, // Bishop + Knight
  chancellor: 800, // Rook + Knight
  amazon: 1200, // Queen + Knight
  camel: 350, // 3-1 jump
  zebra: 400, // 3-2 jump
  giraffe: 500, // 4-1 jump
  nightrider: 600, // Multiple knight moves
  bisrook: 700, // Rook + Bishop limited
  amazonrider: 1100, // Queen + Nightrider
  dragon: 700, // Bishop + Camel
  warlord: 800, // Rook + Zebra
  centaur: 1000, // Queen + Camel
  emperor: 1300, // King + Knight (mega piece)
  phoenix: 600, // Bishop + Zebra
  warrior: 800, // Rook + Camel
  wizard: 600, // Can jump 2 squares
  cardinal: 700, // Bishop + Camel
  paladin: 800, // Rook + Zebra
  princess: 600, // Alias
  empress: 800, // Alias
};

// Piece sprite/symbol mapping for UI
export const PIECE_SYMBOLS: Record<PieceType, string> = {
  pawn: "♟",
  rook: "♜",
  knight: "♞",
  bishop: "♝",
  queen: "♛",
  king: "♚",
  archbishop: "🏰", // Archbishop
  chancellor: "⚔️", // Chancellor
  amazon: "👑", // Amazon
  camel: "🐪", // Camel
  zebra: "🦓", // Zebra
  giraffe: "🦒", // Giraffe
  nightrider: "🌙", // Nightrider
  bisrook: "🔷", // Bisrook (double diamond)
  amazonrider: "🔱", // Trident - Amazon Rider
  dragon: "🐉", // Dragon
  warlord: "⚡", // Warlord
  centaur: "🏹", // Centaur
  emperor: "👿", // Emperor
  phoenix: "🔥", // Phoenix
  warrior: "🛡️", // Warrior
  wizard: "🧙", // Wizard
  cardinal: "📍", // Cardinal (compass)
  paladin: "🗡️", // Paladin (sword)
  princess: "💎", // Princess
  empress: "💍", // Empress
};

// HTML Unicode symbols for each piece (for pure text rendering)
export const PIECE_UNICODE: Record<PieceType, string> = {
  // Standard
  pawn: "♟",
  rook: "♜",
  knight: "♞",
  bishop: "♝",
  queen: "♛",
  king: "♚",
  // Fairy (using available unicode symbols)
  archbishop: "A", // Archbishop - 'A'
  chancellor: "C", // Chancellor - 'C'
  amazon: "Z", // Amazon - 'Z' (for Zulu)
  camel: "L", // Camel - 'L' (3-1 moose)
  zebra: "J", // Zebra - 'J'
  giraffe: "G", // Giraffe - 'G'
  nightrider: "N", // Nightrider - 'N'
  bisrook: "M", // Bisrook - 'M' (combination)
  amazonrider: "X", // Amazon Rider - 'X'
  dragon: "D", // Dragon - 'D'
  warlord: "W", // Warlord - 'W'
  centaur: "T", // Centaur - 'T'
  emperor: "E", // Emperor - 'E'
  phoenix: "P", // Phoenix - 'P'
  warrior: "V", // Warrior - 'V'
  wizard: "Y", // Wizard - 'Y'
  cardinal: "K", // Cardinal - 'K'
  paladin: "Q", // Paladin - 'Q'
  princess: "B", // Princess - 'B'
  empress: "R", // Empress - 'R'
};

