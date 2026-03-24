import type { HttpClient } from '../client.js';
import type {
  Payment,
  CreatePaymentParams,
  PaymentListQuery,
  PaginatedList,
  RequestOptions,
  ReleaseSplitsResult,
  ReleaseSingleSplitResult,
} from '../types.js';

export class PaymentsResource {
  /** @internal */
  constructor(private readonly client: HttpClient) {}

  /** Create a new payment intent. */
  async create(
    params: CreatePaymentParams,
    options?: RequestOptions,
  ): Promise<Payment> {
    return this.client.post<Payment>('/v1/payments', params, {
      idempotencyKey: options?.idempotencyKey,
    });
  }

  /** Retrieve a payment by ID. */
  async get(paymentId: string): Promise<Payment> {
    return this.client.get<Payment>(`/v1/payments/${encodeURIComponent(paymentId)}`);
  }

  /** List payments with optional filtering and pagination. */
  async list(query?: PaymentListQuery): Promise<PaginatedList<Payment>> {
    return this.client.get<PaginatedList<Payment>>('/v1/payments', query as Record<string, string | number | boolean | undefined>);
  }

  /** Release all held splits for a payment. */
  async releaseSplits(
    paymentId: string,
    options?: RequestOptions,
  ): Promise<ReleaseSplitsResult> {
    return this.client.post<ReleaseSplitsResult>(
      `/v1/payments/${encodeURIComponent(paymentId)}/splits/release`,
      undefined,
      { idempotencyKey: options?.idempotencyKey },
    );
  }

  /** Release a single held split for a payment. */
  async releaseSplit(
    paymentId: string,
    splitId: string,
    options?: RequestOptions,
  ): Promise<ReleaseSingleSplitResult> {
    return this.client.post<ReleaseSingleSplitResult>(
      `/v1/payments/${encodeURIComponent(paymentId)}/splits/${encodeURIComponent(splitId)}/release`,
      undefined,
      { idempotencyKey: options?.idempotencyKey },
    );
  }
}
