import type { HttpClient } from '../client.js';
import type {
  Payout,
  CreatePayoutParams,
  PayoutListQuery,
  PaginatedList,
  RequestOptions,
} from '../types.js';

export class PayoutsResource {
  /** @internal */
  constructor(private readonly client: HttpClient) {}

  /** Request a new payout. */
  async create(
    params: CreatePayoutParams,
    options?: RequestOptions,
  ): Promise<Payout> {
    return this.client.post<Payout>('/v1/payouts', params, {
      idempotencyKey: options?.idempotencyKey,
    });
  }

  /** Retrieve a payout by ID. */
  async get(payoutId: string): Promise<Payout> {
    return this.client.get<Payout>(
      `/v1/payouts/${encodeURIComponent(payoutId)}`,
    );
  }

  /** List payouts with optional filtering and pagination. */
  async list(query?: PayoutListQuery): Promise<PaginatedList<Payout>> {
    return this.client.get<PaginatedList<Payout>>(
      '/v1/payouts',
      query as Record<string, string | number | boolean | undefined>,
    );
  }
}
