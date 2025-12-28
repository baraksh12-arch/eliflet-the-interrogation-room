# Quick Fix - Install Missing Package

The backend needs `dotenv` to load your `.env` file. 

## Install it:

Run this in your terminal:
```bash
npm install dotenv
```

Then restart the backend:
```bash
npm run backend:prod
```

## Alternative: Set Environment Variables Directly

If you can't install dotenv right now, you can set the environment variable directly when starting the backend:

```bash
GROQ_API_KEY=cwBPAVyVBQVFWGdyb3FYW5WIoTEftFXPeg8N0Lg7wPFm npm run backend:prod
```

Or on Windows:
```cmd
set GROQ_API_KEY=cwBPAVyVBQVFWGdyb3FYW5WIoTEftFXPeg8N0Lg7wPFm && npm run backend:prod
```

But it's easier to just install dotenv! 😊

