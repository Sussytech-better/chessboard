import { GameState, Move, Piece, Color, BoardSetup, GameResponse, PIECE_VALUES } from "./types/chess.js";
import { STANDARD_BOARD } from "./pieces.js";
import { randomUUID } from "crypto";

export class ChessGameService {
  private games: Map<string, GameState> = new Map();

  createGame(boardSetup: BoardSetup, playerColor: Color, difficulty: number): GameState {
    const gameId = randomUUID();
    const game: GameState = {
      id: gameId,
      board: JSON.parse(JSON.stringify(boardSetup.initialBoard)),
      currentPlayer: "white",
      history: [],
      captured: [],
      status: "active",
      check: false,
      difficulty: difficulty as 1 | 2 | 3 | 4 | 5,
      playerColor,
      boardSetup,
      whitePoints: 0,
      blackPoints: 0,
    };

    this.games.set(gameId, game);
    return game;
  }

  getGame(gameId: string): GameState | undefined {
    return this.games.get(gameId);
  }

  makeMove(gameId: string, move: Move): GameResponse {
    const game = this.games.get(gameId);
    if (!game) {
      return {
        gameState: {} as GameState,
        legalMoves: [],
        message: "Game not found",
      };
    }

    const fromCoords = this.algebraicToCoords(move.from);
    const toCoords = this.algebraicToCoords(move.to);

    if (!fromCoords || !toCoords) {
      return {
        gameState: game,
        legalMoves: [],
        message: "Invalid move notation",
      };
    }

    const [fromRow, fromCol] = fromCoords;
    const [toRow, toCol] = toCoords;

    const piece = game.board[fromRow][fromCol];
    if (!piece) {
      return {
        gameState: game,
        legalMoves: [],
        message: "No piece at source position",
      };
    }

    if (piece.color !== game.currentPlayer) {
      return {
        gameState: game,
        legalMoves: [],
        message: "Not your turn",
      };
    }

    if (!this.isMoveLegal(game, piece, fromRow, fromCol, toRow, toCol)) {
      return {
        gameState: game,
        legalMoves: [],
        message: "Illegal move",
      };
    }

    // Capture piece if present
    const capturedPiece = game.board[toRow][toCol];
    if (capturedPiece) {
      game.captured.push(capturedPiece);
      // Update points
      if (piece.color === "white") {
        game.whitePoints += capturedPiece.points;
      } else {
        game.blackPoints += capturedPiece.points;
      }
    }

    // Move the piece
    game.board[toRow][toCol] = piece;
    game.board[fromRow][fromCol] = null;
    piece.moved = true;

    // Handle pawn promotion
    if (piece.type === "pawn" && move.promotion) {
      piece.type = move.promotion;
      piece.points = PIECE_VALUES[move.promotion];
    }

    // Record move
    game.history.push(move);

    // Switch player
    game.currentPlayer = game.currentPlayer === "white" ? "black" : "white";

    const legalMoves = this.getLegalMoves(game, game.currentPlayer);

    if (legalMoves.length === 0) {
      if (this.isInCheck(game, game.currentPlayer)) {
        game.status = "checkmate";
      } else {
        game.status = "stalemate";
      }
    }

    return {
      gameState: game,
      legalMoves,
      message: "Move made successfully",
    };
  }

  private algebraicToCoords(notation: string): [number, number] | null {
    const match = notation.match(/^([a-h])([1-8])$/);
    if (!match) return null;

    const col = notation.charCodeAt(0) - "a".charCodeAt(0);
    const row = 8 - parseInt(notation[1]);

    return [row, col];
  }

  private coordsToAlgebraic(row: number, col: number): string {
    return String.fromCharCode("a".charCodeAt(0) + col) + (8 - row).toString();
  }

  private isMoveLegal(
    game: GameState,
    piece: Piece,
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number
  ): boolean {
    if (toRow < 0 || toRow > 7 || toCol < 0 || toCol > 7) {
      return false;
    }

    const targetPiece = game.board[toRow][toCol];
    if (targetPiece && targetPiece.color === piece.color) {
      return false;
    }

    return this.validatePieceMove(piece, fromRow, fromCol, toRow, toCol, game.board);
  }

  private validatePieceMove(
    piece: Piece,
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    board: (Piece | null)[][]
  ): boolean {
    const deltaRow = toRow - fromRow;
    const deltaCol = toCol - fromCol;
    const distance = Math.max(Math.abs(deltaRow), Math.abs(deltaCol));
    const absDRow = Math.abs(deltaRow);
    const absDCol = Math.abs(deltaCol);

    switch (piece.type) {
      case "pawn": {
        const direction = piece.color === "white" ? -1 : 1;
        const startRow = piece.color === "white" ? 6 : 1;

        if (deltaCol === 0) {
          if (deltaRow === direction && !board[toRow][toCol]) {
            return true;
          }
          if (deltaRow === 2 * direction && fromRow === startRow && !board[fromRow + direction][fromCol] && !board[toRow][toCol]) {
            return true;
          }
        }

        if (Math.abs(deltaCol) === 1 && deltaRow === direction && board[toRow][toCol]) {
          return true;
        }

        return false;
      }

      case "knight":
        return (
          (absDRow === 2 && absDCol === 1) ||
          (absDRow === 1 && absDCol === 2)
        );

      case "bishop":
        return absDRow === absDCol && this.isPathClear(fromRow, fromCol, toRow, toCol, board);

      case "rook":
        return (deltaRow === 0 || deltaCol === 0) && this.isPathClear(fromRow, fromCol, toRow, toCol, board);

      case "queen":
        return (
          (deltaRow === 0 || deltaCol === 0 || absDRow === absDCol) &&
          this.isPathClear(fromRow, fromCol, toRow, toCol, board)
        );

      case "king":
        return distance === 1;

      // Fairy pieces
      case "archbishop":
        // Bishop + Knight
        return (
          (absDRow === 2 && absDCol === 1) ||
          (absDRow === 1 && absDCol === 2) ||
          (absDRow === absDCol && this.isPathClear(fromRow, fromCol, toRow, toCol, board))
        );

      case "chancellor":
        // Rook + Knight
        return (
          (absDRow === 2 && absDCol === 1) ||
          (absDRow === 1 && absDCol === 2) ||
          ((deltaRow === 0 || deltaCol === 0) && this.isPathClear(fromRow, fromCol, toRow, toCol, board))
        );

      case "amazon":
        // Queen + Knight
        return (
          (absDRow === 2 && absDCol === 1) ||
          (absDRow === 1 && absDCol === 2) ||
          ((deltaRow === 0 || deltaCol === 0 || absDRow === absDCol) &&
            this.isPathClear(fromRow, fromCol, toRow, toCol, board))
        );

      case "camel":
        // 3-1 jump (no path check needed)
        return (absDRow === 3 && absDCol === 1) || (absDRow === 1 && absDCol === 3);

      case "zebra":
        // 3-2 jump (no path check needed)
        return (absDRow === 3 && absDCol === 2) || (absDRow === 2 && absDCol === 3);

      case "giraffe":
        // 4-1 jump (no path check needed)
        return (absDRow === 4 && absDCol === 1) || (absDRow === 1 && absDCol === 4);

      case "nightrider":
        // Multiple knight moves in one direction
        return this.validateNightrider(fromRow, fromCol, toRow, toCol, board);

      case "bisrook":
        // Rook + Bishop but limited to 3 squares, can jump
        // This version can jump over pieces
        if (deltaRow === 0 || deltaCol === 0) {
          // Rook-like: up to 3 squares
          return distance <= 3;
        }
        if (absDRow === absDCol) {
          // Bishop-like: up to 3 squares
          return distance <= 3;
        }
        return false;

      case "amazonrider":
        // Queen + Nightrider
        // Either queen moves or nightrider
        if (deltaRow === 0 || deltaCol === 0 || absDRow === absDCol) {
          // Queen-like move
          return this.isPathClear(fromRow, fromCol, toRow, toCol, board);
        }
        // Nightrider moves
        return this.validateNightrider(fromRow, fromCol, toRow, toCol, board);

      case "dragon":
        // Bishop + Camel
        if ((absDRow === 3 && absDCol === 1) || (absDRow === 1 && absDCol === 3)) {
          return true; // Camel move
        }
        if (absDRow === absDCol) {
          return this.isPathClear(fromRow, fromCol, toRow, toCol, board); // Bishop move
        }
        return false;

      case "warlord":
        // Rook + Zebra
        if ((absDRow === 3 && absDCol === 2) || (absDRow === 2 && absDCol === 3)) {
          return true; // Zebra move
        }
        if (deltaRow === 0 || deltaCol === 0) {
          return this.isPathClear(fromRow, fromCol, toRow, toCol, board); // Rook move
        }
        return false;

      case "centaur":
        // Queen + Camel
        if ((absDRow === 3 && absDCol === 1) || (absDRow === 1 && absDCol === 3)) {
          return true; // Camel move
        }
        if (deltaRow === 0 || deltaCol === 0 || absDRow === absDCol) {
          return this.isPathClear(fromRow, fromCol, toRow, toCol, board); // Queen move
        }
        return false;

      case "emperor":
        // King + Knight (mega piece)
        if (distance === 1) return true; // King move
        if ((absDRow === 2 && absDCol === 1) || (absDRow === 1 && absDCol === 2)) {
          return true; // Knight move
        }
        return false;

      case "phoenix":
        // Bishop + Zebra
        if ((absDRow === 3 && absDCol === 2) || (absDRow === 2 && absDCol === 3)) {
          return true; // Zebra move
        }
        if (absDRow === absDCol) {
          return this.isPathClear(fromRow, fromCol, toRow, toCol, board); // Bishop move
        }
        return false;

      case "warrior":
        // Rook + Camel
        if ((absDRow === 3 && absDCol === 1) || (absDRow === 1 && absDCol === 3)) {
          return true; // Camel move
        }
        if (deltaRow === 0 || deltaCol === 0) {
          return this.isPathClear(fromRow, fromCol, toRow, toCol, board); // Rook move
        }
        return false;

      case "wizard":
        // Can jump 2 squares in any direction
        return distance === 2;

      case "cardinal":
        // Bishop + Camel
        if ((absDRow === 3 && absDCol === 1) || (absDRow === 1 && absDCol === 3)) {
          return true; // Camel move
        }
        if (absDRow === absDCol) {
          return this.isPathClear(fromRow, fromCol, toRow, toCol, board); // Bishop move
        }
        return false;

      case "paladin":
        // Rook + Zebra
        if ((absDRow === 3 && absDCol === 2) || (absDRow === 2 && absDCol === 3)) {
          return true; // Zebra move
        }
        if (deltaRow === 0 || deltaCol === 0) {
          return this.isPathClear(fromRow, fromCol, toRow, toCol, board); // Rook move
        }
        return false;

      case "princess":
        // Alias for archbishop
        return (
          (absDRow === 2 && absDCol === 1) ||
          (absDRow === 1 && absDCol === 2) ||
          (absDRow === absDCol && this.isPathClear(fromRow, fromCol, toRow, toCol, board))
        );

      case "empress":
        // Alias for chancellor
        return (
          (absDRow === 2 && absDCol === 1) ||
          (absDRow === 1 && absDCol === 2) ||
          ((deltaRow === 0 || deltaCol === 0) && this.isPathClear(fromRow, fromCol, toRow, toCol, board))
        );

      default:
        return false;
    }
  }

  private validateNightrider(
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    board: (Piece | null)[][]
  ): boolean {
    // Nightrider can move multiple knight jumps in a straight line
    const deltaRow = toRow - fromRow;
    const deltaCol = toCol - fromCol;

    // Find the direction
    let dirRow = 0,
      dirCol = 0;

    if (deltaRow !== 0 && deltaCol !== 0) {
      const absRow = Math.abs(deltaRow);
      const absCol = Math.abs(deltaCol);
      const ratio = absRow / absCol;

      // Check if it's a valid knight direction (2:1 or 1:2)
      if (!(ratio === 2 || ratio === 0.5)) {
        return false;
      }

      dirRow = deltaRow > 0 ? (Math.abs(deltaRow) / absRow) : (-Math.abs(deltaRow) / absRow);
      dirCol = deltaCol > 0 ? (Math.abs(deltaCol) / absCol) : (-Math.abs(deltaCol) / absCol);
    }

    // Check if it's a multiple of knight moves
    if (deltaRow % (Math.abs(deltaRow) || 1) === 0 && deltaCol % (Math.abs(deltaCol) || 1) === 0) {
      // Verify path - check intermediate knight jump positions
      let currentRow = fromRow + (deltaRow > 0 ? 2 : deltaRow < 0 ? -2 : deltaCol > 0 ? 1 : -1);
      let currentCol = fromCol + (deltaCol > 0 ? 1 : deltaCol < 0 ? -1 : deltaRow > 0 ? 2 : -2);

      while (
        (deltaRow > 0 && currentRow < toRow) ||
        (deltaRow < 0 && currentRow > toRow) ||
        (deltaCol > 0 && currentCol < toCol) ||
        (deltaCol < 0 && currentCol > toCol)
      ) {
        if (board[currentRow][currentCol]) {
          return false; // Path blocked
        }
        currentRow += deltaRow > 0 ? 2 : deltaRow < 0 ? -2 : deltaCol > 0 ? 1 : -1;
        currentCol += deltaCol > 0 ? 1 : deltaCol < 0 ? -1 : deltaRow > 0 ? 2 : -2;
      }
      return true;
    }

    return false;
  }

  private isPathClear(
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    board: (Piece | null)[][]
  ): boolean {
    const deltaRow = toRow > fromRow ? 1 : toRow < fromRow ? -1 : 0;
    const deltaCol = toCol > fromCol ? 1 : toCol < fromCol ? -1 : 0;

    let currentRow = fromRow + deltaRow;
    let currentCol = fromCol + deltaCol;

    while (currentRow !== toRow || currentCol !== toCol) {
      if (board[currentRow][currentCol]) {
        return false;
      }
      currentRow += deltaRow;
      currentCol += deltaCol;
    }

    return true;
  }

  getLegalMoves(game: GameState, color: Color): Move[] {
    const moves: Move[] = [];

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = game.board[row][col];
        if (piece && piece.color === color) {
          for (let toRow = 0; toRow < 8; toRow++) {
            for (let toCol = 0; toCol < 8; toCol++) {
              if (this.isMoveLegal(game, piece, row, col, toRow, toCol)) {
                moves.push({
                  from: this.coordsToAlgebraic(row, col),
                  to: this.coordsToAlgebraic(toRow, toCol),
                });
              }
            }
          }
        }
      }
    }

    return moves;
  }

  private isInCheck(game: GameState, color: Color): boolean {
    let kingRow = -1;
    let kingCol = -1;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = game.board[row][col];
        if (piece && piece.type === "king" && piece.color === color) {
          kingRow = row;
          kingCol = col;
          break;
        }
      }
    }

    if (kingRow === -1) return false;

    const opponentColor = color === "white" ? "black" : "white";
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const piece = game.board[row][col];
        if (piece && piece.color === opponentColor) {
          if (this.validatePieceMove(piece, row, col, kingRow, kingCol, game.board)) {
            return true;
          }
        }
      }
    }

    return false;
  }

  deleteGame(gameId: string): boolean {
    return this.games.delete(gameId);
  }
}
