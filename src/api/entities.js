/**
 * Entities API
 * Exports for game entities
 */

import { gameSessionApi } from './gameSession';

export const GameSession = gameSessionApi;

// Auth API - TODO: Implement when authentication is needed
export const User = {
  getCurrentUser: async () => null,
  login: async () => null,
  logout: async () => null,
};