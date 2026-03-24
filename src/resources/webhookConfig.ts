import type { HttpClient } from '../client.js';
import type { WebhookConfig, UpdateWebhookConfigParams } from '../types.js';

export class WebhookConfigResource {
  /** @internal */
  constructor(private readonly client: HttpClient) {}

  /** Get the current webhook configuration. */
  async get(): Promise<WebhookConfig> {
    return this.client.get<WebhookConfig>('/v1/accounts/webhook');
  }

  /** Update webhook configuration. */
  async update(params: UpdateWebhookConfigParams): Promise<WebhookConfig> {
    return this.client.put<WebhookConfig>('/v1/accounts/webhook', params);
  }
}
