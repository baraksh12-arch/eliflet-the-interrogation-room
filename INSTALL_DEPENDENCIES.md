# Install Missing Dependencies

The backend needs a few packages. Run these commands in your terminal:

```bash
npm install dotenv groq-sdk
```

Or install all at once:
```bash
npm install dotenv groq-sdk express cors
```

After installing, restart the backend:
```bash
npm run backend:prod
```

## What Each Package Does

- **dotenv** - Loads environment variables from `.env` file
- **groq-sdk** - Groq AI API client
- **express** - Web server framework (already installed)
- **cors** - CORS middleware (already installed)

## Quick Fix

If you can't install packages right now, the backend will try to work without `dotenv` by using system environment variables. But it's better to install it.

