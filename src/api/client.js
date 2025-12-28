/**
 * API Client
 * Centralized HTTP client for all API requests
 */

import config from '@/config/env';

class ApiClient {
  constructor() {
    this.baseURL = config.apiBaseUrl;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  /**
   * Get authentication token from storage
   */
  getAuthToken() {
    // TODO: Implement your authentication system
    // For now, return null (no auth required)
    return localStorage.getItem('auth_token');
  }

  /**
   * Build request headers
   */
  getHeaders(customHeaders = {}) {
    const token = this.getAuthToken();
    const headers = { ...this.defaultHeaders, ...customHeaders };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  /**
   * Handle API response
   */
  async handleResponse(response) {
    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = {
          message: `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      const error = new Error(
        errorData?.error?.message || errorData?.message || 'API request failed'
      );
      error.status = response.status;
      error.data = errorData;
      throw error;
    }

    try {
      return await response.json();
    } catch {
      // If response is not JSON, return empty object
      return {};
    }
  }

  /**
   * GET request
   */
  async get(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(options.headers),
      ...options,
    });

    return this.handleResponse(response);
  }

  /**
   * POST request
   */
  async post(endpoint, data, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      ...this.getHeaders(options.headers),
      'Content-Type': 'application/json', // Ensure Content-Type is set
    };
    
    // Remove body from options if it exists (we're setting it explicitly)
    const { body, ...restOptions } = options;
    
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
      ...restOptions,
    });

    return this.handleResponse(response);
  }

  /**
   * PUT request
   */
  async put(endpoint, data, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      method: 'PUT',
      headers: this.getHeaders(options.headers),
      body: JSON.stringify(data),
      ...options,
    });

    return this.handleResponse(response);
  }

  /**
   * DELETE request
   */
  async delete(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const response = await fetch(url, {
      method: 'DELETE',
      headers: this.getHeaders(options.headers),
      ...options,
    });

    return this.handleResponse(response);
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
export default apiClient;

