import type { HttpClient } from '../client.js';
import type { DashboardQuery, LedgerQuery } from '../types.js';

export class BalanceResource {
  /** @internal */
  constructor(private readonly client: HttpClient) {}

  /** Get dashboard summary with optional date range. */
  async getDashboard(query?: DashboardQuery): Promise<Record<string, unknown>> {
    return this.client.get<Record<string, unknown>>(
      '/v1/activity/dashboard',
      query as Record<string, string | number | boolean | undefined>,
    );
  }

  /** Get ledger entries with cursor-based pagination. */
  async getLedger(query?: LedgerQuery): Promise<Record<string, unknown>> {
    return this.client.get<Record<string, unknown>>(
      '/v1/activity/ledger',
      query as Record<string, string | number | boolean | undefined>,
    );
  }
}
