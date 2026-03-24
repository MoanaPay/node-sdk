import { crypto } from './crypto.js';
import { HttpClient } from './client.js';
import { PaymentsResource } from './resources/payments.js';
import { ConnectedAccountsResource } from './resources/connectedAccounts.js';
import { ConnectionsResource } from './resources/connections.js';
import { RefundsResource } from './resources/refunds.js';
import { PayoutsResource } from './resources/payouts.js';
import { ChargebacksResource } from './resources/chargebacks.js';
import { AnalyticsResource } from './resources/analytics.js';
import { FxResource } from './resources/fx.js';
import { BalanceResource } from './resources/balance.js';
import { WebhookConfigResource } from './resources/webhookConfig.js';
import { WebhooksResource } from './webhooks.js';
import * as errors from './errors.js';
import type { MoanaPayOptions } from './types.js';

/**
 * MoanaPay SDK client.
 *
 * @example
 * ```ts
 * import { MoanaPay } from '@moanapay/sdk';
 *
 * const moanapay = new MoanaPay('tp_live_xxx');
 * const payment = await moanapay.payments.create({
 *   amountMinor: '10000',
 *   currency: 'TOP',
 *   returnUrl: 'https://example.com/success',
 * });
 * ```
 */
export class MoanaPay {
  /** Payment creation, retrieval, listing, and split release. */
  readonly payments: PaymentsResource;
  /** Connected account management (owner-side) and split rules. */
  readonly connectedAccounts: ConnectedAccountsResource;
  /** Connection management (vendor-side). */
  readonly connections: ConnectionsResource;
  /** Refund creation and management. */
  readonly refunds: RefundsResource;
  /** Payout creation and management. */
  readonly payouts: PayoutsResource;
  /** Chargeback retrieval and listing. */
  readonly chargebacks: ChargebacksResource;
  /** Revenue, success rate, and summary analytics. */
  readonly analytics: AnalyticsResource;
  /** FX preview and conversion. */
  readonly fx: FxResource;
  /** Dashboard summary and ledger activity. */
  readonly balance: BalanceResource;
  /** Webhook URL and signing secret configuration. */
  readonly webhookConfig: WebhookConfigResource;
  /** Webhook signature verification. */
  readonly webhooks: WebhooksResource;

  /** Error classes for `instanceof` checks. */
  static readonly errors = errors;

  /**
   * Create a new MoanaPay SDK client.
   *
   * @param apiKey - Your MoanaPay API key. Must start with `tp_live_` or `tp_test_`.
   * @param options - Optional client configuration.
   */
  constructor(apiKey: string, options?: MoanaPayOptions) {
    const client = new HttpClient(apiKey, options);
    this.payments = new PaymentsResource(client);
    this.connectedAccounts = new ConnectedAccountsResource(client);
    this.connections = new ConnectionsResource(client);
    this.refunds = new RefundsResource(client);
    this.payouts = new PayoutsResource(client);
    this.chargebacks = new ChargebacksResource(client);
    this.analytics = new AnalyticsResource(client);
    this.fx = new FxResource(client);
    this.balance = new BalanceResource(client);
    this.webhookConfig = new WebhookConfigResource(client);
    this.webhooks = new WebhooksResource();
  }

  /**
   * Generate a unique idempotency key.
   * Convenience wrapper around `crypto.randomUUID()`.
   */
  static generateIdempotencyKey(): string {
    return crypto.randomUUID();
  }
}

// Re-export all types
export type {
  // Common
  Environment,
  PaginatedList,
  PaginationQuery,
  RequestOptions,
  MoanaPayOptions,
  ErrorCode,

  // Payments
  Payment,
  PaymentStatus,
  SplitStatus,
  CreatePaymentParams,
  PaymentSplitInput,
  PaymentListQuery,
  ReleaseSplitsResult,
  ReleaseSingleSplitResult,

  // Payment Splits
  PaymentSplit,
  PaymentSplitStatus,

  // Connected Accounts
  ConnectedAccount,
  ConnectedAccountStatus,
  CommissionType,
  RefundPolicy,
  ChargebackLiability,
  SplitTiming,
  CreateConnectedAccountParams,
  UpdateConnectedAccountParams,
  ConnectedAccountListQuery,

  // Split Rules
  SplitRule,
  SplitType,
  CreateSplitRuleParams,
  UpdateSplitRuleParams,

  // Connections
  Connection,
  ConnectionListQuery,

  // Refunds
  Refund,
  RefundStatus,
  CreateRefundParams,
  RefundListQuery,

  // Payouts
  Payout,
  PayoutStatus,
  CreatePayoutParams,
  PayoutListQuery,

  // Chargebacks
  Chargeback,
  ChargebackStatus,
  ChargebackListQuery,

  // Analytics
  AnalyticsQuery,

  // FX
  FxPreviewParams,
  FxConvertParams,
  FxPreview,
  FxConversion,

  // Balance
  DashboardQuery,
  LedgerQuery,

  // Webhook Config
  WebhookConfig,
  UpdateWebhookConfigParams,

  // Webhooks
  WebhookEvent,
  WebhookEventType,
} from './types.js';

// Re-export error classes
export {
  ApiError,
  AuthenticationError,
  PermissionError,
  NotFoundError,
  RateLimitError,
  IdempotencyError,
  SignatureVerificationError,
} from './errors.js';
