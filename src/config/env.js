/**
 * Environment configuration
 * Loads environment variables with fallbacks
 */

export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  llmApiKey: import.meta.env.VITE_LLM_API_KEY || '',
  appEnv: import.meta.env.VITE_APP_ENV || 'development',
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
};

// Validate required environment variables in production
if (config.isProduction) {
  if (!config.apiBaseUrl) {
    console.error('VITE_API_BASE_URL is required in production');
  }
}

export default config;

