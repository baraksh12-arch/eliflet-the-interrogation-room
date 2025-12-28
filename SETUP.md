# Setup Guide

This guide will help you set up the ELIFLET game for development and production.

## Quick Start

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set:
   - `VITE_API_BASE_URL` - Your backend API URL (e.g., `http://localhost:3000/api`)
   - `VITE_LLM_API_KEY` - Optional, if your backend requires it

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Open Browser**
   Navigate to `http://localhost:5173`

## Backend Setup

Before the game can function fully, you need to set up a backend API. See `BACKEND_API.md` for detailed API specifications.

### Minimum Backend Requirements

1. **Game Sessions API** - For save/load functionality
2. **LLM API** - For game dialogue generation

### Quick Backend Example (Node.js/Express)

```javascript
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// Game Sessions
app.get('/api/game-sessions', async (req, res) => {
  // Implement list games
  res.json({ data: [] });
});

app.post('/api/game-sessions', async (req, res) => {
  // Implement create game
  res.json({ data: { id: '1', ...req.body } });
});

// LLM Integration
app.post('/api/llm/invoke', async (req, res) => {
  const { prompt, response_json_schema } = req.body;
  
  // Call your LLM provider (OpenAI, Anthropic, etc.)
  const response = await callLLM({ prompt, schema: response_json_schema });
  
  res.json(response);
});

app.listen(3000, () => {
  console.log('Backend running on http://localhost:3000');
});
```

## Production Build

1. **Build the Application**
   ```bash
   npm run build
   ```

2. **Preview Production Build**
   ```bash
   npm run preview
   ```

3. **Deploy**
   - The `dist` folder contains the production build
   - Deploy to your hosting service (Vercel, Netlify, etc.)
   - Ensure environment variables are set in your hosting platform

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | Yes | `http://localhost:3000/api` |
| `VITE_LLM_API_KEY` | LLM API key (if needed) | No | - |
| `VITE_APP_ENV` | Environment (development/production) | No | `development` |

## Troubleshooting

### CORS Errors

If you see CORS errors, ensure your backend has CORS enabled:

```javascript
app.use(cors({
  origin: 'http://localhost:5173', // Your frontend URL
  credentials: true
}));
```

### API Connection Errors

1. Check that `VITE_API_BASE_URL` is set correctly
2. Verify your backend is running
3. Check browser console for detailed error messages

### LLM Not Responding

1. Verify your backend LLM endpoint is working
2. Check that the response format matches the expected schema
3. Review backend logs for errors

## Development Tips

- Use browser DevTools to inspect API requests
- Check Network tab for failed requests
- Review console for error messages
- Use React DevTools for component debugging

## Next Steps

- Set up your backend API (see `BACKEND_API.md`)
- Configure authentication if needed
- Set up error tracking (Sentry, etc.)
- Configure analytics
- Set up CI/CD pipeline

