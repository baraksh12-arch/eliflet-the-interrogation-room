# Backend Setup Guide

## Current Status

You have **two backend options**:

1. **`backend-example.js`** - Mock server (returns fake data, good for testing)
2. **`backend.js`** - Production server (needs LLM API key, returns real AI responses)

## Quick Start

### Option 1: Mock Server (No API Key Needed)

```bash
npm run backend
```

This uses `backend-example.js` and returns mock responses. Good for testing the connection.

### Option 2: Real AI Backend (Requires API Key)

1. **Install additional dependencies:**
   ```bash
   npm install dotenv openai
   ```
   
   Or for Anthropic:
   ```bash
   npm install dotenv @anthropic-ai/sdk
   ```

2. **Create `.env` file** (if you haven't already):
   ```
   VITE_API_BASE_URL=http://localhost:3000/api
   OPENAI_API_KEY=your-openai-api-key-here
   ```
   
   Or for Anthropic:
   ```
   VITE_API_BASE_URL=http://localhost:3000/api
   ANTHROPIC_API_KEY=your-anthropic-api-key-here
   ```

3. **Start the production backend:**
   ```bash
   npm run backend:prod
   ```

## Getting API Keys

### OpenAI
1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Add to `.env`: `OPENAI_API_KEY=sk-...`

### Anthropic
1. Go to https://console.anthropic.com/
2. Create a new API key
3. Add to `.env`: `ANTHROPIC_API_KEY=sk-ant-...`

## Which Backend to Use?

- **Development/Testing**: Use `backend-example.js` (no API key needed)
- **Production/Real Game**: Use `backend.js` (requires API key)

## Environment Variables

### Frontend (`.env`)
```
VITE_API_BASE_URL=http://localhost:3000/api
```

### Backend (`.env` - same file)
```
OPENAI_API_KEY=your-key-here
# OR
ANTHROPIC_API_KEY=your-key-here

# Optional: Custom model
OPENAI_MODEL=gpt-4o-mini
ANTHROPIC_MODEL=claude-3-5-sonnet-20241022
```

## Running Both Servers

You need **TWO terminals**:

**Terminal 1 - Backend:**
```bash
npm run backend        # Mock server
# OR
npm run backend:prod   # Real AI server
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

## Troubleshooting

### "No LLM API key found"
- Make sure `.env` file exists in project root
- Check that `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` is set
- Restart the backend after adding the key

### "Module not found: openai"
- Run: `npm install openai`
- Or: `npm install @anthropic-ai/sdk`

### Still getting connection errors?
- Make sure backend is running (check terminal 1)
- Verify `VITE_API_BASE_URL` in `.env` matches backend port
- Check browser console for detailed errors

## Next Steps

1. ✅ Choose mock or real backend
2. ✅ Get API key (if using real backend)
3. ✅ Start backend server
4. ✅ Start frontend server
5. ✅ Test the game!

