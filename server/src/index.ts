import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { ChessGameService } from "./game.js";
import { FairyStockfishEngine } from "./engine.js";
import { BOARD_TEMPLATES, getBoardTemplate } from "./pieces.js";
import { Move, Color } from "./types/chess.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Services
const gameService = new ChessGameService();
const engines: Map<string, FairyStockfishEngine> = new Map();

// Helper to get or create engine
async function getEngine(gameId: string, difficulty: number): Promise<FairyStockfishEngine> {
  if (!engines.has(gameId)) {
    const engine = new FairyStockfishEngine(difficulty);
    try {
      await engine.initialize();
      engines.set(gameId, engine);
    } catch (err) {
      console.error("Failed to initialize engine:", err);
    }
  }
  return engines.get(gameId)!;
}

// Routes

// Health check
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", message: "Chess server is running" });
});

// Get available board templates
app.get("/api/boards", (req: Request, res: Response) => {
  res.json({
    boards: BOARD_TEMPLATES.map((b) => ({
      name: b.name,
      description: b.description,
      variant: b.variant,
    })),
  });
});

// Create a new game
app.post("/api/games", (req: Request, res: Response) => {
  try {
    const { boardName, playerColor, difficulty } = req.body;

    if (!boardName) {
      return res.status(400).json({ error: "boardName is required" });
    }

    const boardSetup = getBoardTemplate(boardName);
    if (!boardSetup) {
      return res.status(404).json({ error: `Board template "${boardName}" not found` });
    }

    const validColor: Color = playerColor === "black" ? "black" : "white";
    const validDifficulty = Math.min(5, Math.max(1, difficulty || 3)) as 1 | 2 | 3 | 4 | 5;

    const game = gameService.createGame(boardSetup, validColor, validDifficulty);

    res.json({
      gameId: game.id,
      game,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to create game" });
  }
});

// Get game state
app.get("/api/games/:gameId", (req: Request, res: Response) => {
  const game = gameService.getGame(req.params.gameId);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  const legalMoves = gameService.getLegalMoves(game, game.currentPlayer);
  res.json({ game, legalMoves });
});

// Make a move
app.post("/api/games/:gameId/move", (req: Request, res: Response) => {
  const { move } = req.body;

  if (!move || !move.from || !move.to) {
    return res.status(400).json({ error: "Invalid move format" });
  }

  const result = gameService.makeMove(req.params.gameId, move);
  res.json(result);
});

// Get AI move
app.post("/api/games/:gameId/ai-move", async (req: Request, res: Response) => {
  try {
    const game = gameService.getGame(req.params.gameId);
    if (!game) {
      return res.status(404).json({ error: "Game not found" });
    }

    const engine = await getEngine(req.params.gameId, game.difficulty);

    // Convert board to FEN notation (simplified)
    const fen = boardToFen(game.board);

    const aiResponse = await engine.getBestMove(fen, 15);

    // Make the AI move
    const result = gameService.makeMove(req.params.gameId, aiResponse.move);

    res.json({
      aiMove: aiResponse,
      ...result,
    });
  } catch (err: any) {
    console.error("AI move error:", err);
    res.status(500).json({ error: err.message || "Failed to get AI move" });
  }
});

// Resign from game
app.post("/api/games/:gameId/resign", (req: Request, res: Response) => {
  const game = gameService.getGame(req.params.gameId);
  if (!game) {
    return res.status(404).json({ error: "Game not found" });
  }

  game.status = "abandoned";
  res.json({ game, message: "Game resigned" });
});

// Delete game
app.delete("/api/games/:gameId", (req: Request, res: Response) => {
  const deleted = gameService.deleteGame(req.params.gameId);
  const engine = engines.get(req.params.gameId);
  if (engine) {
    engine.quit().catch(console.error);
    engines.delete(req.params.gameId);
  }
  res.json({ deleted, message: deleted ? "Game deleted" : "Game not found" });
});

// Helper function to convert board to FEN (simplified)
function boardToFen(board: any[][]): string {
  // This is a simplified FEN conversion
  // In production, use a full chess library
  const pieceMap: { [key: string]: string } = {
    pawn_white: "P",
    pawn_black: "p",
    rook_white: "R",
    rook_black: "r",
    knight_white: "N",
    knight_black: "n",
    bishop_white: "B",
    bishop_black: "b",
    queen_white: "Q",
    queen_black: "q",
    king_white: "K",
    king_black: "k",
  };

  let fen = "";
  for (let row = 0; row < 8; row++) {
    let emptyCount = 0;
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];
      if (piece) {
        if (emptyCount > 0) {
          fen += emptyCount;
          emptyCount = 0;
        }
        const key = `${piece.type}_${piece.color}`;
        fen += pieceMap[key] || "?";
      } else {
        emptyCount++;
      }
    }
    if (emptyCount > 0) {
      fen += emptyCount;
    }
    if (row < 7) fen += "/";
  }

  // Add standard FEN suffix (simplified)
  fen += " w KQkq - 0 1";
  return fen;
}

// Error handling
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

// Start server
app.listen(PORT, () => {
  console.log(`Chess server listening on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});
