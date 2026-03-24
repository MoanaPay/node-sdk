import type { HttpClient } from '../client.js';
import type {
  Refund,
  CreateRefundParams,
  RefundListQuery,
  PaginatedList,
  RequestOptions,
} from '../types.js';

export class RefundsResource {
  /** @internal */
  constructor(private readonly client: HttpClient) {}

  /** Create a refund request for a payment. */
  async create(
    params: CreateRefundParams,
    options?: RequestOptions,
  ): Promise<Refund> {
    return this.client.post<Refund>('/v1/refunds', params, {
      idempotencyKey: options?.idempotencyKey,
    });
  }

  /** Retrieve a refund by ID. */
  async get(refundId: string): Promise<Refund> {
    return this.client.get<Refund>(
      `/v1/refunds/${encodeURIComponent(refundId)}`,
    );
  }

  /** List refunds with optional filtering and pagination. */
  async list(query?: RefundListQuery): Promise<PaginatedList<Refund>> {
    return this.client.get<PaginatedList<Refund>>(
      '/v1/refunds',
      query as Record<string, string | number | boolean | undefined>,
    );
  }

  /** Cancel a pending refund. */
  async cancel(
    refundId: string,
    options?: RequestOptions,
  ): Promise<Refund> {
    return this.client.post<Refund>(
      `/v1/refunds/${encodeURIComponent(refundId)}/cancel`,
      undefined,
      { idempotencyKey: options?.idempotencyKey },
    );
  }
}
