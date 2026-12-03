/**
 * tsukuru kotoba — escrow_intent pattern helpers.
 *
 * Per ADR-2605202900 Phase 2:
 * Stripe Issuing cancelCard semantics are replaced with a deferred-
 * payment intent pattern, NOT yet full Gnosis Safe 2-of-3 escrow
 * (SDK v0.2+).
 *
 *   create order (escrow_intent)
 *     → openIntent() writes com.etzhayyim.apps.payment.escrowOpened with
 *       safeAddress/arbiter = 0x0...0 placeholder + dueDate. No
 *       on-chain tx. USDC has NOT been moved.
 *
 *   delivery confirmed (quality_inspection.passed)
 *     → quality-inspection records inspection evidence only and NEVER
 *       calls @etzhayyim/sdk pay() or moves USDC (settleEscrow fails closed
 *       with LIVE_PAYMENT_WIRE_CLOSED). Any future settlement requires
 *       separate legal review and explicit buyer-signed nexus-x402 consent.
 *
 *   cancel before delivery
 *     → refundIntent() writes com.etzhayyim.apps.payment.escrowRefunded.
 *       No on-chain tx (USDC was never moved).
 *
 * This module writes non-custodial deferred-payment AT records ONLY.
 * No USDC is moved, deposited, held, or refunded on-chain when calling
 * `openIntent()` or `refundIntent()`. Cancellation via `refundIntent()`
 * records intent cancellation and must NEVER be displayed as a deposited
 * or refunded USDC balance. Direct `@etzhayyim/sdk pay()` settlement is
 * disabled in Tsukuru; post-approval settlement uses explicit buyer
 * consent via `nexus-x402`.
 */

import type {
  EscrowOpenedRecord,
  EscrowRefundedRecord,
  PaymentIntent,
} from "./types.js";

export interface KotobaIntentWriteClient {
  write(input: {
    collection: string;
    record: Record<string, unknown>;
    rkey?: string;
  }): Promise<{ uri: string }>;
}

const USDC_BASE = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" as const;
const BASE_CHAIN_ID = 8453 as const;
const PLACEHOLDER_ADDRESS =
  "0x0000000000000000000000000000000000000000" as const;

/** ms in 1 day. */
const MS_PER_DAY = 86_400_000;

export interface OpenIntentOpts {
  to: string;
  payment: PaymentIntent;
  forUri: string;
  arbiter?: string;
  /** Days until escrow auto-releases or arbiter intervention. Default 60. */
  intentTtlDays?: number;
  memo?: string;
}

/**
 * Open a non-custodial deferred-payment intent record (AT record only;
 * no USDC moved). Returns the escrowOpened AT URI alongside explicit
 * `intentOnly: true, fundsMoved: false` metadata.
 */
export async function openIntent(
  e: KotobaIntentWriteClient,
  opts: OpenIntentOpts
): Promise<{
  escrowIntentUri: string;
  intentOnly: true;
  fundsMoved: false;
}> {
  const now = new Date();
  const dueDate = new Date(
    now.getTime() + (opts.intentTtlDays ?? 60) * MS_PER_DAY
  ).toISOString();

  const record: EscrowOpenedRecord = {
    to: opts.to,
    amountUsdcMicros: opts.payment.amountUsdcMicros,
    tokenContract: opts.payment.tokenContract ?? USDC_BASE,
    chainId: opts.payment.chainId ?? BASE_CHAIN_ID,
    // Phase 2 placeholders — populated by SDK v0.2 when Safe deploys.
    safeAddress: PLACEHOLDER_ADDRESS,
    arbiter: opts.arbiter ?? PLACEHOLDER_ADDRESS,
    dueDate,
    purpose: "internal-purchase",
    forUri: opts.forUri,
    memo: opts.memo,
    openedAt: now.toISOString(),
  };

  const receipt = await e.write({
    collection: "com.etzhayyim.apps.payment.escrowOpened",
    record: record as unknown as Record<string, unknown>,
  });

  return {
    escrowIntentUri: receipt.uri,
    intentOnly: true,
    fundsMoved: false,
  };
}

export interface RefundIntentOpts {
  escrowIntentUri: string;
  productionOrderUri: string;
  reason: string;
  refundedByDid: string;
}

/**
 * Cancel a deferred-payment intent record (AT record only; no USDC was
 * ever moved or refunded on-chain). Consumers must treat this strictly
 * as intent cancellation, never as a deposited or refunded balance.
 */
export async function refundIntent(
  e: KotobaIntentWriteClient,
  opts: RefundIntentOpts
): Promise<{
  escrowRefundUri: string;
  intentOnly: true;
  fundsMoved: false;
  cancellationKind: "intent-cancelled-no-funds-moved";
}> {
  const record: EscrowRefundedRecord = {
    forEscrowUri: opts.escrowIntentUri,
    forProductionOrderUri: opts.productionOrderUri,
    reason: opts.reason,
    refundedAt: new Date().toISOString(),
    refundedByDid: opts.refundedByDid,
    // Phase 2: refundTxHash undefined (no on-chain tx). Phase 2b+:
    // populated by @etzhayyim/sdk escrowRelease() when SDK v0.2 ships.
  };

  const receipt = await e.write({
    collection: "com.etzhayyim.apps.payment.escrowRefunded",
    record: record as unknown as Record<string, unknown>,
  });

  return {
    escrowRefundUri: receipt.uri,
    intentOnly: true,
    fundsMoved: false,
    cancellationKind: "intent-cancelled-no-funds-moved",
  };
}
