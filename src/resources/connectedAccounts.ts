import type { HttpClient } from '../client.js';
import type {
  ConnectedAccount,
  CreateConnectedAccountParams,
  UpdateConnectedAccountParams,
  ConnectedAccountListQuery,
  PaginatedList,
  RequestOptions,
  SplitRule,
  CreateSplitRuleParams,
  UpdateSplitRuleParams,
} from '../types.js';

export class ConnectedAccountsResource {
  /** @internal */
  constructor(private readonly client: HttpClient) {}

  /** Create a new connected account (invite a vendor). */
  async create(
    params: CreateConnectedAccountParams,
    options?: RequestOptions,
  ): Promise<ConnectedAccount> {
    return this.client.post<ConnectedAccount>(
      '/v1/connected-accounts',
      params,
      { idempotencyKey: options?.idempotencyKey },
    );
  }

  /** Retrieve a connected account by ID. */
  async get(id: string): Promise<ConnectedAccount> {
    return this.client.get<ConnectedAccount>(
      `/v1/connected-accounts/${encodeURIComponent(id)}`,
    );
  }

  /** List connected accounts with optional filtering and pagination. */
  async list(
    query?: ConnectedAccountListQuery,
  ): Promise<PaginatedList<ConnectedAccount>> {
    return this.client.get<PaginatedList<ConnectedAccount>>(
      '/v1/connected-accounts',
      query as Record<string, string | number | boolean | undefined>,
    );
  }

  /** Update a connected account's commission, policies, or metadata. */
  async update(
    id: string,
    params: UpdateConnectedAccountParams,
  ): Promise<ConnectedAccount> {
    return this.client.patch<ConnectedAccount>(
      `/v1/connected-accounts/${encodeURIComponent(id)}`,
      params,
    );
  }

  /** Revoke a connected account relationship. */
  async revoke(id: string, reason?: string): Promise<void> {
    await this.client.del<unknown>(
      `/v1/connected-accounts/${encodeURIComponent(id)}`,
      reason !== undefined ? { reason } : undefined,
    );
  }

  /** Owner approves a connected account (after vendor has approved). */
  async approve(
    id: string,
    options?: RequestOptions,
  ): Promise<ConnectedAccount> {
    return this.client.post<ConnectedAccount>(
      `/v1/connected-accounts/${encodeURIComponent(id)}/approve`,
      undefined,
      { idempotencyKey: options?.idempotencyKey },
    );
  }

  /** Owner rejects a connected account invitation. */
  async reject(
    id: string,
    reason?: string,
    options?: RequestOptions,
  ): Promise<ConnectedAccount> {
    return this.client.post<ConnectedAccount>(
      `/v1/connected-accounts/${encodeURIComponent(id)}/reject`,
      reason !== undefined ? { reason } : undefined,
      { idempotencyKey: options?.idempotencyKey },
    );
  }

  // ── Split Rules ──────────────────────────────────────────────────

  /** Create a split rule for a connected account. */
  async createRule(
    accountId: string,
    params: CreateSplitRuleParams,
    options?: RequestOptions,
  ): Promise<SplitRule> {
    return this.client.post<SplitRule>(
      `/v1/connected-accounts/${encodeURIComponent(accountId)}/rules`,
      params,
      { idempotencyKey: options?.idempotencyKey },
    );
  }

  /** List split rules for a connected account. */
  async listRules(accountId: string): Promise<SplitRule[]> {
    return this.client.get<SplitRule[]>(
      `/v1/connected-accounts/${encodeURIComponent(accountId)}/rules`,
    );
  }

  /** Update a split rule. */
  async updateRule(
    accountId: string,
    ruleId: string,
    params: UpdateSplitRuleParams,
  ): Promise<SplitRule> {
    return this.client.patch<SplitRule>(
      `/v1/connected-accounts/${encodeURIComponent(accountId)}/rules/${encodeURIComponent(ruleId)}`,
      params,
    );
  }

  /** Delete a split rule. */
  async deleteRule(accountId: string, ruleId: string): Promise<void> {
    await this.client.del<unknown>(
      `/v1/connected-accounts/${encodeURIComponent(accountId)}/rules/${encodeURIComponent(ruleId)}`,
    );
  }
}
