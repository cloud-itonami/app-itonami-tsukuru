/**
 * tsukuru kotoba — qualityInspection submit + get (evidence-only).
 *
 * Quality inspection strictly records AQL / QC evidence to the buyer's
 * PDS (`com.etzhayyim.apps.tsukuru.qualityInspection`). Direct on-chain
 * settlement from inspection submission is disabled per AWAI-3244/3246.
 */

import type {
  GetInspectionsInput,
  GetInspectionsOutput,
  InspectionView,
  QualityInspectionRecord,
  SubmitInspectionInput,
  SubmitInspectionOutput,
} from "./types.js";

export interface KotobaPdsClient {
  write(input: {
    collection: string;
    record: Record<string, unknown>;
    rkey?: string;
  }): Promise<{ uri: string }>;
  read<T = Record<string, unknown>>(input: {
    collection: string;
    rkey?: string;
    cursor?: string;
    limit?: number;
  }): Promise<{
    records: Array<{ uri: string; value: T }>;
    cursor?: string;
  }>;
}

/**
 * Record quality inspection evidence only. Never initiates settlement or
 * mutates payment/order state; passing `settle` options yields a fail-closed
 * `LIVE_PAYMENT_WIRE_CLOSED` notice while still persisting the inspection record.
 */
export async function submitInspection(
  e: KotobaPdsClient,
  input: SubmitInspectionInput,
  settle?: {
    manufacturerWallet?: `0x${string}`;
    buyerPrivateKey?: `0x${string}`;
    rpcUrl?: string;
  },
): Promise<SubmitInspectionOutput> {
  if (!input.productionOrderUri || !input.inspectorDid || !input.result) {
    return {
      status: "recorded",
      inspectionUri: "",
      result: input.result,
      error: "missingRequiredFields",
    };
  }

  const record: QualityInspectionRecord = {
    productionOrderUri: input.productionOrderUri,
    inspectorDid: input.inspectorDid,
    inspectionType: input.inspectionType ?? "final",
    result: input.result,
    defectRatePpm: input.defectRatePpm,
    findings: input.findings,
    certificationsVerified: input.certificationsVerified,
    lotNumber: input.lotNumber,
    serialNumbers: input.serialNumbers,
    createdAt: new Date().toISOString(),
  };

  const writeReceipt = await e.write({
    collection: "com.etzhayyim.apps.tsukuru.qualityInspection",
    record: record as unknown as Record<string, unknown>,
  });
  const inspectionUri = writeReceipt.uri;

  const hasSettleAttempt = Boolean(
    settle?.manufacturerWallet || settle?.buyerPrivateKey || settle?.rpcUrl,
  );
  if (hasSettleAttempt) {
    return {
      status: "recorded",
      inspectionUri,
      result: input.result,
      error:
        "LIVE_PAYMENT_WIRE_CLOSED: quality inspection records evidence only; direct settlement from qualityInspection is disabled (AWAI-3244/3246).",
    };
  }

  return {
    status: "recorded",
    inspectionUri,
    result: input.result,
  };
}

/**
 * List quality inspections for a production order. Newest first.
 */
export async function getInspections(
  e: KotobaPdsClient,
  input: GetInspectionsInput,
): Promise<GetInspectionsOutput> {
  const limit = Math.min(input.limit ?? 50, 100);
  const resp = await e.read<QualityInspectionRecord>({
    collection: "com.etzhayyim.apps.tsukuru.qualityInspection",
    cursor: input.cursor,
    limit,
  });
  const items: InspectionView[] = resp.records
    .filter((r) => r.value.productionOrderUri === input.productionOrderUri)
    .map((r) => ({
      ...r.value,
      inspectionUri: r.uri,
    }));
  return {
    items,
    cursor: resp.cursor,
    total: items.length,
  };
}
