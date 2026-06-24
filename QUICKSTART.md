# Quick Start Guide

## Installation

### 1. Install dependencies
```bash
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```

### 2. Install Stockfish
**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install stockfish
```

**macOS:**
```bash
brew install stockfish
```

**Windows:**
Download from https://stockfishchess.org/download/

### 3. Start the application
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## First Game

1. Open http://localhost:3000 in your browser
2. Select a board type
3. Choose difficulty (1-5)
4. Click "Start Game"
5. Click on pieces to move them (legal moves are highlighted)
6. AI will respond automatically

## Troubleshooting

### Stockfish not found
If you get "Stockfish not found" error:
- Make sure Stockfish is installed and in your PATH
- Try: `which stockfish` or `where stockfish`
- For manual install, add stockfish to PATH or modify engine.ts

### Port already in use
If ports 3000 or 3001 are in use:
- Edit `client/vite.config.ts` to change client port
- Edit `server/src/index.ts` to change server port
- Update `client/vite.config.ts` proxy configuration

### Build errors
- Delete `node_modules` folders and reinstall
- Clear `.next` and `dist` folders
- Run `npm install` again

## Development

### Server only
```bash
cd server
npm run dev
```

### Client only
```bash
cd client
npm run dev
```

### Build for production
```bash
npm run build
npm run server:build
npm run client:build
```

## Project Structure

```
├── server/              # Backend (Node.js + Express)
│   └── src/
│       ├── index.ts     # Main server
│       ├── game.ts      # Game logic
│       ├── engine.ts    # Stockfish integration
│       └── pieces.ts    # Board configurations
└── client/              # Frontend (React)
    └── src/
        ├── components/  # React components
        ├── api/         # API client
        └── App.tsx      # Main app
```

## Next Steps

1. Try different board types
2. Challenge different difficulty levels
3. Read about fairy chess pieces
4. Customize board setups
5. Contribute improvements

Happy playing! ♟️
