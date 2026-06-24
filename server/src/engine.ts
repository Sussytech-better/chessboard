import { spawn } from "child_process";
import { GameState, Move, AIResponse } from "./types/chess.js";

export class FairyStockfishEngine {
  private engine: any;
  private isReady: boolean = false;

  constructor(private difficulty: number = 1) {}

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Try fairy-stockfish first, fallback to regular stockfish
        this.engine = spawn("fairy-stockfish", []);

        this.engine.stdout.on("data", (data: Buffer) => {
          const output = data.toString().trim();
          if (output.includes("readyok")) {
            this.isReady = true;
            resolve();
          }
        });

        this.engine.stderr.on("data", (data: Buffer) => {
          console.error(`Stockfish stderr: ${data}`);
        });

        this.engine.on("error", (err: any) => {
          console.error("Failed to spawn fairy-stockfish, trying regular stockfish:", err.message);
          // Try regular stockfish as fallback
          try {
            this.engine = spawn("stockfish", []);
            this.engine.stdout.on("data", (data: Buffer) => {
              const output = data.toString().trim();
              if (output.includes("readyok")) {
                this.isReady = true;
                resolve();
              }
            });
            this.sendCommand("uci");
          } catch (fallbackErr) {
            reject(new Error("Neither fairy-stockfish nor stockfish found. Install with: apt install stockfish"));
          }
        });

        this.sendCommand("uci");
        setTimeout(() => {
          if (!this.isReady) {
            console.warn("Stockfish initialization timeout, proceeding anyway");
            this.isReady = true;
            resolve();
          }
        }, 2000);
      } catch (err) {
        reject(err);
      }
    });
  }

  private sendCommand(command: string): void {
    if (this.engine && this.engine.stdin) {
      this.engine.stdin.write(command + "\n");
    }
  }

  async getBestMove(fen: string, depth: number = 15): Promise<AIResponse> {
    return new Promise((resolve, reject) => {
      if (!this.isReady) {
        return reject(new Error("Engine not ready"));
      }

      let bestMove = "";
      let score = 0;

      const dataHandler = (data: Buffer) => {
        const output = data.toString();
        if (output.includes("bestmove")) {
          this.engine.stdout.removeListener("data", dataHandler);
          const parts = output.match(/bestmove\s+(\S+)/);
          if (parts && parts[1]) {
            bestMove = parts[1];
          }
          const scoreMatch = output.match(/score (cp|mate)\s+([-\d]+)/);
          if (scoreMatch) {
            score = scoreMatch[1] === "mate" ? parseInt(scoreMatch[2]) * 1000 : parseInt(scoreMatch[2]);
          }

          resolve({
            move: this.moveToObject(bestMove),
            evaluation: score,
            depth,
          });
        }
      };

      this.engine.stdout.on("data", dataHandler);

      const adjustedDepth = depth * this.difficulty;

      this.sendCommand(`position fen ${fen}`);
      this.sendCommand(`go depth ${adjustedDepth}`);

      setTimeout(() => {
        this.engine.stdout.removeListener("data", dataHandler);
        if (!bestMove) {
          reject(new Error("Engine timeout"));
        }
      }, 5000);
    });
  }

  private moveToObject(moveStr: string): Move {
    if (moveStr.length < 4) {
      return { from: "", to: "" };
    }

    const from = moveStr.substring(0, 2);
    const to = moveStr.substring(2, 4);
    const promotion = moveStr.length === 5 ? (moveStr[4] as any) : undefined;

    return { from, to, promotion };
  }

  async quit(): Promise<void> {
    return new Promise((resolve) => {
      if (this.engine) {
        this.sendCommand("quit");
        this.engine.on("exit", () => resolve());
        setTimeout(resolve, 1000);
      } else {
        resolve();
      }
    });
  }
}
