# How to Start the Backend Server

## The Problem
You're seeing `ERR_CONNECTION_REFUSED` because the backend server is not running.

## Quick Fix (3 Steps)

### Step 1: Create `.env` file (if you haven't already)

Create a file named `.env` in the project root:
```
VITE_API_BASE_URL=http://localhost:3000/api
```

### Step 2: Start the Backend Server

Open a **new terminal window** and run:

```bash
cd "/Volumes/D/APP DEV/eliflet-the-interrogation-room-1a57fe28"
npm run backend
```

Or directly:
```bash
node backend-example.js
```

You should see:
```
🚀 Backend server running on http://localhost:3000
📡 LLM endpoint: http://localhost:3000/api/llm/invoke
```

### Step 3: Keep Both Servers Running

You need **TWO terminal windows**:

**Terminal 1 - Backend:**
```bash
npm run backend
```
Keep this running! Don't close it.

**Terminal 2 - Frontend:**
```bash
npm run dev
```

## Verify It's Working

1. Make sure backend terminal shows: `🚀 Backend server running on http://localhost:3000`
2. Try typing a command in the game
3. Check the backend terminal - you should see: `Received LLM request: ...`
4. The game should respond (with mock data for now)

## Troubleshooting

### Still getting connection refused?
- ✅ Check backend terminal is running and shows the success message
- ✅ Make sure `.env` file exists with `VITE_API_BASE_URL=http://localhost:3000/api`
- ✅ Restart frontend after creating `.env` file
- ✅ Check no other app is using port 3000

### Port 3000 already in use?
Change the port in `backend-example.js`:
```javascript
const PORT = process.env.PORT || 3001; // Change to 3001
```

And update `.env`:
```
VITE_API_BASE_URL=http://localhost:3001/api
```

## Next Steps

Once the connection works, you'll see mock responses. To use real AI:
1. Get an API key from OpenAI, Anthropic, or another LLM provider
2. Update `backend-example.js` to call the real LLM (see comments in the file)
3. Replace the mock response with actual LLM calls

