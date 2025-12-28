# Backend API Documentation

This document describes the backend API endpoints required for the ELIFLET game.

## Base URL

All API endpoints are prefixed with `/api` (configurable via `VITE_API_BASE_URL`).

## Authentication

Currently, authentication is optional. If you implement authentication, use Bearer tokens:

```
Authorization: Bearer <token>
```

## Game Sessions API

### List Game Sessions

**GET** `/game-sessions`

Query Parameters:
- `sort` (optional): Sort field, e.g., `-updated_date` for descending
- `limit` (optional): Maximum number of results (default: 50)

Response:
```json
{
  "data": [
    {
      "id": "string",
      "current_stage": 1,
      "fear_level": 50,
      "evidence_collected": [...],
      "characters_met": [],
      "game_completed": false,
      "mechanics_unlocked": [],
      "created_date": "ISO 8601",
      "updated_date": "ISO 8601"
    }
  ]
}
```

### Get Game Session

**GET** `/game-sessions/:id`

Response:
```json
{
  "data": {
    "id": "string",
    "current_stage": 1,
    "fear_level": 50,
    "evidence_collected": [...],
    "characters_met": [],
    "game_completed": false,
    "mechanics_unlocked": [],
    "created_date": "ISO 8601",
    "updated_date": "ISO 8601"
  }
}
```

### Create Game Session

**POST** `/game-sessions`

Request Body:
```json
{
  "current_stage": 1,
  "fear_level": 50,
  "evidence_collected": [
    {
      "id": "string",
      "title": "string",
      "content": "string",
      "trust_level": "public|journalistic|inference",
      "source": "string",
      "pinned": false,
      "stage_unlocked": 1
    }
  ],
  "characters_met": [],
  "game_completed": false,
  "dialogue_history": [],
  "current_theory": null,
  "ending_reached": null,
  "mechanics_unlocked": [],
  "name": "string"
}
```

Response:
```json
{
  "data": {
    "id": "string",
    ...request body fields,
    "created_date": "ISO 8601",
    "updated_date": "ISO 8601"
  }
}
```

### Update Game Session

**PUT** `/game-sessions/:id`

Request Body: Same as Create, but all fields optional.

### Delete Game Session

**DELETE** `/game-sessions/:id`

Response: 204 No Content

## LLM API

### Invoke LLM

**POST** `/llm/invoke`

Request Body:
```json
{
  "prompt": "string - The full prompt including game state and player command",
  "response_json_schema": {
    "type": "object",
    "properties": {
      "narration": { "type": "string" },
      "dialogue": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "speaker": { "type": "string" },
            "text": { "type": "string" }
          }
        }
      },
      "evidence": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "id": { "type": "string" },
            "title": { "type": "string" },
            "content": { "type": "string" },
            "trust_level": { "type": "string" },
            "source": { "type": "string" }
          }
        }
      },
      "fear_change": { "type": "number" },
      "stage_change": { "type": "number" },
      "mechanic_unlocked": { "type": "string" },
      "suggestions": {
        "type": "array",
        "items": { "type": "string" }
      },
      "relationship_changes": {
        "type": "object",
        "properties": {
          "character": { "type": "string" },
          "trust_change": { "type": "number" },
          "hostility_change": { "type": "number" },
          "fear_change": { "type": "number" }
        }
      }
    }
  },
  "temperature": 0.7,
  "max_tokens": 2000
}
```

Response:
```json
{
  "narration": "string",
  "dialogue": [
    {
      "speaker": "string",
      "text": "string"
    }
  ],
  "evidence": [
    {
      "id": "string",
      "title": "string",
      "content": "string",
      "trust_level": "public|journalistic|inference",
      "source": "string"
    }
  ],
  "fear_change": 0,
  "stage_change": 0,
  "mechanic_unlocked": null,
  "suggestions": ["string"],
  "relationship_changes": {
    "character": "string",
    "trust_change": 0,
    "hostility_change": 0,
    "fear_change": 0
  }
}
```

## Error Responses

All errors should follow this format:

```json
{
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "status": 400
  }
}
```

Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `204` - No Content (for DELETE)
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Internal Server Error

## Implementation Notes

1. **LLM Integration**: The backend should integrate with an LLM provider (OpenAI, Anthropic, etc.) and handle the structured JSON response according to the schema.

2. **Game Session Storage**: Use a database (PostgreSQL, MongoDB, etc.) to persist game sessions.

3. **CORS**: Ensure CORS is properly configured to allow requests from your frontend domain.

4. **Rate Limiting**: Consider implementing rate limiting for LLM endpoints to prevent abuse.

5. **Error Handling**: Always return meaningful error messages to help with debugging.

## Example Backend Implementation

### Node.js/Express Example

```javascript
// POST /api/llm/invoke
app.post('/api/llm/invoke', async (req, res) => {
  try {
    const { prompt, response_json_schema } = req.body;
    
    // Call your LLM provider
    const response = await callLLM({
      prompt,
      schema: response_json_schema,
    });
    
    res.json(response);
  } catch (error) {
    res.status(500).json({
      error: {
        message: error.message,
        code: 'LLM_ERROR',
        status: 500
      }
    });
  }
});
```

### Python/FastAPI Example

```python
@app.post("/api/llm/invoke")
async def invoke_llm(request: LLMRequest):
    try:
        response = await call_llm(
            prompt=request.prompt,
            schema=request.response_json_schema
        )
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

