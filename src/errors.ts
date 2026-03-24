/**
 * Base error class for all MoanaPay API errors.
 */
export class ApiError extends Error {
  /** HTTP status code */
  readonly status: number;
  /** MoanaPay error code (e.g. 'BAD_REQUEST', 'CAPABILITY_DISABLED') */
  readonly code: string;
  /** Request ID for support reference */
  readonly requestId: string | undefined;

  constructor(
    message: string,
    status: number,
    code: string,
    requestId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.requestId = requestId;
  }
}

/** Thrown on 401 responses — invalid or missing API key. */
export class AuthenticationError extends ApiError {
  constructor(message: string, code: string, requestId?: string) {
    super(message, 401, code, requestId);
    this.name = 'AuthenticationError';
  }
}

/** Thrown on 403 responses — insufficient permissions or capability disabled. */
export class PermissionError extends ApiError {
  constructor(message: string, code: string, requestId?: string) {
    super(message, 403, code, requestId);
    this.name = 'PermissionError';
  }
}

/** Thrown on 404 responses — resource not found. */
export class NotFoundError extends ApiError {
  constructor(message: string, code: string, requestId?: string) {
    super(message, 404, code, requestId);
    this.name = 'NotFoundError';
  }
}

/** Thrown on 429 responses — rate limit exceeded. */
export class RateLimitError extends ApiError {
  /** Seconds until the rate limit resets, if provided by the server. */
  readonly retryAfter: number | undefined;

  constructor(
    message: string,
    code: string,
    requestId?: string,
    retryAfter?: number,
  ) {
    super(message, 429, code, requestId);
    this.name = 'RateLimitError';
    this.retryAfter = retryAfter;
  }
}

/** Thrown on 409 responses — idempotency key conflict. */
export class IdempotencyError extends ApiError {
  constructor(message: string, code: string, requestId?: string) {
    super(message, 409, code, requestId);
    this.name = 'IdempotencyError';
  }
}

/** Thrown when webhook signature verification fails. */
export class SignatureVerificationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SignatureVerificationError';
  }
}
