/**
 * Production Backend Server for ELIFLET
 * 
 * This backend integrates with real LLM providers for game dialogue generation.
 * 
 * Setup:
 * 1. Install dependencies: npm install express cors openai (or anthropic, etc.)
 * 2. Set environment variable: OPENAI_API_KEY=your-key-here
 * 3. Run: npm run backend:prod
 * 
 * Or use the mock server for testing: npm run backend
 */

import express from 'express';
import cors from 'cors';

// Load environment variables from .env file (if dotenv is installed)
// If dotenv is not installed, you can set environment variables directly
// or install it with: npm install dotenv
let dotenvLoaded = false;
try {
  const dotenv = (await import('dotenv')).default;
  dotenv.config();
  dotenvLoaded = true;
  console.log('✅ Loaded environment variables from .env file');
} catch (e) {
  // dotenv not installed - will use system environment variables
  console.log('ℹ️  Note: dotenv not installed. Using system environment variables.');
  console.log('   Install with: npm install dotenv');
}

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
    
    // In production, specify your frontend domain
    // if (origin === 'https://yourdomain.com') {
    //   return callback(null, true);
    // }
    
    console.log('CORS blocked origin:', origin);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-LLM-API-Key']
}));

// Parse JSON bodies - must be before routes
// Express 5 might need explicit JSON parser
app.use(express.json({ 
  limit: '10mb',
  type: 'application/json'
}));
app.use(express.urlencoded({ 
  extended: true,
  limit: '10mb'
}));

// Log all requests for debugging (AFTER body parsing)
app.use((req, res, next) => {
  if (req.path === '/api/llm/invoke' && req.method === 'POST') {
    console.log('📥 Request received:', {
      method: req.method,
      path: req.path,
      contentType: req.headers['content-type'],
      hasBody: !!req.body,
      bodyKeys: req.body ? Object.keys(req.body) : [],
      bodyType: typeof req.body,
      contentLength: req.headers['content-length']
    });
    
    // If body is still undefined, log raw request info
    if (!req.body) {
      console.error('⚠️  Body is undefined after parsing');
      console.error('   Content-Type:', req.headers['content-type']);
      console.error('   Method:', req.method);
    }
  }
  next();
});

// Game Sessions API (in-memory storage - replace with database in production)
const gameSessions = [];

app.get('/api/game-sessions', (req, res) => {
  const { sort = '-updated_date', limit = 50 } = req.query;
  let sessions = [...gameSessions];
  
  // Simple sorting
  if (sort.startsWith('-')) {
    const field = sort.slice(1);
    sessions.sort((a, b) => {
      const aVal = a[field] || '';
      const bVal = b[field] || '';
      return bVal.localeCompare(aVal);
    });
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

// LLM Integration - REAL AI ENDPOINT
app.post('/api/llm/invoke', async (req, res) => {
  try {
    // Check if body is parsed correctly
    if (!req.body) {
      console.error('❌ Request body is undefined');
      console.error('   Headers:', req.headers);
      console.error('   Content-Type:', req.headers['content-type']);
      return res.status(400).json({
        error: {
          message: 'Request body is missing or not parsed correctly',
          code: 'MISSING_BODY',
          status: 400
        }
      });
    }
    
    const { prompt, response_json_schema, temperature = 0.7, max_tokens = 2000 } = req.body;
    
    if (!prompt) {
      console.error('❌ Prompt is missing from request body');
      console.error('   Request body:', req.body);
      return res.status(400).json({
        error: {
          message: 'Prompt is required in request body',
          code: 'MISSING_PROMPT',
          status: 400
        }
      });
    }
    
    console.log('Received LLM request:', { 
      promptLength: prompt?.length, 
      hasSchema: !!response_json_schema 
    });
    
    // Check if any API key is configured
    const hasApiKey = process.env.OPENAI_API_KEY || 
                     process.env.ANTHROPIC_API_KEY || 
                     process.env.REPLICATE_API_TOKEN ||
                     process.env.HUGGINGFACE_API_KEY ||
                     process.env.GOOGLE_API_KEY ||
                     process.env.GROQ_API_KEY;
    
    if (!hasApiKey) {
      console.warn('⚠️  No LLM API key found. Using mock response.');
      return res.json({
        narration: '⚠️ Backend is running but no LLM API key configured.',
        dialogue: [{
          speaker: 'System',
          text: 'Set an API key (REPLICATE_API_TOKEN, HUGGINGFACE_API_KEY, GOOGLE_API_KEY, GROQ_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY) to enable AI responses.'
        }],
        evidence: [],
        fear_change: 0,
        stage_change: 0,
        suggestions: []
      });
    }
    
    // Groq (FREE tier, very fast!) - CHECK FIRST!
    if (process.env.GROQ_API_KEY) {
      try {
        console.log('🚀 Calling Groq API...');
        const groqModule = await import('groq-sdk');
        const Groq = groqModule.default || groqModule.Groq;
        
        if (!Groq) {
          throw new Error('Groq SDK not found. Run: npm install groq-sdk');
        }
        
        const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
        
        const completion = await groq.chat.completions.create({
          messages: [{ role: 'user', content: prompt }],
          model: process.env.GROQ_MODEL || 'llama-3.1-70b-versatile',
          temperature: temperature,
          max_tokens: max_tokens,
          response_format: { type: 'json_object' }
        });
        
        const content = completion.choices[0]?.message?.content;
        if (!content) {
          throw new Error('No content in Groq response');
        }
        
        const result = JSON.parse(content);
        console.log('✅ Groq API response received');
        return res.json(result);
      } catch (groqError) {
        console.error('❌ Groq API Error:', groqError.message);
        throw groqError;
      }
    }
    
    // OpenAI Integration
    if (process.env.OPENAI_API_KEY) {
      const { default: OpenAI } = await import('openai');
      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      
      const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature,
        max_tokens,
        response_format: { type: 'json_object' }
      });
      
      const result = JSON.parse(response.choices[0].message.content);
      return res.json(result);
    }
    
    // Anthropic Integration (alternative)
    if (process.env.ANTHROPIC_API_KEY) {
      const { default: Anthropic } = await import('@anthropic-ai/sdk');
      const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
      
      const message = await anthropic.messages.create({
        model: process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022',
        max_tokens: max_tokens,
        temperature,
        system: 'You are a JSON API. Always respond with valid JSON matching the requested schema.',
        messages: [{ role: 'user', content: prompt }]
      });
      
      const content = message.content[0].text;
      const result = JSON.parse(content);
      return res.json(result);
    }
    
    // Replicate Integration (FREE/LOW-COST option!)
    if (process.env.REPLICATE_API_TOKEN) {
      const Replicate = (await import('replicate')).default;
      const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });
      
      // Use a good open-source model like Llama 3 or Mistral
      const model = process.env.REPLICATE_MODEL || 'meta/meta-llama-3-70b-instruct';
      
      const output = await replicate.run(model, {
        input: {
          prompt: prompt,
          temperature: temperature,
          max_new_tokens: max_tokens,
          system_prompt: 'You are a JSON API. Always respond with valid JSON matching the requested schema. Return only JSON, no markdown formatting.'
        }
      });
      
      // Replicate returns an array of strings, join them
      const responseText = Array.isArray(output) ? output.join('') : output;
      const result = JSON.parse(responseText);
      return res.json(result);
    }
    
    // Hugging Face Inference API (FREE tier available!)
    if (process.env.HUGGINGFACE_API_KEY) {
      const model = process.env.HUGGINGFACE_MODEL || 'mistralai/Mistral-7B-Instruct-v0.2';
      const response = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            temperature: temperature,
            max_new_tokens: max_tokens,
            return_full_text: false
          }
        })
      });
      
      const data = await response.json();
      // Hugging Face returns array, get first result
      const text = Array.isArray(data) ? data[0].generated_text : data.generated_text;
      const result = JSON.parse(text);
      return res.json(result);
    }
    
    // Google Gemini (FREE tier with $300 credits!)
    if (process.env.GOOGLE_API_KEY) {
      const { GoogleGenerativeAI } = await import('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
      const model = genAI.getGenerativeModel({ 
        model: process.env.GOOGLE_MODEL || 'gemini-pro' 
      });
      
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: temperature,
          maxOutputTokens: max_tokens,
        }
      });
      
      const response = result.response;
      const text = response.text();
      const parsed = JSON.parse(text);
      return res.json(parsed);
    }
    
  } catch (error) {
    console.error('LLM Error:', error);
    
    // Return a helpful error response
    res.status(500).json({
      error: {
        message: error.message || 'LLM request failed',
        code: 'LLM_ERROR',
        status: 500,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📡 LLM endpoint: http://localhost:${PORT}/api/llm/invoke`);
  
  // Show which API is configured
  if (process.env.REPLICATE_API_TOKEN) {
    console.log(`✅ Replicate API configured (FREE/LOW-COST)`);
  } else if (process.env.GROQ_API_KEY) {
    console.log(`✅ Groq API configured (FREE tier available)`);
  } else if (process.env.HUGGINGFACE_API_KEY) {
    console.log(`✅ Hugging Face API configured (FREE tier available)`);
  } else if (process.env.GOOGLE_API_KEY) {
    console.log(`✅ Google Gemini API configured (FREE $300 credits)`);
  } else if (process.env.OPENAI_API_KEY) {
    console.log(`✅ OpenAI API key configured`);
  } else if (process.env.ANTHROPIC_API_KEY) {
    console.log(`✅ Anthropic API key configured`);
  } else {
    console.log(`⚠️  No LLM API key found - using mock responses`);
    console.log(`   FREE options: REPLICATE_API_TOKEN, GROQ_API_KEY, HUGGINGFACE_API_KEY, or GOOGLE_API_KEY`);
    console.log(`   Paid options: OPENAI_API_KEY or ANTHROPIC_API_KEY`);
  }
  
  console.log('');
});

