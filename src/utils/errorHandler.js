/**
 * Error Handler Utilities
 * Centralized error handling and logging
 */

/**
 * Log error with context
 */
export function logError(error, context = {}) {
  const errorInfo = {
    message: error?.message || 'Unknown error',
    stack: error?.stack,
    context,
    timestamp: new Date().toISOString(),
  };

  // In development, log to console
  if (import.meta.env.DEV) {
    console.error('Error:', errorInfo);
  }

  // In production, send to error tracking service
  if (import.meta.env.PROD) {
    // TODO: Integrate with error tracking service (Sentry, LogRocket, etc.)
    // Example: Sentry.captureException(error, { extra: context });
  }

  return errorInfo;
}

/**
 * Format error message for user display
 */
export function formatErrorMessage(error) {
  if (error?.message) {
    // Handle network errors
    if (error.message.includes('fetch') || error.message.includes('network')) {
      return 'בעיית חיבור. אנא בדוק את החיבור לאינטרנט.';
    }

    // Handle API errors
    if (error.message.includes('API') || error.message.includes('HTTP')) {
      return 'שגיאה בשרת. אנא נסה שוב מאוחר יותר.';
    }

    return error.message;
  }

  return 'משהו השתבש. אנא נסה שוב.';
}

/**
 * Handle API errors consistently
 */
export async function handleApiError(response) {
  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch {
      errorData = {
        message: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    const error = new Error(errorData.message || 'API request failed');
    error.status = response.status;
    error.data = errorData;
    throw error;
  }

  return response;
}

