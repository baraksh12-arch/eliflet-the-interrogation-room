# Free AI API Setup Guide

This guide shows you how to use **FREE or LOW-COST** AI APIs for your game!

## 🆓 Best Free Options

### 1. **Replicate** (Recommended - Very Cheap!)
- **Cost**: Pay-as-you-go, ~$0.0001 per second
- **Free**: No free tier, but extremely cheap
- **Models**: Access to Llama 3, Mistral, and many others
- **Setup**: 
  1. Sign up at https://replicate.com
  2. Get API token from https://replicate.com/account/api-tokens
  3. Add to `.env`: `REPLICATE_API_TOKEN=r8_...`

### 2. **Groq** (FREE Tier Available!)
- **Cost**: FREE tier with generous limits
- **Speed**: Very fast (uses specialized hardware)
- **Models**: Llama 3, Mixtral, etc.
- **Setup**:
  1. Sign up at https://console.groq.com
  2. Get API key
  3. Add to `.env`: `GROQ_API_KEY=cwBPAVyVBQVFWGdyb3FYW5WIoTEftFXPeg8N0Lg7wPFm`

### 3. **Hugging Face** (FREE Tier!)
- **Cost**: FREE tier available
- **Models**: Thousands of open-source models
- **Setup**:
  1. Sign up at https://huggingface.co
  2. Get token from https://huggingface.co/settings/tokens
  3. Add to `.env`: `HUGGINGFACE_API_KEY=hf_...`

### 4. **Google Gemini** (FREE $300 Credits!)
- **Cost**: $300 free credits for new users
- **Models**: Gemini Pro
- **Setup**:
  1. Go to https://makersuite.google.com/app/apikey
  2. Create API key
  3. Add to `.env`: `GOOGLE_API_KEY=...`

## Quick Setup

### Step 1: Choose Your Provider

Pick one of the free options above and sign up.

### Step 2: Install Dependencies

**For Replicate:**
```bash
npm install replicate
```

**For Groq:**
```bash
npm install groq-sdk
```

**For Hugging Face:**
```bash
# No extra package needed - uses fetch API
```

**For Google Gemini:**
```bash
npm install @google/generative-ai
```

### Step 3: Add API Key to `.env`

Create or update your `.env` file:

```bash
# Frontend config
VITE_API_BASE_URL=http://localhost:3000/api

# Choose ONE of these (recommended: REPLICATE_API_TOKEN or GROQ_API_KEY)
REPLICATE_API_TOKEN=r8_your_token_here
# OR
GROQ_API_KEY=gsk_your_key_here
# OR
HUGGINGFACE_API_KEY=hf_your_key_here
# OR
GOOGLE_API_KEY=your_key_here
```

### Step 4: Start Backend

```bash
npm run backend:prod
```

You should see:
```
✅ Replicate API configured (FREE/LOW-COST)
# or
✅ Groq API configured (FREE tier available)
```

## Cost Comparison

| Provider | Free Tier | Cost After Free |
|----------|-----------|-----------------|
| **Groq** | ✅ Yes | Very low |
| **Hugging Face** | ✅ Yes | Free tier limits |
| **Google Gemini** | ✅ $300 credits | Pay-as-you-go |
| **Replicate** | ❌ No | ~$0.0001/sec (very cheap) |
| OpenAI | ❌ No | ~$0.01-0.06 per request |
| Anthropic | ❌ No | ~$0.015-0.075 per request |

## Recommended: Start with Groq or Replicate

- **Groq**: Best for testing (free tier)
- **Replicate**: Best for production (very cheap, many models)

## Model Options

You can customize which model to use by setting environment variables:

```bash
# Replicate models
REPLICATE_MODEL=meta/meta-llama-3-70b-instruct
# or
REPLICATE_MODEL=mistralai/mistral-7b-instruct-v0.2

# Groq models
GROQ_MODEL=llama-3.1-70b-versatile
# or
GROQ_MODEL=mixtral-8x7b-32768

# Hugging Face models
HUGGINGFACE_MODEL=mistralai/Mistral-7B-Instruct-v0.2

# Google models
GOOGLE_MODEL=gemini-pro
```

## Testing

1. Start backend: `npm run backend:prod`
2. Start frontend: `npm run dev`
3. Try typing a command in the game
4. Check backend terminal for API calls

## Troubleshooting

### "Module not found: replicate"
```bash
npm install replicate
```

### "Module not found: groq-sdk"
```bash
npm install groq-sdk
```

### API key not working
- Check `.env` file exists in project root
- Verify API key is correct (no extra spaces)
- Restart backend after adding key
- Check provider's dashboard for API status

### Rate limits
- Groq: Check your free tier limits
- Hugging Face: May have queue for free tier
- Replicate: Very permissive, but check usage
- Google: $300 free credits should be plenty

## Next Steps

1. ✅ Sign up for a free API (recommend Groq or Replicate)
2. ✅ Install the package: `npm install groq-sdk` or `npm install replicate`
3. ✅ Add API key to `.env`
4. ✅ Start backend: `npm run backend:prod`
5. ✅ Test the game!

Enjoy your free AI-powered game! 🎮

