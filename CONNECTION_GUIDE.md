# Connection Guide - Fixing "Connection Broken" Error

## The Problem

When you see the error message **"משהו השתבש בתקשורת. נסה שוב."** (Something went wrong in communication), it means the frontend app cannot connect to the backend API server.

## Where the App Expects the AI Engine

The app expects a **backend API server** running at:
- **Default URL**: `http://localhost:3000/api`
- **Configurable via**: `VITE_API_BASE_URL` environment variable

The backend must provide this endpoint:
- **POST** `/api/llm/invoke` - For AI dialogue generation

## Quick Setup (3 Steps)

### Step 1: Create Environment File

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Or manually create `.env` with:
```
VITE_API_BASE_URL=http://localhost:3000/api
```

### Step 2: Set Up Backend Server

You have two options:

#### Option A: Use the Example Backend (Quick Test)

1. Install backend dependencies:
   ```bash
   npm install express cors
   ```

2. Run the example backend:
   ```bash
   node backend-example.js
   ```

   This will start a mock server on port 3000. The chat will work but return mock responses.

#### Option B: Set Up Real Backend (Production)

You need to create a backend that:
1. Runs on port 3000 (or update `VITE_API_BASE_URL`)
2. Has CORS enabled for `http://localhost:5173`
3. Implements the `/api/llm/invoke` endpoint
4. Connects to a real LLM provider (OpenAI, Anthropic, etc.)

See `BACKEND_API.md` for the full API specification.

**Example with OpenAI:**
```javascript
const OpenAI = require('openai');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post('/api/llm/invoke', async (req, res) => {
  const { prompt, response_json_schema } = req.body;
  
  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    response_format: { type: 'json_object' }
  });
  
  const result = JSON.parse(response.choices[0].message.content);
  res.json(result);
});
```

### Step 3: Start Both Servers

**Terminal 1 - Backend:**
```bash
node backend-example.js
# Should see: "Backend server running on http://localhost:3000"
```

**Terminal 2 - Frontend:**
```bash
npm run dev
# Should see: "Local: http://localhost:5173"
```

## Verify Connection

1. Open browser DevTools (F12)
2. Go to Network tab
3. Try typing a command in the game
4. Look for a request to `/api/llm/invoke`
5. Check if it succeeds (200) or fails (error)

## Common Issues

### Issue: "Failed to fetch" or CORS error

**Solution:** Make sure your backend has CORS enabled:
```javascript
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

### Issue: "Connection refused"

**Solution:** 
- Check if backend is running: `curl http://localhost:3000/api/llm/invoke`
- Verify `VITE_API_BASE_URL` in `.env` matches your backend URL
- Restart the frontend dev server after changing `.env`

### Issue: Backend running but wrong port

**Solution:** Update `.env`:
```
VITE_API_BASE_URL=http://localhost:YOUR_PORT/api
```

### Issue: LLM endpoint returns wrong format

**Solution:** Check `BACKEND_API.md` for the exact response format expected. The response must match the JSON schema.

## Do You Need to Connect Manually?

**No!** The app connects automatically when:
1. ✅ Backend server is running
2. ✅ `VITE_API_BASE_URL` is correctly set
3. ✅ CORS is properly configured

The connection happens automatically when you submit a command in the game.

## Next Steps

1. ✅ Set up `.env` file
2. ✅ Start backend server
3. ✅ Start frontend dev server
4. ✅ Test the connection
5. 🔄 Integrate real LLM provider (OpenAI, Anthropic, etc.)

## Need Help?

- Check browser console for detailed error messages
- Check backend server logs
- Verify network requests in DevTools Network tab
- See `BACKEND_API.md` for API specifications
- See `SETUP.md` for general setup instructions

