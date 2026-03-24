// ── Environments & Common ────────────────────────────────────────────

export type Environment = 'SANDBOX' | 'LIVE';

export interface PaginatedList<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginationQuery {
  page?: number;
  pageSize?: number;
}

export interface RequestOptions {
  idempotencyKey?: string;
}

// ── Payments ─────────────────────────────────────────────────────────

export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'EXPIRED';

export type SplitStatus =
  | 'PENDING'
  | 'CREDITED'
  | 'CANCELLED'
  | 'PARTIALLY_REVERSED'
  | 'FULLY_REVERSED';

export interface Payment {
  id: string;
  amountMinor: string;
  currency: string;
  status: PaymentStatus;
  merchantId: string;
  checkoutUrl?: string;
  checkoutSessionId?: string;
  expiresAt?: string;
  metadata?: Record<string, unknown>;
  hasSplits: boolean;
  splitStatus?: SplitStatus | null;
  splitGroupId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentParams {
  amountMinor: string;
  currency: string;
  returnUrl: string;
  metadata?: Record<string, unknown>;
  splits?: PaymentSplitInput[];
  applySplitRules?: boolean;
  splitAccounts?: string[];
}

export interface PaymentSplitInput {
  connectedAccountId: string;
  amountMinor: number;
}

export interface PaymentListQuery extends PaginationQuery {
  status?: PaymentStatus;
}

export interface ReleaseSplitsResult {
  released: boolean;
  paymentId: string;
}

export interface ReleaseSingleSplitResult {
  released: boolean;
  paymentId: string;
  splitId: string;
}

// ── Payment Splits ───────────────────────────────────────────────────

export type PaymentSplitStatus = 'PENDING' | 'CREDITED' | 'REVERSED';

export interface PaymentSplit {
  id: string;
  paymentId: string;
  connectedAccountId: string;
  vendorWalletId: string;
  environment: Environment;
  splitGroupId: string;
  amountMinor: number;
  ownerCommissionMinor: number;
  vendorNetMinor: number;
  refundedAmountMinor: number;
  currency: string;
  status: PaymentSplitStatus;
  creditedAt: string | null;
  heldUntil: string | null;
  releasedAt: string | null;
  releasedBy: string | null;
  splitTiming?: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

// ── Connected Accounts ───────────────────────────────────────────────

export type ConnectedAccountStatus =
  | 'PENDING_VENDOR_APPROVAL'
  | 'PENDING_OWNER_APPROVAL'
  | 'ACTIVE'
  | 'REJECTED'
  | 'REVOKED';

export type CommissionType = 'PERCENTAGE' | 'FLAT' | 'PERCENTAGE_PLUS_FLAT';
export type RefundPolicy = 'PROPORTIONAL' | 'OWNER_ABSORBS' | 'VENDOR_ABSORBS' | 'NO_REFUND';
export type ChargebackLiability = 'OWNER' | 'VENDOR' | 'PROPORTIONAL';
export type SplitTiming = 'IMMEDIATE' | 'DELAYED' | 'MANUAL';

export interface ConnectedAccount {
  id: string;
  environment: Environment;
  ownerWalletId: string;
  vendorWalletId: string;
  vendorEmail: string;
  status: ConnectedAccountStatus;
  platformLabel: string | null;
  commissionType: CommissionType;
  commissionBps: number;
  commissionFlatMinor: number;
  commissionCurrency: string;
  refundPolicy: RefundPolicy;
  chargebackLiability: ChargebackLiability;
  splitTiming: SplitTiming;
  splitDelayHours: number | null;
  metadata?: Record<string, unknown> | null;
  approvedByVendorAt: string | null;
  approvedByOwnerAt: string | null;
  rejectedAt: string | null;
  rejectedBy: string | null;
  rejectedReason: string | null;
  revokedAt: string | null;
  revokedBy: string | null;
  revokedReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConnectedAccountParams {
  vendorEmail: string;
  platformLabel?: string;
  commissionType?: CommissionType;
  commissionBps?: number;
  commissionFlatMinor?: number;
  commissionCurrency?: string;
  refundPolicy?: RefundPolicy;
  chargebackLiability?: ChargebackLiability;
  metadata?: Record<string, unknown>;
}

export interface UpdateConnectedAccountParams {
  platformLabel?: string;
  commissionType?: CommissionType;
  commissionBps?: number;
  commissionFlatMinor?: number;
  commissionCurrency?: string;
  refundPolicy?: RefundPolicy;
  chargebackLiability?: ChargebackLiability;
  metadata?: Record<string, unknown>;
}

export interface ConnectedAccountListQuery extends PaginationQuery {
  status?: ConnectedAccountStatus;
}

// ── Split Rules ──────────────────────────────────────────────────────

export type SplitType = 'PERCENTAGE' | 'FLAT' | 'REMAINDER';

export interface SplitRule {
  id: string;
  connectedAccountId: string;
  environment: Environment;
  name: string;
  splitType: SplitType;
  splitBps: number | null;
  splitFlatMinor: number | null;
  splitCurrency: string | null;
  priority: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSplitRuleParams {
  name: string;
  splitType: SplitType;
  splitBps?: number;
  splitFlatMinor?: number;
  splitCurrency?: string;
  priority?: number;
  active?: boolean;
}

export interface UpdateSplitRuleParams {
  name?: string;
  splitType?: SplitType;
  splitBps?: number;
  splitFlatMinor?: number;
  splitCurrency?: string;
  priority?: number;
  active?: boolean;
}

// ── Connections (Vendor-side) ────────────────────────────────────────

export interface Connection {
  id: string;
  environment: Environment;
  ownerWalletId: string;
  vendorWalletId: string;
  status: ConnectedAccountStatus;
  platformLabel: string | null;
  commissionType: CommissionType;
  commissionBps: number;
  commissionFlatMinor: number;
  commissionCurrency: string;
  refundPolicy: RefundPolicy;
  chargebackLiability: ChargebackLiability;
  splitTiming: SplitTiming;
  splitDelayHours: number | null;
  approvedByVendorAt: string | null;
  approvedByOwnerAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectionListQuery extends PaginationQuery {
  status?: ConnectedAccountStatus;
}

// ── Refunds ──────────────────────────────────────────────────────────

export type RefundStatus =
  | 'REQUESTED'
  | 'IN_PROGRESS'
  | 'SUCCEEDED'
  | 'FAILED'
  | 'CANCELLED'
  | 'REQUIRES_MANUAL_RECONCILIATION';

export interface Refund {
  id: string;
  paymentId: string;
  merchantId: string;
  amount: number;
  currency: string;
  status: RefundStatus;
  reason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRefundParams {
  paymentId: string;
  amount: string;
  reason?: string;
}

export interface RefundListQuery extends PaginationQuery {
  status?: RefundStatus;
  paymentId?: string;
}

// ── Payouts ──────────────────────────────────────────────────────────

export type PayoutStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'COMPLETED'
  | 'REJECTED'
  | 'REQUIRES_MANUAL_RECONCILIATION';

export interface Payout {
  id: string;
  amount: number;
  currency: string;
  status: PayoutStatus;
  merchantId: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePayoutParams {
  amount: string;
  currency: string;
  convertTo?: string;
  bankDetails?: {
    bankAccountName: string;
    bankAccountNumber: string;
    bankName: string;
    bankBranchCode?: string;
  };
  description?: string;
}

export interface PayoutListQuery extends PaginationQuery {
  status?: PayoutStatus;
}

// ── Chargebacks ─────────────────────────────────────────────────────

export type ChargebackStatus = 'PENDING' | 'CONFIRMED' | 'REVERSED';

export interface Chargeback {
  id: string;
  amount: string;
  currency: string;
  reason: string;
  status: ChargebackStatus;
  paymentId: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChargebackListQuery extends PaginationQuery {
  status?: ChargebackStatus;
}

// ── Analytics ───────────────────────────────────────────────────────

export interface AnalyticsQuery {
  from: string;
  to: string;
}

// ── FX ──────────────────────────────────────────────────────────────

export interface FxPreviewParams {
  fromCurrency: string;
  toCurrency: string;
  amountMinor: string;
}

export interface FxConvertParams extends FxPreviewParams {
  expectedEffectiveRate?: string;
}

export interface FxPreview {
  fromCurrency: string;
  toCurrency: string;
  fromAmount: string;
  toAmount: string;
  midMarketRate: string;
  spreadBps: number;
  effectiveRate: string;
  spreadFee: string;
  expiresAt: string;
}

export interface FxConversion {
  conversionId: string;
  fromCurrency: string;
  toCurrency: string;
  fromAmount: string;
  toAmount: string;
  midMarketRate: string;
  spreadBps: number;
  effectiveRate: string;
  spreadFee: string;
  ledgerTxId: string;
  status: string;
}

// ── Balance / Activity ──────────────────────────────────────────────

export interface DashboardQuery {
  from?: string;
  to?: string;
}

export interface LedgerQuery {
  cursor?: string;
  pageSize?: number;
}

// ── Webhook Config ──────────────────────────────────────────────────

export interface WebhookConfig {
  webhookUrl: string | null;
  hasSigningSecret: boolean;
}

export interface UpdateWebhookConfigParams {
  webhookUrl?: string | null;
  signingSecret?: string;
  clearSigningSecret?: boolean;
}

// ── Webhooks ─────────────────────────────────────────────────────────

export type WebhookEventType =
  | 'payment.succeeded'
  | 'payment.failed'
  | 'payout.completed'
  | 'refund.completed'
  | 'connected_account.created'
  | 'connected_account.approved'
  | 'connected_account.rejected'
  | 'connected_account.revoked'
  | 'payment.split.credited'
  | 'payment.split.held'
  | 'payment.split.released';

export interface WebhookEvent<T = Record<string, unknown>> {
  id: string;
  type: WebhookEventType;
  createdAt: string;
  environment: Environment;
  data: T;
}

// ── API Error Codes ──────────────────────────────────────────────────

export type ErrorCode =
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMIT_EXCEEDED'
  | 'INTERNAL_ERROR'
  | 'SERVICE_UNAVAILABLE'
  | 'CAPABILITY_DISABLED'
  | 'IDEMPOTENCY_CONFLICT'
  | 'INVALID_RETURN_URL'
  | 'INVALID_WEBHOOK_URL'
  | 'CURRENCY_NOT_ENABLED'
  | 'INSUFFICIENT_FUNDS'
  | 'DATA_PROCESSING_RESTRICTED'
  | 'EMERGENCY_SHUTDOWN'
  | 'PAYMENT_CREATION_DISABLED';

// ── Client Options ───────────────────────────────────────────────────

export interface MoanaPayOptions {
  /** Base URL for the API. Defaults based on environment detected from API key. */
  baseUrl?: string;
  /** Request timeout in milliseconds. Default: 10000 (10s). */
  timeout?: number;
  /** Maximum number of retries for transient errors. Default: 3. */
  maxRetries?: number;
}

// ── Internal ─────────────────────────────────────────────────────────

/** @internal */
export interface ApiResponseSuccess<T> {
  data: T;
  error: null;
}

/** @internal */
export interface ApiResponseError {
  data: null;
  error: {
    message: string;
    code: string;
  };
}

/** @internal */
export type ApiResponse<T> = ApiResponseSuccess<T> | ApiResponseError;
