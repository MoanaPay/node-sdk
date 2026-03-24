import type { HttpClient } from '../client.js';
import type {
  Connection,
  ConnectionListQuery,
  PaginatedList,
  RequestOptions,
  PaymentSplit,
  PaginationQuery,
} from '../types.js';

export class ConnectionsResource {
  /** @internal */
  constructor(private readonly client: HttpClient) {}

  /** List connections (as a vendor). */
  async list(
    query?: ConnectionListQuery,
  ): Promise<PaginatedList<Connection>> {
    return this.client.get<PaginatedList<Connection>>(
      '/v1/connections',
      query as Record<string, string | number | boolean | undefined>,
    );
  }

  /** Retrieve a connection by ID (as a vendor). */
  async get(id: string): Promise<Connection> {
    return this.client.get<Connection>(
      `/v1/connections/${encodeURIComponent(id)}`,
    );
  }

  /** Vendor approves an incoming connection invitation. */
  async approve(
    id: string,
    options?: RequestOptions,
  ): Promise<Connection> {
    return this.client.post<Connection>(
      `/v1/connections/${encodeURIComponent(id)}/approve`,
      undefined,
      { idempotencyKey: options?.idempotencyKey },
    );
  }

  /** Vendor rejects an incoming connection invitation. */
  async reject(
    id: string,
    reason?: string,
    options?: RequestOptions,
  ): Promise<Connection> {
    return this.client.post<Connection>(
      `/v1/connections/${encodeURIComponent(id)}/reject`,
      reason !== undefined ? { reason } : undefined,
      { idempotencyKey: options?.idempotencyKey },
    );
  }

  /** Vendor disconnects from an owner. */
  async disconnect(
    id: string,
    reason?: string,
    options?: RequestOptions,
  ): Promise<void> {
    await this.client.post<unknown>(
      `/v1/connections/${encodeURIComponent(id)}/disconnect`,
      reason !== undefined ? { reason } : undefined,
      { idempotencyKey: options?.idempotencyKey },
    );
  }

  /** List split payment history for a connection. */
  async listSplits(
    id: string,
    query?: PaginationQuery,
  ): Promise<PaginatedList<PaymentSplit>> {
    return this.client.get<PaginatedList<PaymentSplit>>(
      `/v1/connections/${encodeURIComponent(id)}/splits`,
      query as Record<string, string | number | boolean | undefined>,
    );
  }
}
