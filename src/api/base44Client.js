/**
 * Legacy Base44 Client - DEPRECATED
 * This file is kept for backward compatibility during migration
 * All new code should use the new API structure from ./index.js
 */

import { llmApi, gameSessionApi } from './index';

// Legacy export for backward compatibility
export const base44 = {
  integrations: {
    Core: {
      InvokeLLM: llmApi.invokeLLM.bind(llmApi),
    },
  },
  entities: {
    GameSession: {
      list: gameSessionApi.list.bind(gameSessionApi),
      get: gameSessionApi.get.bind(gameSessionApi),
      create: gameSessionApi.create.bind(gameSessionApi),
      update: gameSessionApi.update.bind(gameSessionApi),
      delete: gameSessionApi.delete.bind(gameSessionApi),
    },
  },
  auth: {
    // TODO: Implement authentication when needed
    getCurrentUser: async () => null,
    login: async () => null,
    logout: async () => null,
  },
};
