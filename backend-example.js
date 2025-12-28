/**
 * Simple Backend Server Example for ELIFLET
 * 
 * This is a minimal example showing how to set up the backend API.
 * You'll need to integrate with an actual LLM provider (OpenAI, Anthropic, etc.)
 * 
 * To run:
 * 1. npm install express cors
 * 2. npm run backend
 * 3. Make sure it runs on port 3000 (or update VITE_API_BASE_URL)
 */

import express from 'express';
import cors from 'cors';
const app = express();

// Enable CORS for your frontend - Allow all localhost ports in development
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      return callback(null, true);
    }
    
    // In development, allow ALL localhost origins (any port)
    if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
      return callback(null, true);
    }
    
    // In production, you'd want to specify exact origins
    console.log('CORS blocked origin:', origin);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-LLM-API-Key']
}));

app.use(express.json());

// Game Sessions API (minimal implementation)
const gameSessions = [];

app.get('/api/game-sessions', (req, res) => {
  const { sort = '-updated_date', limit = 50 } = req.query;
  let sessions = [...gameSessions];
  
  // Simple sorting
  if (sort.startsWith('-')) {
    const field = sort.slice(1);
    sessions.sort((a, b) => (b[field] || 0) - (a[field] || 0));
  }
  
  res.json({ data: sessions.slice(0, parseInt(limit)) });
});

app.get('/api/game-sessions/:id', (req, res) => {
  const session = gameSessions.find(s => s.id === req.params.id);
  if (!session) {
    return res.status(404).json({ error: { message: 'Game session not found', status: 404 } });
  }
  res.json({ data: session });
});

app.post('/api/game-sessions', (req, res) => {
  const session = {
    id: Date.now().toString(),
    ...req.body,
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString()
  };
  gameSessions.push(session);
  res.json({ data: session });
});

app.put('/api/game-sessions/:id', (req, res) => {
  const index = gameSessions.findIndex(s => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: { message: 'Game session not found', status: 404 } });
  }
  gameSessions[index] = {
    ...gameSessions[index],
    ...req.body,
    updated_date: new Date().toISOString()
  };
  res.json({ data: gameSessions[index] });
});

app.delete('/api/game-sessions/:id', (req, res) => {
  const index = gameSessions.findIndex(s => s.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: { message: 'Game session not found', status: 404 } });
  }
  gameSessions.splice(index, 1);
  res.status(204).send();
});

// LLM Integration - THIS IS THE KEY ENDPOINT
app.post('/api/llm/invoke', async (req, res) => {
  try {
    const { prompt, response_json_schema, temperature = 0.7, max_tokens = 2000 } = req.body;
    
    console.log('Received LLM request:', { 
      promptLength: prompt?.length, 
      hasSchema: !!response_json_schema 
    });
    
    // TODO: Replace this with actual LLM provider call
    // Example with OpenAI:
    /*
    import OpenAI from 'openai';
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature,
      max_tokens,
      response_format: { type: 'json_object' }
    });
    
    const result = JSON.parse(response.choices[0].message.content);
    return res.json(result);
    */
    
    // TEMPORARY MOCK RESPONSE - Replace with real LLM call
    // This is just for testing the connection
    const mockResponse = {
      narration: 'החיבור עובד! עכשיו תחבר את ה-LLM האמיתי.',
      dialogue: [
        {
          speaker: 'אליפלט',
          text: 'אני רואה שהחיבור עובד. עכשיו צריך לחבר את מנוע ה-AI האמיתי.'
        }
      ],
      evidence: [],
      fear_change: 0,
      stage_change: 0,
      suggestions: ['נסה לשאול שאלה', 'בדוק את הראיות']
    };
    
    res.json(mockResponse);
    
  } catch (error) {
    console.error('LLM Error:', error);
    res.status(500).json({
      error: {
        message: error.message || 'LLM request failed',
        code: 'LLM_ERROR',
        status: 500
      }
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📡 LLM endpoint: http://localhost:${PORT}/api/llm/invoke`);
  console.log(`\n⚠️  NOTE: This is a mock server. You need to integrate a real LLM provider.`);
  console.log(`   See BACKEND_API.md for details.\n`);
});

