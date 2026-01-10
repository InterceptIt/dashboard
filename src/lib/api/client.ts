// =============================================================================
// Intercept Dashboard - API Client
// =============================================================================

import type { ApiResponse } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
const API_BASE_PATH = '/api/v1';
// API Key format: int_<project_id>_<secret>
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || 'int_00000000-0000-0000-0000-000000000001_sk_test123';

interface RequestConfig extends Omit<RequestInit, 'body'> {
  body?: Record<string, unknown> | unknown[];
  params?: Record<string, string | number | boolean | undefined>;
}

class ApiClient {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl + API_BASE_PATH;
    this.apiKey = apiKey;
  }

  private buildUrl(endpoint: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(`${this.baseUrl}${endpoint}`);
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.append(key, String(value));
        }
      });
    }
    
    return url.toString();
  }

  private async request<T>(endpoint: string, config: RequestConfig = {}): Promise<ApiResponse<T>> {
    const { body, params, ...init } = config;
    
    const url = this.buildUrl(endpoint, params);
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'X-API-Key': this.apiKey,
      ...init.headers,
    };

    try {
      const response = await fetch(url, {
        ...init,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });

      const responseData = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: {
            code: responseData.error || 'UNKNOWN_ERROR',
            message: responseData.message || 'An unknown error occurred',
            details: responseData.details,
          },
        };
      }

      // Handle paginated responses - keep the full structure
      // API returns: { success: true, data: [...], pagination: {...} }
      // For paginated endpoints, we want to return { data: [...], pagination: {...} }
      if (responseData.pagination) {
        return {
          success: true,
          data: {
            data: responseData.data,
            pagination: responseData.pagination,
          } as T,
        };
      }

      // For non-paginated responses, extract data
      return {
        success: true,
        data: responseData.data ?? responseData,
      };
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'NETWORK_ERROR',
          message: error instanceof Error ? error.message : 'Network request failed',
        },
      };
    }
  }

  async get<T>(endpoint: string, params?: Record<string, string | number | boolean | undefined>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET', params });
  }

  async post<T, B = Record<string, unknown>>(endpoint: string, body?: B, params?: Record<string, string | number | boolean | undefined>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'POST', body: body as Record<string, unknown>, params });
  }

  async patch<T, B = Record<string, unknown>>(endpoint: string, body?: B, params?: Record<string, string | number | boolean | undefined>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'PATCH', body: body as Record<string, unknown>, params });
  }

  async delete<T>(endpoint: string, params?: Record<string, string | number | boolean | undefined>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE', params });
  }
}

export const apiClient = new ApiClient(API_BASE_URL, API_KEY);

