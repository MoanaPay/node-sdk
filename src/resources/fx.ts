import type { HttpClient } from '../client.js';
import type {
  FxPreviewParams,
  FxConvertParams,
  FxPreview,
  FxConversion,
  RequestOptions,
} from '../types.js';

export class FxResource {
  /** @internal */
  constructor(private readonly client: HttpClient) {}

  /** Preview an FX conversion rate. */
  async preview(params: FxPreviewParams): Promise<FxPreview> {
    return this.client.post<FxPreview>('/v1/fx/preview', params);
  }

  /** Execute an FX conversion. */
  async convert(
    params: FxConvertParams,
    options?: RequestOptions,
  ): Promise<FxConversion> {
    return this.client.post<FxConversion>('/v1/fx/convert', params, {
      idempotencyKey: options?.idempotencyKey,
    });
  }
}
