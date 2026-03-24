import { crypto } from './crypto.js';
import { SignatureVerificationError } from './errors.js';
import type { WebhookEvent } from './types.js';

export class WebhooksResource {
  /**
   * Verify the webhook signature and parse the event payload.
   *
   * @param rawBody - The raw request body as a string (JSON).
   * @param signatureHeader - The value of the `x-webhook-signature` header.
   * @param webhookSecret - Your webhook signing secret.
   * @returns A typed webhook event object.
   * @throws {SignatureVerificationError} If the signature does not match.
   */
  constructEvent(
    rawBody: string,
    signatureHeader: string,
    webhookSecret: string,
  ): WebhookEvent {
    if (!this.verifySignature(rawBody, signatureHeader, webhookSecret)) {
      throw new SignatureVerificationError(
        'Webhook signature verification failed. Ensure the signing secret matches your account configuration.',
      );
    }

    const parsed = JSON.parse(rawBody) as WebhookEvent;
    return parsed;
  }

  /**
   * Verify the webhook signature without parsing the body.
   *
   * Uses HMAC-SHA256 with `crypto.timingSafeEqual` to prevent timing attacks.
   *
   * @param rawBody - The raw request body as a string (JSON).
   * @param signatureHeader - The value of the `x-webhook-signature` header.
   * @param webhookSecret - Your webhook signing secret.
   * @returns `true` if the signature is valid, `false` otherwise.
   */
  verifySignature(
    rawBody: string,
    signatureHeader: string,
    webhookSecret: string,
  ): boolean {
    if (!rawBody || !signatureHeader || !webhookSecret) {
      return false;
    }

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const sigBuffer = Buffer.from(signatureHeader, 'utf8');
    const expectedBuffer = Buffer.from(expected, 'utf8');

    if (sigBuffer.length !== expectedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(sigBuffer, expectedBuffer);
  }
}
