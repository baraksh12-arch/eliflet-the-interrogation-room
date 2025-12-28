# ⚠️ IMPORTANT: Restart Your Backend!

## The Problem

You're seeing CORS errors and Groq not being used because:
1. **The backend hasn't been restarted** with the new CORS configuration
2. **The backend might not be reading your `.env` file** (if dotenv isn't installed)

## Quick Fix

### Step 1: Stop the Current Backend
Press `Ctrl+C` in the terminal where the backend is running

### Step 2: Make Sure You Have `.env` File
Create/check `.env` in project root:
```
VITE_API_BASE_URL=http://localhost:3000/api
GROQ_API_KEY=cwBPAVyVBQVFWGdyb3FYW5WIoTEftFXPeg8N0Lg7wPFm
```

### Step 3: Install Missing Packages
```bash
npm install dotenv groq-sdk
```

### Step 4: Restart Backend
```bash
npm run backend:prod
```

You should see:
```
✅ Loaded environment variables from .env file
✅ Groq API configured (FREE tier available)
🚀 Backend server running on http://localhost:3000
```

### Step 5: Test
Try the game again - you should see:
- No CORS errors
- Groq API being used (check backend terminal for "🚀 Using Groq API...")

## Why Groq Wasn't Being Used

The code was checking APIs in this order:
1. OpenAI (first)
2. Anthropic
3. Replicate
4. Hugging Face
5. Google
6. **Groq (last!)**

I've now moved Groq to be checked **FIRST** so it will be used if you have the API key set.

## Still Having Issues?

Check the backend terminal output - it will show:
- Which API keys it found
- Which API it's trying to use
- Any errors that occur

