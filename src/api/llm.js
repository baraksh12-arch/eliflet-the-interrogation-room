/**
 * LLM API
 * Handles AI/LLM integration for game dialogue
 */

import apiClient from './client';
import config from '@/config/env';

export const llmApi = {
  /**
   * Invoke LLM with a prompt
   * @param {Object} params - LLM parameters
   * @param {string} params.prompt - The prompt to send to the LLM
   * @param {Object} params.response_json_schema - Optional JSON schema for structured response
   * @param {Object} params.options - Additional options (temperature, max_tokens, etc.)
   * @returns {Promise<Object>} LLM response
   */
  async invokeLLM({ prompt, response_json_schema, options = {} }) {
    try {
      const response = await apiClient.post(
        '/llm/invoke',
        {
          prompt,
          response_json_schema,
          ...options,
        },
        {
          headers: {
            // Add LLM API key if needed
            ...(config.llmApiKey && { 'X-LLM-API-Key': config.llmApiKey }),
          },
        }
      );

      // Handle different response formats
      if (response.data) {
        return response.data;
      }

      // If response is already parsed JSON, return it
      if (typeof response === 'object' && response !== null) {
        return response;
      }

      // If response is a string, try to parse it
      if (typeof response === 'string') {
        try {
          return JSON.parse(response);
        } catch {
          return { narration: response };
        }
      }

      return response;
    } catch (error) {
      console.error('Error invoking LLM:', error);
      
      // Return a fallback response instead of throwing
      // This allows the game to continue even if LLM fails
      return {
        narration: 'משהו השתבש בתקשורת. נסה שוב.',
        dialogue: [],
        evidence: [],
        fear_change: 0,
        stage_change: 0,
      };
    }
  },
};

export default llmApi;

