# Groq Setup - Quick Start

## ✅ Step 1: Install Groq SDK

Run this in your terminal:
```bash
npm install groq-sdk
```

## ✅ Step 2: Add API Key to .env

Create or edit `.env` file in the project root and add:

```
VITE_API_BASE_URL=http://localhost:3000/api
GROQ_API_KEY=cwBPAVyVBQVFWGdyb3FYW5WIoTEftFXPeg8N0Lg7wPFm
```

**Important**: Make sure `.env` is in the project root (same folder as `package.json`)

## ✅ Step 3: Start the Backend

```bash
npm run backend:prod
```

You should see:
```
🚀 Backend server running on http://localhost:3000
📡 LLM endpoint: http://localhost:3000/api/llm/invoke
✅ Groq API configured (FREE tier available)
```

## ✅ Step 4: Test It!

1. Keep the backend running (Terminal 1)
2. Start frontend in another terminal: `npm run dev` (Terminal 2)
3. Open the game in your browser
4. Try typing a command - you should get real AI responses!

## Troubleshooting

### "Module not found: groq-sdk"
- Run: `npm install groq-sdk`
- Make sure you're in the project root directory

### "No LLM API key found"
- Check that `.env` file exists in project root
- Verify `GROQ_API_KEY=...` is in the file (no quotes needed)
- Restart backend after adding the key

### API key not working
- Make sure there are no extra spaces around the `=` sign
- Verify the key starts with the correct prefix
- Check Groq dashboard: https://console.groq.com

## Optional: Custom Model

You can use a different Groq model by adding to `.env`:
```
GROQ_MODEL=llama-3.1-70b-versatile
# or
GROQ_MODEL=mixtral-8x7b-32768
```

## You're All Set! 🎉

Your game should now use Groq's free AI API for dialogue generation!

