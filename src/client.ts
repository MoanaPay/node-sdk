import { crypto } from './crypto.js';
import type { ApiResponse, MoanaPayOptions, Environment } from './types.js';
import {
  ApiError,
  AuthenticationError,
  PermissionError,
  NotFoundError,
  RateLimitError,
  IdempotencyError,
} from './errors.js';

const DEFAULT_BASE_URL = 'https://api.moanapay.io';
const DEFAULT_TIMEOUT = 10_000;
const DEFAULT_MAX_RETRIES = 3;
const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const INITIAL_RETRY_DELAY_MS = 500;

/** @internal */
export function detectEnvironment(apiKey: string): Environment {
  if (apiKey.startsWith('tp_live_')) return 'LIVE';
  if (apiKey.startsWith('tp_test_')) return 'SANDBOX';
  throw new Error(
    'Invalid API key format. Keys must start with "tp_live_" or "tp_test_".',
  );
}

/** @internal */
export class HttpClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly timeout: number;
  private readonly maxRetries: number;

  constructor(apiKey: string, options: MoanaPayOptions = {}) {
    if (!apiKey) {
      throw new Error('API key is required.');
    }
    detectEnvironment(apiKey); // validates format

    this.apiKey = apiKey;
    this.baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.timeout = options.timeout ?? DEFAULT_TIMEOUT;
    this.maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
  }

  async request<T>(
    method: string,
    path: string,
    options: {
      body?: unknown;
      query?: Record<string, string | number | boolean | undefined>;
      idempotencyKey?: string;
    } = {},
  ): Promise<T> {
    const url = this.buildUrl(path, options.query);
    const requestId = crypto.randomUUID();

    const headers: Record<string, string> = {
      'x-api-key': this.apiKey,
      'x-request-id': requestId,
      'content-type': 'application/json',
      accept: 'application/json',
    };

    if (options.idempotencyKey) {
      headers['idempotency-key'] = options.idempotencyKey;
    }

    const fetchOptions: RequestInit & { signal?: AbortSignal } = {
      method,
      headers,
    };

    if (options.body !== undefined) {
      fetchOptions.body = JSON.stringify(options.body);
    }

    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      if (attempt > 0) {
        const delay = INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt - 1);
        const jitter = Math.random() * delay * 0.25;
        await sleep(delay + jitter);
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);
      fetchOptions.signal = controller.signal;

      try {
        const response = await fetch(url, fetchOptions);
        clearTimeout(timeoutId);

        if (response.ok) {
          // Handle 204 No Content
          if (response.status === 204) {
            return undefined as T;
          }
          const json = (await response.json()) as ApiResponse<T>;
          if (json.error) {
            throw this.buildError(
              json.error.message,
              response.status,
              json.error.code,
              requestId,
              response.headers,
            );
          }
          return json.data;
        }

        // Non-retryable error — throw immediately
        if (!RETRYABLE_STATUS_CODES.has(response.status)) {
          const json = await this.safeParseErrorBody(response);
          throw this.buildError(
            json?.error?.message ?? response.statusText,
            response.status,
            json?.error?.code ?? 'UNKNOWN',
            requestId,
            response.headers,
          );
        }

        // Retryable — capture error for potential last-attempt throw
        const json = await this.safeParseErrorBody(response);
        lastError = this.buildError(
          json?.error?.message ?? response.statusText,
          response.status,
          json?.error?.code ?? 'UNKNOWN',
          requestId,
          response.headers,
        );
      } catch (error: unknown) {
        clearTimeout(timeoutId);

        if (error instanceof ApiError) {
          if (!RETRYABLE_STATUS_CODES.has(error.status)) {
            throw error;
          }
          lastError = error;
        } else if (
          error instanceof Error &&
          error.name === 'AbortError'
        ) {
          lastError = new ApiError(
            'Request timed out',
            408,
            'TIMEOUT',
            requestId,
          );
        } else if (error instanceof TypeError) {
          // Network error (fetch throws TypeError for network failures)
          lastError = new ApiError(
            `Network error: ${error.message}`,
            0,
            'NETWORK_ERROR',
            requestId,
          );
        } else {
          throw error;
        }
      }
    }

    throw lastError ?? new ApiError('Request failed after retries', 0, 'UNKNOWN');
  }

  // Convenience methods

  async get<T>(
    path: string,
    query?: Record<string, string | number | boolean | undefined>,
  ): Promise<T> {
    return this.request<T>('GET', path, { query });
  }

  async post<T>(
    path: string,
    body?: unknown,
    options?: { idempotencyKey?: string },
  ): Promise<T> {
    return this.request<T>('POST', path, {
      body,
      idempotencyKey: options?.idempotencyKey,
    });
  }

  async put<T>(
    path: string,
    body?: unknown,
    options?: { idempotencyKey?: string },
  ): Promise<T> {
    return this.request<T>('PUT', path, {
      body,
      idempotencyKey: options?.idempotencyKey,
    });
  }

  async patch<T>(
    path: string,
    body?: unknown,
  ): Promise<T> {
    return this.request<T>('PATCH', path, { body });
  }

  async del<T>(
    path: string,
    body?: unknown,
  ): Promise<T> {
    return this.request<T>('DELETE', path, { body });
  }

  // Internal helpers

  private buildUrl(
    path: string,
    query?: Record<string, string | number | boolean | undefined>,
  ): string {
    const url = new URL(`${this.baseUrl}${path}`);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      }
    }
    return url.toString();
  }

  private buildError(
    message: string,
    status: number,
    code: string,
    requestId: string,
    headers?: Headers,
  ): ApiError {
    switch (status) {
      case 401:
        return new AuthenticationError(message, code, requestId);
      case 403:
        return new PermissionError(message, code, requestId);
      case 404:
        return new NotFoundError(message, code, requestId);
      case 409:
        return new IdempotencyError(message, code, requestId);
      case 429: {
        const retryAfter = headers?.get('retry-after');
        return new RateLimitError(
          message,
          code,
          requestId,
          retryAfter ? parseInt(retryAfter, 10) : undefined,
        );
      }
      default:
        return new ApiError(message, status, code, requestId);
    }
  }

  private async safeParseErrorBody(
    response: Response,
  ): Promise<{ error?: { message: string; code: string } } | null> {
    try {
      return (await response.json()) as {
        error?: { message: string; code: string };
      };
    } catch {
      return null;
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
