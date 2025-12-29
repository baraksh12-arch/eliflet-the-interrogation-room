# ELIFLET - חדר החקירות

A narrative investigation game built with React and Vite. Players take on the role of an investigator interrogating Eliflet, who claims to be afraid of someone. The game features dynamic dialogue, evidence collection, relationship management, and multiple endings.

## Features

- **Text-based Investigation**: Interactive dialogue system with Hebrew language support
- **Dynamic AI Responses**: LLM-powered narrative engine that responds to player choices
- **Evidence System**: Collect, compare, and analyze evidence throughout the investigation
- **Relationship Management**: Track trust, hostility, and fear levels with different characters
- **Save/Load System**: Save your progress and continue later
- **Multiple Stages**: 8 distinct stages of investigation
- **Theory Board**: Build and test theories about the mystery

## Tech Stack

- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router v7
- **Animations**: Framer Motion
- **Language**: Hebrew (RTL support)

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd eliflet-the-interrogation-room
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and configure:
- `VITE_API_BASE_URL`: Your backend API URL (default: `http://localhost:3000/api`)
- `VITE_LLM_API_KEY`: Your LLM API key (if required by your backend)

4. Start the development server:
```bash
npm run dev
```

5. Open your browser to `http://localhost:5173`

## Building for Production

```bash
npm run build
```

The production build will be in the `dist` directory.

## Backend API Requirements

This application requires a backend API with the following endpoints:

### Game Sessions

- `GET /api/game-sessions?sort=-updated_date&limit=50` - List saved games
- `GET /api/game-sessions/:id` - Get a specific game session
- `POST /api/game-sessions` - Create a new game session
- `PUT /api/game-sessions/:id` - Update a game session
- `DELETE /api/game-sessions/:id` - Delete a game session

### LLM Integration

- `POST /api/llm/invoke` - Invoke LLM for game dialogue

Request body:
```json
{
  "prompt": "string",
  "response_json_schema": {
    "type": "object",
    "properties": { ... }
  }
}
```

Response:
```json
{
  "narration": "string",
  "dialogue": [{"speaker": "string", "text": "string"}],
  "evidence": [...],
  "fear_change": 0,
  "stage_change": 0,
  "relationship_changes": {...}
}
```

## Project Structure

```
src/
├── api/              # API client and services
│   ├── client.js     # HTTP client
│   ├── gameSession.js # Game session API
│   ├── llm.js        # LLM API
│   └── index.js      # API exports
├── components/       # React components
│   ├── game/         # Game-specific components
│   └── ui/           # Reusable UI components
├── config/           # Configuration files
│   └── env.js        # Environment variables
├── pages/            # Page components
├── hooks/            # Custom React hooks
├── lib/              # Utility libraries
└── utils/            # Utility functions
```

## Development

### Code Style

- ESLint is configured for code quality
- Use functional components with hooks
- Follow React best practices

### Adding New Features

1. Create components in `src/components/`
2. Add API endpoints in `src/api/`
3. Update routing in `src/pages/index.jsx` if needed

## License

[Your License Here]

## Support

For issues and questions, please open an issue on the repository.
# eliflet-the-interrogation-room
