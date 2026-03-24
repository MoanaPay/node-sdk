import type { HttpClient } from '../client.js';
import type { AnalyticsQuery } from '../types.js';

export class AnalyticsResource {
  /** @internal */
  constructor(private readonly client: HttpClient) {}

  /** Get revenue analytics for a date range. */
  async revenue(query: AnalyticsQuery): Promise<Record<string, unknown>> {
    return this.client.get<Record<string, unknown>>(
      '/v1/analytics/revenue',
      { ...query } as Record<string, string | number | boolean | undefined>,
    );
  }

  /** Get payment success rate analytics for a date range. */
  async successRate(query: AnalyticsQuery): Promise<Record<string, unknown>> {
    return this.client.get<Record<string, unknown>>(
      '/v1/analytics/success-rate',
      { ...query } as Record<string, string | number | boolean | undefined>,
    );
  }

  /** Get summary analytics for a date range. */
  async summary(query: AnalyticsQuery): Promise<Record<string, unknown>> {
    return this.client.get<Record<string, unknown>>(
      '/v1/analytics/summary',
      { ...query } as Record<string, string | number | boolean | undefined>,
    );
  }
}
