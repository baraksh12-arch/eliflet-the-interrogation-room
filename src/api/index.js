/**
 * API Module Exports
 * Central export point for all API services
 */

export { apiClient } from './client';
export { gameSessionApi } from './gameSession';
export { llmApi } from './llm';

// Legacy exports for backward compatibility during migration
export { gameSessionApi as GameSession } from './gameSession';
export { llmApi as InvokeLLM } from './llm';

