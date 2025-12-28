/**
 * Game Session API
 * Handles game save/load operations
 */

import apiClient from './client';

export const gameSessionApi = {
  /**
   * List all saved game sessions
   * @param {string} sortBy - Sort field (e.g., '-updated_date')
   * @param {number} limit - Maximum number of results
   * @returns {Promise<Array>} List of game sessions
   */
  async list(sortBy = '-updated_date', limit = 50) {
    try {
      const response = await apiClient.get(
        `/game-sessions?sort=${sortBy}&limit=${limit}`
      );
      return response.data || response;
    } catch (error) {
      console.error('Error listing game sessions:', error);
      throw error;
    }
  },

  /**
   * Get a specific game session by ID
   * @param {string} id - Game session ID
   * @returns {Promise<Object>} Game session data
   */
  async get(id) {
    try {
      const response = await apiClient.get(`/game-sessions/${id}`);
      return response.data || response;
    } catch (error) {
      console.error('Error getting game session:', error);
      throw error;
    }
  },

  /**
   * Create a new game session
   * @param {Object} gameState - Game state data
   * @returns {Promise<Object>} Created game session
   */
  async create(gameState) {
    try {
      const response = await apiClient.post('/game-sessions', {
        current_stage: gameState.stage,
        fear_level: gameState.fearLevel,
        evidence_collected: gameState.evidence,
        characters_met: gameState.charactersmet || [],
        game_completed: false,
        dialogue_history: [],
        current_theory: null,
        ending_reached: null,
        mechanics_unlocked: gameState.mechanicsUnlocked || [],
        name: gameState.name || `שלב ${gameState.stage}`,
      });
      return response.data || response;
    } catch (error) {
      console.error('Error creating game session:', error);
      throw error;
    }
  },

  /**
   * Update an existing game session
   * @param {string} id - Game session ID
   * @param {Object} gameState - Updated game state data
   * @returns {Promise<Object>} Updated game session
   */
  async update(id, gameState) {
    try {
      const response = await apiClient.put(`/game-sessions/${id}`, {
        current_stage: gameState.stage,
        fear_level: gameState.fearLevel,
        evidence_collected: gameState.evidence,
        characters_met: gameState.charactersmet || [],
        mechanics_unlocked: gameState.mechanicsUnlocked || [],
      });
      return response.data || response;
    } catch (error) {
      console.error('Error updating game session:', error);
      throw error;
    }
  },

  /**
   * Delete a game session
   * @param {string} id - Game session ID
   * @returns {Promise<void>}
   */
  async delete(id) {
    try {
      await apiClient.delete(`/game-sessions/${id}`);
    } catch (error) {
      console.error('Error deleting game session:', error);
      throw error;
    }
  },
};

export default gameSessionApi;

