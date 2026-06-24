import axios from "axios";

const API_BASE = "/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface GameState {
  id: string;
  board: any[][];
  currentPlayer: "white" | "black";
  history: any[];
  captured: any[];
  status: string;
  check: boolean;
  difficulty: number;
  playerColor: "white" | "black";
  boardSetup: any;
}

export interface Move {
  from: string;
  to: string;
  promotion?: string;
}

export const gameApi = {
  // Get available board templates
  getBoards: async () => {
    const response = await api.get("/boards");
    return response.data.boards;
  },

  // Create a new game
  createGame: async (boardName: string, playerColor: "white" | "black", difficulty: number) => {
    const response = await api.post("/games", {
      boardName,
      playerColor,
      difficulty,
    });
    return response.data;
  },

  // Get current game state
  getGameState: async (gameId: string) => {
    const response = await api.get(`/games/${gameId}`);
    return response.data;
  },

  // Make a player move
  makeMove: async (gameId: string, move: Move) => {
    const response = await api.post(`/games/${gameId}/move`, { move });
    return response.data;
  },

  // Get AI move
  getAIMove: async (gameId: string) => {
    const response = await api.post(`/games/${gameId}/ai-move`);
    return response.data;
  },

  // Resign from game
  resign: async (gameId: string) => {
    const response = await api.post(`/games/${gameId}/resign`);
    return response.data;
  },

  // Delete game
  deleteGame: async (gameId: string) => {
    const response = await api.delete(`/games/${gameId}`);
    return response.data;
  },
};
