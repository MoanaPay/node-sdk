import type { HttpClient } from '../client.js';
import type {
  Chargeback,
  ChargebackListQuery,
  PaginatedList,
} from '../types.js';

export class ChargebacksResource {
  /** @internal */
  constructor(private readonly client: HttpClient) {}

  /** List chargebacks with optional filtering and pagination. */
  async list(query?: ChargebackListQuery): Promise<PaginatedList<Chargeback>> {
    return this.client.get<PaginatedList<Chargeback>>(
      '/v1/chargebacks',
      query as Record<string, string | number | boolean | undefined>,
    );
  }

  /** Retrieve a chargeback by ID. */
  async get(chargebackId: string): Promise<Chargeback> {
    return this.client.get<Chargeback>(
      `/v1/chargebacks/${encodeURIComponent(chargebackId)}`,
    );
  }
}
