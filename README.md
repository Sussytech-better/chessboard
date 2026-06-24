# ♟ Fairy Chess Board

A web-based chess application with support for custom boards, fairy chess pieces, and an AI opponent powered by Stockfish.

## Features

- 🎯 **Standard & Fairy Chess**: Play classic chess or extended variants with fairy pieces
- 🤖 **AI Opponent**: Play against Fairy Stockfish with 5 difficulty levels
- 🧩 **Custom Boards**: Create and play on custom board setups
- ♞ **Fairy Pieces**: Archbishop, Chancellor, Amazon, and more exotic pieces
- 🎨 **Beautiful UI**: Responsive design with intuitive piece movement
- 📊 **Game Tracking**: Move history, captured pieces, game status

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Chess Engine**: Fairy Stockfish (or standard Stockfish)
- **Game Logic**: Custom implementation with fairy piece support

## Prerequisites

- Node.js 16+ and npm
- Fairy Stockfish or Stockfish installed on your system
  - **Ubuntu/Debian**: `sudo apt-get install stockfish`
  - **macOS**: `brew install stockfish`
  - **Windows**: Download from [stockfishchess.org](https://stockfishchess.org/)

## Quick Start

### 1. Install dependencies

```bash
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```

### 2. Start development servers

```bash
npm run dev
```

This starts:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:3001

### 3. Play!

1. Open http://localhost:3000
2. Select a board type
3. Choose difficulty (1-5)
4. Start playing!

## Installation

For detailed setup instructions, see [QUICKSTART.md](QUICKSTART.md)

## Project Structure

```
chessboard/
├── server/                     # Node.js + Express backend
│   ├── src/
│   │   ├── index.ts           # Express server
│   │   ├── game.ts            # Chess game logic
│   │   ├── engine.ts          # Stockfish integration
│   │   ├── pieces.ts          # Board setups
│   │   └── types/
│   │       └── chess.ts       # Type definitions
│   ├── package.json
│   └── tsconfig.json
├── client/                     # React + TypeScript frontend
│   ├── src/
│   │   ├── main.tsx           # Entry point
│   │   ├── App.tsx            # Root component
│   │   ├── components/
│   │   │   ├── GameContainer.tsx   # Main game component
│   │   │   ├── ChessBoard.tsx      # Board display
│   │   │   ├── GameInfo.tsx        # Game status
│   │   │   └── BoardSelection.tsx  # Game setup
│   │   ├── api/
│   │   │   └── gameApi.ts     # API client
│   │   └── styles/
│   ├── index.html
│   ├── package.json
│   └── tsconfig.json
├── package.json               # Root workspace
├── README.md                  # This file
└── QUICKSTART.md             # Quick start guide
```

## API Documentation

### Endpoints

**Board Management:**
- `GET /api/health` - Server health check
- `GET /api/boards` - List available board templates

**Game Management:**
- `POST /api/games` - Create new game
- `GET /api/games/:gameId` - Get game state
- `DELETE /api/games/:gameId` - Delete game

**Gameplay:**
- `POST /api/games/:gameId/move` - Make player move
- `POST /api/games/:gameId/ai-move` - Get AI move
- `POST /api/games/:gameId/resign` - Resign game

### Example: Create a Game

```bash
curl -X POST http://localhost:3001/api/games \
  -H "Content-Type: application/json" \
  -d '{
    "boardName": "Standard Chess",
    "playerColor": "white",
    "difficulty": 3
  }'
```

## Board Types

### Standard Chess
Classic 8x8 board with traditional pieces and FIDE rules.

### Fairy Chess
Extended variant including fairy pieces:
- **Archbishop** (🔯): Combines Bishop + Knight movements
- **Chancellor** (⬡): Combines Rook + Knight movements
- **Amazon** (👑): Combines Queen + Knight movements

## Piece Types

| Piece | Symbol | Moves |
|-------|--------|-------|
| Pawn | ♟ | 1 forward, captures diagonally |
| Rook | ♜ | Any squares horizontally/vertically |
| Knight | ♞ | L-shape: 2+1 squares |
| Bishop | ♝ | Any squares diagonally |
| Queen | ♛ | Any direction any distance |
| King | ♚ | 1 square any direction |
| Archbishop | 🔯 | Bishop + Knight |
| Chancellor | ⬡ | Rook + Knight |

## Difficulty Levels

- **Level 1**: Beginner (shallow search, obvious moves)
- **Level 2**: Intermediate (basic tactics)
- **Level 3**: Challenging (solid play)
- **Level 4**: Expert (strong tactics)
- **Level 5**: Master (near-perfect play)

## Gameplay Features

### Visual Feedback
- Selected pieces are highlighted
- Legal moves shown with indicators
- Captured pieces displayed
- Game status messages

### Game Controls
- **Click piece** to select and show legal moves
- **Click destination** to move
- **Resign button** to give up
- **New Game button** to start again

### Game Status
- Current player indicator
- Check/checkmate detection
- Move counter
- Captured pieces tracking

## Development

### Project Scripts

```bash
# Development
npm run dev                # Start both server and client
npm run server:dev       # Server only
npm run client:dev       # Client only

# Build
npm run build            # Build both
npm run server:build     # Server only
npm run client:build     # Client only

# Production
cd server && npm run start
```

### Technology Details

**Frontend:**
- React 18 for UI components
- TypeScript for type safety
- Vite for fast development/building
- Axios for API communication
- CSS Grid for board layout

**Backend:**
- Express.js for HTTP server
- TypeScript for type safety
- Child process for Stockfish integration
- UUID for game ID generation

**Chess Logic:**
- Custom move validation
- Piece type definitions
- Legal move calculation
- Game state management

## Customization

### Adding Custom Board Setups

Edit `server/src/pieces.ts`:

```typescript
export const YOUR_BOARD: BoardSetup = {
  name: "Custom Board",
  description: "Your custom setup",
  variant: "custom",
  pieces: [
    { type: "king", color: "white", startPositions: ["e1"] },
    // Add more pieces...
  ],
  initialBoard: createBoardFromPieces(pieces),
};

BOARD_TEMPLATES.push(YOUR_BOARD);
```

### Modifying Piece Rules

Edit `server/src/game.ts` in the `validatePieceMove()` method:

```typescript
case "customPiece":
  // Add your movement logic
  return customValidation(fromRow, fromCol, toRow, toCol);
```

### Styling

Modify `client/src/App.css` and `client/src/components/ChessBoard.css` for UI changes.

## Troubleshooting

### Issue: "Stockfish not found"
**Solution:** 
- Verify Stockfish is installed: `which stockfish`
- Ensure it's in your PATH
- Try full path in `server/src/engine.ts`

### Issue: "Port already in use"
**Solution:**
- Change ports in `server/src/index.ts` and `client/vite.config.ts`
- Or kill existing process: `lsof -i :3000` / `lsof -i :3001`

### Issue: "Cannot find module"
**Solution:**
- Delete `node_modules`: `rm -rf node_modules server/node_modules client/node_modules`
- Reinstall: `npm install && cd server && npm install && cd ../client && npm install`

## Roadmap

- [ ] Full chess rules (castling, en passant, promotion)
- [ ] Game analysis with engine evaluation
- [ ] Multiplayer support
- [ ] Game replay and PGN export
- [ ] Opening book
- [ ] ELO rating system
- [ ] Tournament mode
- [ ] Mobile responsive optimization
- [ ] Dark mode
- [ ] Sound effects

## Contributing

Contributions welcome! Areas to help:
- Bug fixes
- New fairy pieces
- Enhanced AI integration
- UI/UX improvements
- Documentation
- Testing

## License

MIT License - Open for personal and commercial use

## Resources

- [Stockfish Chess Engine](https://stockfishchess.org/)
- [Fairy Chess Wikipedia](https://en.wikipedia.org/wiki/Fairy_chess_piece)
- [React Documentation](https://react.dev/)
- [Express.js Guide](https://expressjs.com/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## Support

- Check [QUICKSTART.md](QUICKSTART.md) for setup issues
- Review [Troubleshooting](#troubleshooting) section
- Open GitHub issues for bugs

---

Made with ♟️ and ❤️ for chess enthusiasts and fairy chess lovers