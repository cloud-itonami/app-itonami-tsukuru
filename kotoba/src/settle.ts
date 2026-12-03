/**
 * tsukuru kotoba — settlement boundary (fail-closed in Tsukuru).
 *
 * Legacy direct EOA private-key settlement via `@etzhayyim/sdk pay()`
 * against Base mainnet is permanently disabled per AWAI-3244/3246/3903.
 * Production settlement requires Legal / Decision approval and explicit
 * per-order buyer consent bound to a single non-custodial nexus-x402 path.
 */

import type { PaymentIntent } from "./types.js";

export const LIVE_PAYMENT_WIRE_CLOSED_CODE = "LIVE_PAYMENT_WIRE_CLOSED" as const;

export interface SettleEscrowOpts {
  /** Manufacturer's recipient wallet (0x-prefixed Base address). */
  to: `0x${string}`;
  /** Legacy EOA key parameter kept solely for compile compatibility; never accepted for execution. */
  privateKey: `0x${string}`;
  /** USDC amount + token contract + chain from the order intent. */
  payment: PaymentIntent;
  /** AT URI of the productionOrder referencing the intent. */
  productionOrderUri: string;
  /** AT URI of the escrowOpened intent record. */
  escrowIntentUri: string;
  /** RPC URL override (ignored because direct settlement is disabled). */
  rpcUrl?: string;
  /** Optional PDS binding (ignored because direct settlement is disabled). */
  pds?: unknown;
}

/**
 * Disabled in Tsukuru: always fails closed with LIVE_PAYMENT_WIRE_CLOSED.
 */
export async function settleEscrow(_opts: SettleEscrowOpts): Promise<never> {
  throw new Error(
    "LIVE_PAYMENT_WIRE_CLOSED: Direct EOA private-key settlement via @etzhayyim/sdk pay() is disabled in Tsukuru (AWAI-3244/3246/3903). Use non-custodial nexus-x402 with explicit per-order buyer consent after Legal/Decision approval.",
  );
}
