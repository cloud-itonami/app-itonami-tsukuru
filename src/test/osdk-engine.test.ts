import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  TsukuruAuditRecord,
  TsukuruPurchaseOrder,
  TsukuruQualityInspection,
  TsukuruRfqInquiry,
  TsukuruShipment,
  TsukuruSupplierQuote,
  TsukuruTradeAssurance,
  attachDesignArtifact,
  awardSupplierQuote,
  createBotDraft,
  createRfqInquiry,
  manageTradeAssurance,
  placePurchaseOrder,
  publishRfqInquiry,
  recordAudit,
  recordQualityInspection,
  registerSupplier,
  submitSupplierQuote,
  updateProductionProgress,
  upsertShipment,
} from "@itonami/tsukuru-sdk";
import { openIntent, refundIntent } from "../../kotoba/src/escrow";
import { submitInspection, type KotobaPdsClient } from "../../kotoba/src/qualityInspection";
import { settleEscrow } from "../../kotoba/src/settle";
import { createInitialTsukuruSeed } from "../../ontology/seed";
import { extractValidationPreview } from "../components/TsukuruApp";
import { LocalFoundryV2Engine } from "../lib/local-foundry-v2";
import {
  CANONICAL_BOT_PROFILE_ID,
  computeBoundApprovalDigest,
  rankValidQuotes,
} from "../lib/semantic-ui-bridge";
import {
  DEFAULT_HUMAN_PRINCIPAL,
  createTsukuruBotClient,
  createTsukuruOsdkClient,
} from "../lib/tsukuru-osdk-client";

const FIXED_NOW_MS = Date.parse("2026-12-03T05:00:00.000Z");

function makeBundle() {
  const engine = new LocalFoundryV2Engine(undefined, () => FIXED_NOW_MS);
  return createTsukuruOsdkClient({
    engine,
    preferTauriBridge: false,
    principal: DEFAULT_HUMAN_PRINCIPAL,
  });
}

function collectFilesRecursive(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    if (entry === "sdk" || entry === "node_modules" || entry === "target") continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...collectFilesRecursive(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

describe("Tsukuru Palantir OSDK domain & security boundaries", () => {
  it("1. executes full B2B RFQ -> artifact -> publish -> quote rank -> award -> bound PO -> QC -> shipment -> deferred payment intent", async () => {
    const { client, engine } = makeBundle();

    await client(createRfqInquiry).applyAction({
      rfqId: "rfq:test-cnc-01",
      title: "CNC Heat Sink Housing 2000 pcs",
      schemaVersion: "itonami.tsukuru.rfq.v1",
      buyerId: "did:web:awai.network",
      hsCode: "761699",
      quantity: 2000,
      unit: "pcs",
      currency: "USD",
      incoterm: "FOB",
      deliveryCountry: "JP",
      quoteDeadline: "2026-12-20T00:00:00.000Z",
      fulfillmentMode: "mto",
      targetUnitPriceMicros: 15000000,
      certificationsRequiredCsv: "ISO-9001",
      state: "draft",
      createdAt: "2026-12-03T05:00:00.000Z",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    await client(attachDesignArtifact).applyAction({
      artifactId: "art:test-cnc-step",
      name: "heatsink-v1.step",
      rfqId: "rfq:test-cnc-01",
      kind: "step",
      sha256: "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789",
      yataverseCid: "bafybeiteststep01",
      sizeBytes: 245000,
      simStatus: "verified-dfm",
      uploadedBy: "did:web:awai.network",
      createdAt: "2026-12-03T05:00:00.000Z",
    });

    await client(publishRfqInquiry).applyAction({
      objectToModifyParameter: "rfq:test-cnc-01",
      state: "open",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    await client(submitSupplierQuote).applyAction({
      quoteId: "quote:test-a",
      supplierId: "did:web:hanoi-sheetmetal-works.vn",
      rfqId: "rfq:test-cnc-01",
      unitPriceMicros: 15500000,
      totalMicros: 31000000000,
      currency: "USD",
      incoterm: "FOB",
      moq: 500,
      leadTimeDays: 14,
      validUntil: "2026-12-28T00:00:00.000Z",
      toolingFeeMicros: 0,
      sampleLeadDays: 5,
      complianceVerified: true,
      notes: "Hanoi fast lead",
      state: "submitted",
      submittedAt: "2026-12-03T05:00:00.000Z",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    await client(submitSupplierQuote).applyAction({
      quoteId: "quote:test-b",
      supplierId: "did:web:kurogane-precision.jp",
      rfqId: "rfq:test-cnc-01",
      unitPriceMicros: 14500000,
      totalMicros: 29000000000,
      currency: "USD",
      incoterm: "FOB",
      moq: 500,
      leadTimeDays: 20,
      validUntil: "2026-12-28T00:00:00.000Z",
      toolingFeeMicros: 0,
      sampleLeadDays: 7,
      complianceVerified: true,
      notes: "Kurogane best total",
      state: "submitted",
      submittedAt: "2026-12-03T05:00:00.000Z",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    const rfqQuotes = engine
      .getSnapshot()
      .TsukuruSupplierQuote.filter((q) => q.rfqId === "rfq:test-cnc-01");
    const ranked = rankValidQuotes(rfqQuotes, FIXED_NOW_MS);
    expect(ranked.map((q) => q.quoteId)).toEqual(["quote:test-b", "quote:test-a"]);

    await client(awardSupplierQuote).applyAction({
      objectToModifyParameter: "rfq:test-cnc-01",
      awardedQuoteId: "quote:test-b",
      awardedSupplierId: "did:web:kurogane-precision.jp",
      state: "awarded",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    const digest = computeBoundApprovalDigest({
      buyerId: "did:web:awai.network",
      rfqId: "rfq:test-cnc-01",
      supplierId: "did:web:kurogane-precision.jp",
      unitPriceMicros: 14500000,
      quantity: 2000,
      currency: "USD",
      totalMicros: 29000000000,
    });

    await client(placePurchaseOrder).applyAction({
      orderId: "po:test-cnc-01",
      schemaVersion: "itonami.tsukuru.purchase-order.v1",
      rfqId: "rfq:test-cnc-01",
      quoteId: "quote:test-b",
      buyerId: "did:web:awai.network",
      supplierId: "did:web:kurogane-precision.jp",
      facilityId: "fac:osaka-higashi-01",
      quantity: 2000,
      unit: "pcs",
      unitPriceMicros: 14500000,
      totalMicros: 29000000000,
      currency: "USD",
      incoterm: "FOB",
      deliveryCountry: "JP",
      fulfillmentMode: "mto",
      leadTimeDays: 20,
      approvalDigestSha256: digest,
      approvedBy: "did:web:awai.network",
      approvedAt: "2026-12-03T05:00:00.000Z",
      escrowStatus: "intent-recorded-fail-closed",
      productionStage: "material-procurement",
      progressPct: 15,
      summary: "CNC Heat Sink PO",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    await client(updateProductionProgress).applyAction({
      objectToModifyParameter: "po:test-cnc-01",
      productionStage: "pre-shipment-qc",
      progressPct: 90,
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    await client(recordQualityInspection).applyAction({
      inspectionId: "qc:test-cnc-01",
      orderId: "po:test-cnc-01",
      inspectorOrg: "Awai QMS Lab",
      inspectionType: "pre-shipment-aql",
      aqlLevel: "Major 1.5",
      defectRatePct: 0.1,
      verdict: "pass",
      evidenceCid: "bafybeitestqccid01",
      findingsSummary: "All dimensions within tolerance",
      inspectedAt: "2026-12-03T05:00:00.000Z",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    await client(upsertShipment).applyAction({
      shipmentId: "shp:test-cnc-01",
      orderId: "po:test-cnc-01",
      incoterm: "FOB",
      carrier: "ONE",
      mode: "sea-fcl",
      originPort: "JP-OSA",
      destinationPort: "JP-TYO",
      hsCode: "761699",
      customsClearanceStatus: "export-cleared",
      trackingCode: "ONE-TEST-001",
      estimatedArrival: "2026-12-25T00:00:00.000Z",
      status: "in-transit",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    await client(manageTradeAssurance).applyAction({
      assuranceId: "ta:test-cnc-01",
      orderId: "po:test-cnc-01",
      buyerId: "did:web:awai.network",
      supplierId: "did:web:kurogane-precision.jp",
      amountMicros: 29000000000,
      currency: "USD",
      settlementRail: "deferred-usdc-escrow-intent",
      escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-test-01",
      milestoneCondition: "Post-QC manual buyer confirmation",
      disputeState: "none",
      disputeReason: "",
      wirePolicy: "fail-closed-manual-consent",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    const rfqPage = await client(TsukuruRfqInquiry).fetchPage({ $pageSize: 50 });
    const createdRfq = rfqPage.data.find((r) => r.rfqId === "rfq:test-cnc-01");
    expect(createdRfq?.state).toBe("ordered");

    const poPage = await client(TsukuruPurchaseOrder).fetchPage({ $pageSize: 50 });
    expect(poPage.data.find((p) => p.orderId === "po:test-cnc-01")?.progressPct).toBe(90);

    const qcPage = await client(TsukuruQualityInspection).fetchPage({ $pageSize: 50 });
    expect(qcPage.data.some((q) => q.inspectionId === "qc:test-cnc-01")).toBe(true);

    const shpPage = await client(TsukuruShipment).fetchPage({ $pageSize: 50 });
    expect(shpPage.data.some((s) => s.shipmentId === "shp:test-cnc-01")).toBe(true);

    const taPage = await client(TsukuruTradeAssurance).fetchPage({ $pageSize: 50 });
    expect(taPage.data.some((t) => t.assuranceId === "ta:test-cnc-01")).toBe(true);

    const auditPage = await client(TsukuruAuditRecord).fetchPage({ $pageSize: 50 });
    expect(auditPage.data.length).toBeGreaterThanOrEqual(11);
  });

  it("2. blocks BTO/MTO/CTO RFQ publish without CAD artifacts while allowing stock RFQ", async () => {
    const { client } = makeBundle();

    const invalidRes = await client(publishRfqInquiry).applyAction(
      { objectToModifyParameter: "rfq-20261203-pcba", state: "open" },
      { $validateOnly: true },
    );
    expect(invalidRes.result).toBe("INVALID");
    expect(invalidRes.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /MISSING_DESIGN_ARTIFACTS/,
    );

    await client(createRfqInquiry).applyAction({
      rfqId: "rfq:stock-item-01",
      title: "Standard Aluminum Spacers",
      schemaVersion: "itonami.tsukuru.rfq.v1",
      buyerId: "did:web:awai.network",
      hsCode: "761699",
      quantity: 1000,
      unit: "pcs",
      currency: "USD",
      incoterm: "FOB",
      deliveryCountry: "JP",
      quoteDeadline: "2026-12-20T00:00:00.000Z",
      fulfillmentMode: "stock",
      state: "draft",
    });

    const validStock = await client(publishRfqInquiry).applyAction(
      { objectToModifyParameter: "rfq:stock-item-01", state: "open" },
      { $validateOnly: true },
    );
    expect(validStock.result).toBe("VALID");
  });

  it("3. rejects self-quote, currency/incoterm mismatch, MOQ > quantity, and expired quote", async () => {
    const { client, engine } = makeBundle();

    await client(registerSupplier).applyAction({
      supplierId: "did:web:new-supplier-test.jp",
      legalName: "New Test Precision KK",
      countryCode: "JP",
      sanctionsStatus: "unverified-self-declared",
    });

    const seedSnapshot = engine.getSnapshot();
    const nonBlockedSeedSuppliers = seedSnapshot.TsukuruSupplier.filter(
      (s) => s.sanctionsStatus !== "blocked",
    );
    expect(nonBlockedSeedSuppliers.length).toBeGreaterThanOrEqual(4);
    for (const sup of nonBlockedSeedSuppliers) {
      expect(sup.sanctionsStatus).toBe("unverified-self-declared");
      expect(["self-declared-demo", "self-declared-unverified"]).toContain(
        sup.verificationTier,
      );
      expect(sup.exportControlTier).toBe("self-declared-unverified");
    }

    const selfQuote = await client(submitSupplierQuote).applyAction(
      {
        rfqId: "rfq-20261203-mk1",
        supplierId: "did:web:awai.network",
        unitPriceMicros: 18000000,
        currency: "USD",
        incoterm: "FOB",
        moq: 100,
        leadTimeDays: 10,
        validUntil: "2026-12-28T00:00:00.000Z",
      },
      { $validateOnly: true },
    );
    expect(selfQuote.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /SELF_QUOTE_FORBIDDEN/,
    );

    const badCurrency = await client(submitSupplierQuote).applyAction(
      {
        rfqId: "rfq-20261203-mk1",
        supplierId: "did:web:new-supplier-test.jp",
        unitPriceMicros: 18000000,
        currency: "EUR",
        incoterm: "FOB",
        moq: 100,
        leadTimeDays: 10,
        validUntil: "2026-12-28T00:00:00.000Z",
      },
      { $validateOnly: true },
    );
    expect(badCurrency.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /CURRENCY_MISMATCH/,
    );

    const badIncoterm = await client(submitSupplierQuote).applyAction(
      {
        rfqId: "rfq-20261203-mk1",
        supplierId: "did:web:new-supplier-test.jp",
        unitPriceMicros: 18000000,
        currency: "USD",
        incoterm: "DDP",
        moq: 100,
        leadTimeDays: 10,
        validUntil: "2026-12-28T00:00:00.000Z",
      },
      { $validateOnly: true },
    );
    expect(badIncoterm.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /INCOTERM_MISMATCH/,
    );

    const badMoq = await client(submitSupplierQuote).applyAction(
      {
        rfqId: "rfq-20261203-mk1",
        supplierId: "did:web:new-supplier-test.jp",
        unitPriceMicros: 18000000,
        currency: "USD",
        incoterm: "FOB",
        moq: 99999,
        leadTimeDays: 10,
        validUntil: "2026-12-28T00:00:00.000Z",
      },
      { $validateOnly: true },
    );
    expect(badMoq.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /MOQ_EXCEEDS_QUANTITY/,
    );

    const expired = await client(submitSupplierQuote).applyAction(
      {
        rfqId: "rfq-20261203-mk1",
        supplierId: "did:web:new-supplier-test.jp",
        unitPriceMicros: 18000000,
        currency: "USD",
        incoterm: "FOB",
        moq: 100,
        leadTimeDays: 10,
        validUntil: "2026-11-01T00:00:00.000Z",
      },
      { $validateOnly: true },
    );
    expect(expired.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /QUOTE_EXPIRED/,
    );
  });

  it("4. denies sanctioned/blocked suppliers across quotes and sample requests", async () => {
    const { client } = makeBundle();

    const blockedQuote = await client(submitSupplierQuote).applyAction(
      {
        rfqId: "rfq-20261203-mk1",
        supplierId: "did:web:restricted-foundry.invalid",
        unitPriceMicros: 10000000,
        currency: "USD",
        incoterm: "FOB",
        moq: 100,
        leadTimeDays: 10,
        validUntil: "2026-12-28T00:00:00.000Z",
      },
      { $validateOnly: true },
    );
    expect(blockedQuote.result).toBe("INVALID");
    expect(blockedQuote.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /SANCTIONS_BLOCKED_SUPPLIER/,
    );
  });

  it("5. rejects bound approval mismatch on place-purchase-order", async () => {
    const { client } = makeBundle();

    await client(awardSupplierQuote).applyAction({
      objectToModifyParameter: "rfq-20261203-mk1",
      awardedQuoteId: "quote:mk1-kurogane",
      awardedSupplierId: "did:web:kurogane-precision.jp",
      state: "awarded",
    });

    const badPo = await client(placePurchaseOrder).applyAction(
      {
        rfqId: "rfq-20261203-mk1",
        supplierId: "did:web:kurogane-precision.jp",
        approvedBy: "did:web:awai.network",
        unitPriceMicros: 19000000,
        quantity: 5000,
        currency: "USD",
        totalMicros: 95000000000,
        approvalDigestSha256: "0".repeat(64),
      },
      { $validateOnly: true },
    );
    expect(badPo.result).toBe("INVALID");
    expect(badPo.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /APPROVAL_MISMATCH/,
    );
  });

  it("6. enforces ISIC 4610 bot allowlist, bound principal, and canonical botProfileId", async () => {
    const { client, engine } = makeBundle();
    const botBundle = createTsukuruBotClient({
      engine,
      preferTauriBridge: false,
    });
    const initialSupplierCount = engine.getSnapshot().TsukuruSupplier.length;

    await botBundle.client(createBotDraft).applyAction({
      draftId: "draft:test-01",
      rfqId: "rfq-20261203-mk1",
      botProfileId: CANONICAL_BOT_PROFILE_ID,
      taskKind: "compare-quotes",
      inferenceRail: "itonami-on-device",
      summary: "Draft comparison",
      recommendedPayloadJson: "{}",
      approvalState: "draft-only",
      createdAt: "2026-12-03T05:00:00.000Z",
    });
    expect(
      engine
        .getSnapshot()
        .TsukuruBotDraft.some(
          (d) => d.draftId === "draft:test-01" && d.botProfileId === CANONICAL_BOT_PROFILE_ID,
        ),
    ).toBe(true);

    const botDraftInvalidTask = await botBundle.client(createBotDraft).applyAction(
      {
        draftId: "draft:test-bad",
        rfqId: "rfq-20261203-mk1",
        botProfileId: CANONICAL_BOT_PROFILE_ID,
        taskKind: "pay-supplier-automatically",
        inferenceRail: "itonami-on-device",
        summary: "Forbidden task",
        recommendedPayloadJson: "{}",
        approvalState: "draft-only",
      },
      { $validateOnly: true },
    );
    expect(botDraftInvalidTask.result).toBe("INVALID");
    expect(botDraftInvalidTask.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /BOT_MUTATION_FORBIDDEN/,
    );

    const botRegValidation = await botBundle.client(registerSupplier).applyAction(
      {
        supplierId: "did:web:unapproved-bot-supplier.jp",
        legalName: "Bot Blocked Supplier",
        countryCode: "JP",
      },
      { $validateOnly: true },
    );
    expect(botRegValidation.result).toBe("INVALID");
    expect(botRegValidation.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /BOT_MUTATION_FORBIDDEN/,
    );

    await expect(
      botBundle.client(registerSupplier).applyAction({
        supplierId: "did:web:unapproved-bot-supplier.jp",
        legalName: "Bot Blocked Supplier",
        countryCode: "JP",
      }),
    ).rejects.toThrow(/BOT_MUTATION_FORBIDDEN/);
    expect(engine.getSnapshot().TsukuruSupplier.length).toBe(initialSupplierCount);

    await expect(
      botBundle.client(awardSupplierQuote).applyAction({
        objectToModifyParameter: "rfq-20261203-mk1",
        awardedQuoteId: "quote:mk1-kurogane",
      }),
    ).rejects.toThrow(/BOT_MUTATION_FORBIDDEN/);

    const spoofedBotProfile = await botBundle.client(createBotDraft).applyAction(
      {
        draftId: "draft:spoofed",
        rfqId: "rfq-20261203-mk1",
        botProfileId: "bot-profile:spoofed",
        taskKind: "compare-quotes",
      },
      { $validateOnly: true },
    );
    expect(spoofedBotProfile.result).toBe("INVALID");
    expect(spoofedBotProfile.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /INVALID_BOT_PROFILE_ID/,
    );

    await expect(
      botBundle.client(createBotDraft).applyAction({
        draftId: "draft:spoofed-exec",
        rfqId: "rfq-20261203-mk1",
        botProfileId: "bot-profile:spoofed",
        taskKind: "compare-quotes",
      }),
    ).rejects.toThrow(/INVALID_BOT_PROFILE_ID/);

    await expect(
      botBundle.client(createBotDraft).applyAction({
        draftId: "draft:missing-profile-exec",
        rfqId: "rfq-20261203-mk1",
        botProfileId: "",
        taskKind: "compare-quotes",
      }),
    ).rejects.toThrow(/INVALID_BOT_PROFILE_ID/);

    const humanSpoofedProfile = await client(createBotDraft).applyAction(
      {
        draftId: "draft:human-spoofed",
        rfqId: "rfq-20261203-mk1",
        botProfileId: "bot-profile:spoofed",
        taskKind: "compare-quotes",
      },
      { $validateOnly: true },
    );
    expect(humanSpoofedProfile.result).toBe("INVALID");
    expect(humanSpoofedProfile.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /INVALID_BOT_PROFILE_ID/,
    );

    const unauthenticatedClient = createTsukuruOsdkClient({
      engine,
      preferTauriBridge: false,
    });
    await expect(
      unauthenticatedClient.client(registerSupplier).applyAction({
        supplierId: "did:web:anon-supplier.jp",
        legalName: "Anonymous Supplier",
        countryCode: "JP",
      }),
    ).rejects.toThrow(/MISSING_ACTOR_PRINCIPAL/);

    const directMissingPrincipal = await engine.handleRequest(
      "POST",
      "/api/v2/ontologies/ri.ontology.yataverse.ontology.tsukuru/actions/register-supplier/apply",
      {
        options: { mode: "VALIDATE_AND_EXECUTE" },
        parameters: {
          supplierId: "did:web:anon-supplier.jp",
          legalName: "Anonymous Supplier",
          countryCode: "JP",
        },
      },
    );
    expect(directMissingPrincipal.status).toBe(403);
    expect((directMissingPrincipal.body as { errorCode: string }).errorCode).toBe(
      "MISSING_ACTOR_PRINCIPAL",
    );

    const mismatchedPrincipal = await engine.handleRequest(
      "POST",
      "/api/v2/ontologies/ri.ontology.yataverse.ontology.tsukuru/actions/create-bot-draft/apply",
      {
        options: { mode: "VALIDATE_AND_EXECUTE" },
        parameters: {
          actorKind: "human",
          rfqId: "rfq-20261203-mk1",
          taskKind: "compare-quotes",
          botProfileId: CANONICAL_BOT_PROFILE_ID,
        },
      },
      {
        actorKind: "ai-agent",
        actorId: CANONICAL_BOT_PROFILE_ID,
        botProfileId: CANONICAL_BOT_PROFILE_ID,
      },
    );
    expect(mismatchedPrincipal.status).toBe(403);
    expect((mismatchedPrincipal.body as { errorCode: string }).errorCode).toBe(
      "ACTOR_PRINCIPAL_MISMATCH",
    );
  });

  it("7. blocks plaintext private keys, invalid Kagitaba refs, and auto-pay wires in deferred payment intent", async () => {
    const { client, engine } = makeBundle();
    const dynamicPem = ["-----BEGIN ", "PRIVATE KEY-----\nMII..."].join("");

    const pemAttempt = await client(manageTradeAssurance).applyAction(
      {
        orderId: "po:edge-2609-batch01",
        escrowWalletRef: dynamicPem,
        settlementRail: "deferred-usdc-escrow-intent",
        wirePolicy: "fail-closed-manual-consent",
      },
      { $validateOnly: true },
    );
    expect(pemAttempt.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /SECRET_MATERIAL_FORBIDDEN/,
    );

    const badRef = await client(manageTradeAssurance).applyAction(
      {
        orderId: "po:edge-2609-batch01",
        escrowWalletRef: "https://raw.example/wallet-key",
        settlementRail: "deferred-usdc-escrow-intent",
        wirePolicy: "fail-closed-manual-consent",
      },
      { $validateOnly: true },
    );
    expect(badRef.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /INVALID_KAGITABA_REF/,
    );

    const autoPay = await client(manageTradeAssurance).applyAction(
      {
        orderId: "po:edge-2609-batch01",
        escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        settlementRail: "auto-pay",
        wirePolicy: "fail-closed-manual-consent",
      },
      { $validateOnly: true },
    );
    expect(autoPay.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /LIVE_PAYMENT_WIRE_CLOSED/,
    );

    for (const unapprovedRail of ["base-direct-pay", "x402-auto", ""]) {
      const rejectedRail = await client(manageTradeAssurance).applyAction(
        {
          orderId: "po:edge-2609-batch01",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
          settlementRail: unapprovedRail,
          wirePolicy: "fail-closed-manual-consent",
        },
        { $validateOnly: true },
      );
      expect(rejectedRail.submissionCriteria[0]?.configuredFailureMessage).toMatch(
        /LIVE_PAYMENT_WIRE_CLOSED/,
      );
    }

    const badPolicy = await client(manageTradeAssurance).applyAction(
      {
        orderId: "po:edge-2609-batch01",
        escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        settlementRail: "deferred-usdc-escrow-intent",
        wirePolicy: "auto-release",
      },
      { $validateOnly: true },
    );
    expect(badPolicy.submissionCriteria[0]?.configuredFailureMessage).toMatch(
      /LIVE_PAYMENT_WIRE_CLOSED/,
    );

    const initialAssuranceCount = engine.getSnapshot().TsukuruTradeAssurance.length;
    const validateViaClient = client(manageTradeAssurance).applyAction as unknown as (
      params: Record<string, unknown>,
      opts?: { $validateOnly?: boolean },
    ) => Promise<{
      result?: string;
      submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
    }>;

    const exactMatchCases: Array<{
      label: string;
      params: Record<string, unknown>;
      testViaClient: boolean;
    }> = [
      {
        label: "missing both fields",
        params: {
          orderId: "po:edge-2609-batch01",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: true,
      },
      {
        label: "missing settlementRail",
        params: {
          orderId: "po:edge-2609-batch01",
          wirePolicy: "fail-closed-manual-consent",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: true,
      },
      {
        label: "missing wirePolicy",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: "deferred-usdc-escrow-intent",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: true,
      },
      {
        label: "null settlementRail",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: null,
          wirePolicy: "fail-closed-manual-consent",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: true,
      },
      {
        label: "null wirePolicy",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: "deferred-usdc-escrow-intent",
          wirePolicy: null,
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: true,
      },
      {
        label: "leading space settlementRail",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: " deferred-usdc-escrow-intent",
          wirePolicy: "fail-closed-manual-consent",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: true,
      },
      {
        label: "trailing space settlementRail",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: "deferred-usdc-escrow-intent ",
          wirePolicy: "fail-closed-manual-consent",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: true,
      },
      {
        label: "leading space wirePolicy",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: "deferred-usdc-escrow-intent",
          wirePolicy: " fail-closed-manual-consent",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: true,
      },
      {
        label: "trailing space wirePolicy",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: "deferred-usdc-escrow-intent",
          wirePolicy: "fail-closed-manual-consent ",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: true,
      },
      {
        label: "array settlementRail",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: ["deferred-usdc-escrow-intent"],
          wirePolicy: "fail-closed-manual-consent",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: false,
      },
      {
        label: "coercible toString object settlementRail",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: { toString: () => "deferred-usdc-escrow-intent" },
          wirePolicy: "fail-closed-manual-consent",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: false,
      },
      {
        label: "numeric settlementRail",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: 123,
          wirePolicy: "fail-closed-manual-consent",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: false,
      },
      {
        label: "boolean settlementRail",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: true,
          wirePolicy: "fail-closed-manual-consent",
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: false,
      },
      {
        label: "array wirePolicy",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: "deferred-usdc-escrow-intent",
          wirePolicy: ["fail-closed-manual-consent"],
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: false,
      },
      {
        label: "numeric wirePolicy",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: "deferred-usdc-escrow-intent",
          wirePolicy: 1,
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: false,
      },
      {
        label: "boolean wirePolicy",
        params: {
          orderId: "po:edge-2609-batch01",
          settlementRail: "deferred-usdc-escrow-intent",
          wirePolicy: false,
          escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        },
        testViaClient: false,
      },
    ];

    for (const tc of exactMatchCases) {
      if (tc.testViaClient) {
        const clientRes = await validateViaClient(tc.params, { $validateOnly: true });
        expect(clientRes.result, tc.label).toBe("INVALID");
        expect(
          clientRes.submissionCriteria?.[0]?.configuredFailureMessage,
          tc.label,
        ).toMatch(/LIVE_PAYMENT_WIRE_CLOSED/);
      }
      for (const mode of ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const) {
        const rawRes = await engine.handleRequest(
          "POST",
          "/api/v2/ontologies/ri.ontology.yataverse.ontology.tsukuru/actions/manage-trade-assurance/apply",
          { options: { mode }, parameters: tc.params },
          DEFAULT_HUMAN_PRINCIPAL,
        );
        expect(rawRes.status, `${tc.label} (${mode})`).toBe(200);
        const body = rawRes.body as {
          validation?: {
            result?: string;
            submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
          };
        };
        expect(body.validation?.result, `${tc.label} (${mode})`).toBe("INVALID");
        expect(
          body.validation?.submissionCriteria?.[0]?.configuredFailureMessage,
          `${tc.label} (${mode})`,
        ).toMatch(/LIVE_PAYMENT_WIRE_CLOSED/);
      }
    }
    expect(engine.getSnapshot().TsukuruTradeAssurance.length).toBe(initialAssuranceCount);

    // escrowWalletRef leading/trailing whitespace, missing, null, and non-string must fail closed
    // with INVALID_KAGITABA_REF in BOTH VALIDATE_ONLY and VALIDATE_AND_EXECUTE modes.
    const invalidEscrowRefCases: Array<{ label: string; escrowWalletRef?: unknown }> = [
      { label: "leading and trailing space", escrowWalletRef: " kagitaba://buyer-self-vault/payment-intent-1 " },
      { label: "trailing space", escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-1 " },
      { label: "leading space", escrowWalletRef: " kagitaba://buyer-self-vault/payment-intent-1" },
      { label: "missing escrowWalletRef" },
      { label: "null escrowWalletRef", escrowWalletRef: null },
      { label: "array escrowWalletRef", escrowWalletRef: ["kagitaba://buyer-self-vault/payment-intent-1"] },
      {
        label: "coercible object escrowWalletRef",
        escrowWalletRef: { toString: () => "kagitaba://buyer-self-vault/payment-intent-1" },
      },
    ];
    for (const tc of invalidEscrowRefCases) {
      const params: Record<string, unknown> = {
        orderId: "po:edge-2609-batch01",
        settlementRail: "deferred-usdc-escrow-intent",
        wirePolicy: "fail-closed-manual-consent",
      };
      if ("escrowWalletRef" in tc) {
        params.escrowWalletRef = tc.escrowWalletRef;
      }
      for (const mode of ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const) {
        const rawRes = await engine.handleRequest(
          "POST",
          "/api/v2/ontologies/ri.ontology.yataverse.ontology.tsukuru/actions/manage-trade-assurance/apply",
          { options: { mode }, parameters: params },
          DEFAULT_HUMAN_PRINCIPAL,
        );
        expect(rawRes.status, `${tc.label} (${mode})`).toBe(200);
        const body = rawRes.body as {
          validation?: {
            result?: string;
            submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
          };
        };
        expect(body.validation?.result, `${tc.label} (${mode})`).toBe("INVALID");
        expect(
          body.validation?.submissionCriteria?.[0]?.configuredFailureMessage,
          `${tc.label} (${mode})`,
        ).toMatch(/INVALID_KAGITABA_REF/);
      }
    }
    expect(engine.getSnapshot().TsukuruTradeAssurance.length).toBe(initialAssuranceCount);
  });

  it("8. fails closed on yataverse-loopback mutations when loopback or live trade wire is unavailable", async () => {
    const bundle = createTsukuruOsdkClient({
      preferTauriBridge: false,
      principal: DEFAULT_HUMAN_PRINCIPAL,
    });
    await bundle.client(publishRfqInquiry).applyAction(
      {
        objectToModifyParameter: "rfq-20261203-pcba",
        state: "open",
      },
      { $validateOnly: true },
    );

    const originalTauri = window.__TAURI_INTERNALS__;
    let postInvokeCalls = 0;
    const loopbackEngine = new LocalFoundryV2Engine(undefined, () => FIXED_NOW_MS);
    window.__TAURI_INTERNALS__ = {
      invoke: async <T,>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
        if (cmd !== "tsukuru_osdk_request") {
          throw new Error(`Unexpected cmd: ${cmd}`);
        }
        const req = args?.request as {
          method: string;
          path: string;
          body?: Record<string, unknown>;
        };
        if (req.method !== "GET") {
          postInvokeCalls += 1;
        }
        const localRes = await loopbackEngine.handleRequest(req.method, req.path, req.body);
        return {
          status: localRes.status,
          route: "yataverse-loopback",
          body: localRes.body,
          fallbackReason: null,
        } as T;
      },
    };
    try {
      const loopbackBundle = createTsukuruOsdkClient({
        engine: loopbackEngine,
        preferTauriBridge: true,
        principal: DEFAULT_HUMAN_PRINCIPAL,
      });

      await expect(
        loopbackBundle.runWithBoundRoute("yataverse-loopback", (boundClient) =>
          boundClient(publishRfqInquiry).applyAction({
            objectToModifyParameter: "rfq-20261203-pcba",
            state: "open",
          }),
        ),
      ).rejects.toThrow(/LIVE_TRADE_WIRE_CLOSED/);

      await expect(
        loopbackBundle.client(publishRfqInquiry).applyAction({
          objectToModifyParameter: "rfq-20261203-pcba",
          state: "open",
        }),
      ).rejects.toThrow(/LIVE_TRADE_WIRE_CLOSED/);

      expect(postInvokeCalls).toBe(0);
    } finally {
      window.__TAURI_INTERNALS__ = originalTauri;
    }

    const nonTradeLoopback = createTsukuruOsdkClient({
      preferTauriBridge: false,
      principal: DEFAULT_HUMAN_PRINCIPAL,
    });
    await expect(
      nonTradeLoopback.runWithBoundRoute("yataverse-loopback", (boundClient) =>
        boundClient(TsukuruRfqInquiry).fetchPage({ $pageSize: 10 }),
      ),
    ).rejects.toThrow(/ROUTE_UNAVAILABLE_FAIL_CLOSED/);
  });

  it("9. preserves canonical ISIC 4610 profile provenance and the records of the retired agent profiles", () => {
    const root = join(process.cwd());
    const profileJson = JSON.parse(
      readFileSync(join(root, "profiles", "business-bot-profile.json"), "utf8"),
    ) as {
      profile: {
        profile_id: string;
        business_blueprint: { governor: string };
        provisioning: { state: string };
      };
    };
    expect(profileJson.profile.profile_id).toBe("bot-profile:cloud-itonami-isic-4610");
    expect(profileJson.profile.business_blueprint.governor).toBe("commission-broker-governor");
    expect(profileJson.profile.provisioning.state).toBe("blueprint-only");

    // The profile tree moved into these records (KOTOBA-262).
    const records = readFileSync(join(root, "ontology", "agent-profile-records.json"), "utf8");
    for (const id of ["tsukuru-design-review", "tsukuru-rfq", "tsukuru-sim"]) expect(records).toContain(id);
  });

  it("10. passes G2 hygiene scan with zero forbidden legacy design tokens across src and ontology", () => {
    const root = process.cwd();
    const files = [
      ...collectFilesRecursive(join(root, "src")),
      ...collectFilesRecursive(join(root, "ontology")),
      join(root, "index.html"),
    ];
    const forbidden = new RegExp(
      ["jp-go" + "-dds", "dds\\" + ".css", "dds\\" + ".lock", "dads" + "-", "dds" + "-ext-"].join(
        "|",
      ),
      "i",
    );
    for (const file of files) {
      const content = readFileSync(file, "utf8");
      expect(forbidden.test(content), `Forbidden token found in ${file}`).toBe(false);
    }
  });

  it("11. enforces execution-side LIVE_TRADE_WIRE_CLOSED across mutating actions even if client gate is enabled", async () => {
    const seed = createInitialTsukuruSeed();
    const pcbaRfq = seed.TsukuruRfqInquiry.find((r) => r.rfqId === "rfq-20261203-pcba");
    if (pcbaRfq) {
      pcbaRfq.fulfillmentMode = "stock";
    }
    seed.TsukuruRfqInquiry.push({
      rfqId: "rfq-20261203-awarded",
      title: "Awarded Fixture RFQ",
      schemaVersion: "itonami.tsukuru.rfq.v1",
      buyerId: "did:web:awai.network",
      hsCode: "761699",
      quantity: 10,
      unit: "pcs",
      currency: "USD",
      incoterm: "FOB",
      deliveryCountry: "JP",
      quoteDeadline: "2026-12-30T00:00:00.000Z",
      fulfillmentMode: "stock",
      targetUnitPriceMicros: 1000000,
      certificationsRequiredCsv: "ISO-9001",
      state: "awarded",
      awardedSupplierId: "did:web:kurogane-precision.jp",
      awardedQuoteId: "quote:awarded-01",
      approvalDigestSha256: "",
      createdAt: "2026-12-03T05:00:00.000Z",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });
    seed.TsukuruSupplierQuote.push({
      quoteId: "quote:awarded-01",
      supplierId: "did:web:kurogane-precision.jp",
      rfqId: "rfq-20261203-awarded",
      unitPriceMicros: 1000000,
      totalMicros: 10000000,
      currency: "USD",
      incoterm: "FOB",
      moq: 1,
      leadTimeDays: 14,
      validUntil: "2026-12-30T00:00:00.000Z",
      toolingFeeMicros: 0,
      sampleLeadDays: 5,
      complianceVerified: true,
      notes: "Awarded test quote",
      state: "submitted",
      submittedAt: "2026-12-03T05:00:00.000Z",
      updatedAt: "2026-12-03T05:00:00.000Z",
    });

    const guardedEngine = new LocalFoundryV2Engine(seed, () => FIXED_NOW_MS, {
      enforceLiveTradeWireClosed: true,
      liveTradeWireEnabled: false,
    });
    const bypassedClientBundle = createTsukuruOsdkClient({
      engine: guardedEngine,
      preferTauriBridge: false,
      liveTradeWireEnabled: true,
      principal: DEFAULT_HUMAN_PRINCIPAL,
    });

    await expect(
      bypassedClientBundle.client(publishRfqInquiry).applyAction({
        objectToModifyParameter: "rfq-20261203-pcba",
        state: "open",
      }),
    ).rejects.toThrow(/LIVE_TRADE_WIRE_CLOSED/);

    await expect(
      bypassedClientBundle.client(awardSupplierQuote).applyAction({
        objectToModifyParameter: "rfq-20261203-mk1",
        awardedQuoteId: "quote:mk1-kurogane",
      }),
    ).rejects.toThrow(/LIVE_TRADE_WIRE_CLOSED/);

    const digest = computeBoundApprovalDigest({
      buyerId: "did:web:awai.network",
      rfqId: "rfq-20261203-awarded",
      supplierId: "did:web:kurogane-precision.jp",
      unitPriceMicros: 1000000,
      quantity: 10,
      currency: "USD",
      totalMicros: 10000000,
    });
    await expect(
      bypassedClientBundle.client(placePurchaseOrder).applyAction({
        orderId: "po:awarded-01",
        rfqId: "rfq-20261203-awarded",
        quoteId: "quote:awarded-01",
        buyerId: "did:web:awai.network",
        supplierId: "did:web:kurogane-precision.jp",
        unitPriceMicros: 1000000,
        quantity: 10,
        currency: "USD",
        totalMicros: 10000000,
        approvedBy: "did:web:awai.network",
        approvalDigestSha256: digest,
      }),
    ).rejects.toThrow(/LIVE_TRADE_WIRE_CLOSED/);

    await expect(
      bypassedClientBundle.client(manageTradeAssurance).applyAction({
        assuranceId: "ta:blocked-01",
        orderId: "po:edge-2609-batch01",
        buyerId: "did:web:awai.network",
        supplierId: "did:web:formosa-smt-thermal.tw",
        amountMicros: 18750000000,
        currency: "USD",
        settlementRail: "deferred-usdc-escrow-intent",
        escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-02",
        milestoneCondition: "Post-QC manual buyer consent",
        disputeState: "none",
        disputeReason: "",
        wirePolicy: "fail-closed-manual-consent",
        updatedAt: "2026-12-03T05:00:00.000Z",
      }),
    ).rejects.toThrow(/LIVE_TRADE_WIRE_CLOSED/);
  });

  it("12. disables kotoba direct EOA pay() settlement & qualityInspection trigger, and marks intent helpers non-custodial", async () => {
    const dummyPrivateKey = ("0x" + "11".repeat(32)) as `0x${string}`;
    const dummyAddr = ("0x" + "22".repeat(20)) as `0x${string}`;
    const orderUri = "at://did:plc:buyer/com.etzhayyim.apps.tsukuru.productionOrder/1";
    const intentUri = "at://did:plc:buyer/com.etzhayyim.apps.payment.escrowOpened/1";

    await expect(
      settleEscrow({
        to: dummyAddr,
        privateKey: dummyPrivateKey,
        payment: { method: "escrow_intent", amountUsdcMicros: 1_000_000 },
        productionOrderUri: orderUri,
        escrowIntentUri: intentUri,
      }),
    ).rejects.toThrow(/LIVE_PAYMENT_WIRE_CLOSED/);

    const writes: Array<{ collection: string; record: Record<string, unknown>; rkey?: string }> = [];
    const reads: Array<{ collection: string; rkey?: string }> = [];
    let writeSeq = 0;

    const mockPds: KotobaPdsClient = {
      async write(input) {
        writeSeq += 1;
        writes.push(input);
        return { uri: `at://did:plc:buyer/${input.collection}/${writeSeq}` };
      },
      async read(input) {
        reads.push({ collection: input.collection, rkey: input.rkey });
        return { records: [] };
      },
    };

    const inspectionOut = await submitInspection(
      mockPds,
      {
        productionOrderUri: orderUri,
        inspectorDid: "did:plc:inspector",
        result: "pass",
      },
      {
        manufacturerWallet: dummyAddr,
        buyerPrivateKey: dummyPrivateKey,
        rpcUrl: "https://sepolia.base.org",
      },
    );

    expect(writes).toHaveLength(1);
    expect(writes[0]?.collection).toBe("com.etzhayyim.apps.tsukuru.qualityInspection");
    expect(reads).toHaveLength(0);
    expect(inspectionOut.status).toBe("recorded");
    expect(inspectionOut.paymentSentUri).toBeUndefined();
    expect(inspectionOut.txHash).toBeUndefined();
    expect(inspectionOut.error).toMatch(/LIVE_PAYMENT_WIRE_CLOSED/);

    const opened = await openIntent(mockPds, {
      to: dummyAddr,
      payment: { method: "escrow_intent", amountUsdcMicros: 1_000_000 },
      forUri: orderUri,
    });
    expect(opened.intentOnly).toBe(true);
    expect(opened.fundsMoved).toBe(false);

    const refunded = await refundIntent(mockPds, {
      escrowIntentUri: opened.escrowIntentUri,
      productionOrderUri: orderUri,
      reason: "buyer-cancelled",
      refundedByDid: "did:plc:buyer",
    });
    expect(refunded.intentOnly).toBe(true);
    expect(refunded.fundsMoved).toBe(false);
    expect(refunded.cancellationKind).toBe("intent-cancelled-no-funds-moved");
  });

  it("13. isolates overlapping bound routes per request, routes native local-inprocess through Rust host IPC, and requires explicit VALID", async () => {
    let releaseLocal!: () => void;
    const localGate = new Promise<void>((resolve) => {
      releaseLocal = resolve;
    });

    const originalTauri = window.__TAURI_INTERNALS__;
    let loopbackOnline = true;
    let totalInvokeCalls = 0;
    let loopbackPostInvokeCalls = 0;
    let localInprocessInvokeCalls = 0;
    let unboundReadEngine: LocalFoundryV2Engine | null = null;
    window.__TAURI_INTERNALS__ = {
      invoke: async <T,>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
        totalInvokeCalls += 1;
        if (cmd !== "tsukuru_osdk_request") {
          throw new Error(`Unexpected invoke: ${cmd}`);
        }
        const req = args?.request as {
          method: string;
          path: string;
          body?: Record<string, unknown>;
          expectedRoute?: string;
        };
        if (req.expectedRoute === "local-inprocess") {
          localInprocessInvokeCalls += 1;
          return {
            status: 501,
            route: "local-inprocess",
            body: { errorCode: "LOCAL_HOST_STORE_DELEGATED_TO_FRONTEND" },
            fallbackReason: null,
            authorizedPrincipal: DEFAULT_HUMAN_PRINCIPAL,
          } as T;
        }
        if (req.method !== "GET") {
          loopbackPostInvokeCalls += 1;
        }
        if (loopbackOnline && req.method === "GET" && unboundReadEngine) {
          const res = await unboundReadEngine.handleRequest(req.method, req.path, req.body);
          return {
            status: res.status,
            route: "yataverse-loopback",
            body: res.body,
            fallbackReason: null,
            authorizedPrincipal: DEFAULT_HUMAN_PRINCIPAL,
          } as T;
        }
        return {
          status: 501,
          route: "local-inprocess",
          body: { errorCode: "LOCAL_HOST_STORE_DELEGATED_TO_FRONTEND" },
          fallbackReason: "loopback unreachable (test)",
          authorizedPrincipal: DEFAULT_HUMAN_PRINCIPAL,
        } as T;
      },
    };

    try {
      const bundle = createTsukuruOsdkClient({
        preferTauriBridge: true,
        principal: DEFAULT_HUMAN_PRINCIPAL,
      });
      unboundReadEngine = bundle.engine;

      // Concurrent overlapping calls: native local-inprocess traverses Rust host IPC (returning 501 + authorizedPrincipal)
      // before delegating to TS engine, while yataverse-loopback fails closed independently with LIVE_TRADE_WIRE_CLOSED (0 loopback POST calls).
      const localPromise = bundle.runWithBoundRoute("local-inprocess", async (boundClient) => {
        await localGate;
        const page = await boundClient(TsukuruRfqInquiry).fetchPage({ $pageSize: 5 });
        const check = await boundClient(registerSupplier).applyAction(
          {
            supplierId: "did:web:desktop-local-test.jp",
            legalName: "Desktop Local Engine Supplier",
            countryCode: "JP",
          },
          { $validateOnly: true },
        );
        await boundClient(registerSupplier).applyAction({
          supplierId: "did:web:desktop-local-test.jp",
          legalName: "Desktop Local Engine Supplier",
          countryCode: "JP",
        });
        return { pageCount: page.data.length, validResult: check.result };
      });

      const loopbackBlockedPromise = bundle.runWithBoundRoute(
        "yataverse-loopback",
        (boundClient) =>
          boundClient(publishRfqInquiry).applyAction({
            objectToModifyParameter: "rfq-20261203-pcba",
            state: "open",
          }),
      );

      await expect(loopbackBlockedPromise).rejects.toThrow(/LIVE_TRADE_WIRE_CLOSED/);
      releaseLocal();
      const localOut = await localPromise;
      expect(localOut.pageCount).toBeGreaterThanOrEqual(2);
      expect(localOut.validResult).toBe("VALID");
      expect(localInprocessInvokeCalls).toBeGreaterThanOrEqual(4);
      expect(loopbackPostInvokeCalls).toBe(0);
      expect(
        bundle
          .engine
          .getSnapshot()
          .TsukuruSupplier.some((s) => s.supplierId === "did:web:desktop-local-test.jp"),
      ).toBe(true);

      // Loopback drops offline: unbound read probes Tauri bridge (metadata + objects = 2 invokes),
      // delegates on 501 with authorizedPrincipal, and flips routeState.
      loopbackOnline = false;
      const callsBeforeUnbound = totalInvokeCalls;
      const unboundPage = await bundle.client(TsukuruRfqInquiry).fetchPage({ $pageSize: 5 });
      expect(unboundPage.data.length).toBeGreaterThanOrEqual(2);
      expect(totalInvokeCalls).toBe(callsBeforeUnbound + 2);
      expect(bundle.getRouteState().route).toBe("local-inprocess");
      expect(bundle.getRouteState().fallbackReason).toMatch(/loopback unreachable/);

      // A bound loopback request now aborts BEFORE calling Tauri invoke due to pre-send route mismatch check.
      const callsBeforeMismatch = totalInvokeCalls;
      await expect(
        bundle.runWithBoundRoute("yataverse-loopback", (boundClient) =>
          boundClient(TsukuruRfqInquiry).fetchPage({ $pageSize: 5 }),
        ),
      ).rejects.toThrow(/ROUTE_MISMATCH_FAIL_CLOSED/);
      expect(totalInvokeCalls).toBe(callsBeforeMismatch);
    } finally {
      window.__TAURI_INTERNALS__ = originalTauri;
    }

    expect(extractValidationPreview(null, ["a"]).valid).toBe(false);
    expect(extractValidationPreview(undefined, ["a"]).valid).toBe(false);
    expect(extractValidationPreview({}, ["a"]).valid).toBe(false);
    expect(extractValidationPreview({ validation: {} }, ["a"]).valid).toBe(false);
    expect(extractValidationPreview({ validation: { result: "VALID" } }, ["a"])).toEqual({
      valid: true,
      previewLines: ["a"],
    });
  });

  it("14. requires authenticated principal without body fallback and enforces mismatches and local-inprocess boundaries", async () => {
    const engine = new LocalFoundryV2Engine(undefined, () => FIXED_NOW_MS);

    // Body params cannot supply a missing principal (no body fallback, no silent 'human' default).
    const bodySuppliedOnly = await engine.handleRequest(
      "POST",
      "/api/v2/ontologies/ri.ontology.yataverse.ontology.tsukuru/actions/register-supplier/apply",
      {
        options: { mode: "VALIDATE_AND_EXECUTE" },
        parameters: {
          actorKind: "human",
          actorId: "did:web:awai.network",
          supplierId: "did:web:no-principal-body.jp",
          legalName: "No Principal Body Supplier",
          countryCode: "JP",
        },
      },
      undefined,
    );
    expect(bodySuppliedOnly.status).toBe(403);
    expect((bodySuppliedOnly.body as { errorCode: string }).errorCode).toBe(
      "MISSING_ACTOR_PRINCIPAL",
    );

    // Missing actorId on principal fails closed.
    const missingActorId = await engine.handleRequest(
      "POST",
      "/api/v2/ontologies/ri.ontology.yataverse.ontology.tsukuru/actions/register-supplier/apply",
      {
        options: { mode: "VALIDATE_AND_EXECUTE" },
        parameters: {
          supplierId: "did:web:missing-actor-id.jp",
          legalName: "Missing ActorId Supplier",
          countryCode: "JP",
        },
      },
      { actorKind: "human", actorId: "   " },
    );
    expect(missingActorId.status).toBe(403);
    expect((missingActorId.body as { errorCode: string }).errorCode).toBe(
      "MISSING_ACTOR_PRINCIPAL",
    );

    // Mismatched actorId in parameters fails closed.
    const actorIdMismatch = await engine.handleRequest(
      "POST",
      "/api/v2/ontologies/ri.ontology.yataverse.ontology.tsukuru/actions/register-supplier/apply",
      {
        options: { mode: "VALIDATE_AND_EXECUTE" },
        parameters: {
          actorId: "did:web:spoofed-actor.invalid",
          supplierId: "did:web:mismatch-id.jp",
          legalName: "Mismatch ActorId Supplier",
          countryCode: "JP",
        },
      },
      DEFAULT_HUMAN_PRINCIPAL,
    );
    expect(actorIdMismatch.status).toBe(403);
    expect((actorIdMismatch.body as { errorCode: string }).errorCode).toBe(
      "ACTOR_PRINCIPAL_MISMATCH",
    );

    // Mismatched actorKind in parameters fails closed.
    const actorKindMismatch = await engine.handleRequest(
      "POST",
      "/api/v2/ontologies/ri.ontology.yataverse.ontology.tsukuru/actions/register-supplier/apply",
      {
        options: { mode: "VALIDATE_AND_EXECUTE" },
        parameters: {
          actorKind: "ai-agent",
          supplierId: "did:web:mismatch-kind.jp",
          legalName: "Mismatch ActorKind Supplier",
          countryCode: "JP",
        },
      },
      DEFAULT_HUMAN_PRINCIPAL,
    );
    expect(actorKindMismatch.status).toBe(403);
    expect((actorKindMismatch.body as { errorCode: string }).errorCode).toBe(
      "ACTOR_PRINCIPAL_MISMATCH",
    );

    // Mismatched botProfileId on non-bot-draft action fails closed.
    const botProfileMismatch = await engine.handleRequest(
      "POST",
      "/api/v2/ontologies/ri.ontology.yataverse.ontology.tsukuru/actions/register-supplier/apply",
      {
        options: { mode: "VALIDATE_AND_EXECUTE" },
        parameters: {
          botProfileId: "bot-profile:spoofed",
          supplierId: "did:web:mismatch-profile.jp",
          legalName: "Mismatch Profile Supplier",
          countryCode: "JP",
        },
      },
      DEFAULT_HUMAN_PRINCIPAL,
    );
    expect(botProfileMismatch.status).toBe(403);
    expect((botProfileMismatch.body as { errorCode: string }).errorCode).toBe(
      "INVALID_BOT_PROFILE_ID",
    );

    // Bot attempting human-only action on explicit local-inprocess bound route is rejected.
    const botBundle = createTsukuruBotClient({ engine, preferTauriBridge: false });
    await expect(
      botBundle.runWithBoundRoute("local-inprocess", (boundClient) =>
        boundClient(registerSupplier).applyAction({
          supplierId: "did:web:bot-local-blocked.jp",
          legalName: "Bot Local Blocked",
          countryCode: "JP",
        }),
      ),
    ).rejects.toThrow(/BOT_MUTATION_FORBIDDEN/);
  });

  it("15. mints unique auditIds on record-audit ignoring caller params and defaults register-supplier certificationsCsv to empty string", async () => {
    const { client, engine } = makeBundle();
    const beforeAuditIds = new Set(engine.getSnapshot().TsukuruAuditRecord.map((a) => a.auditId));

    // Caller tries to collide with seeded auditId and repeat same auditId twice.
    await client(recordAudit).applyAction({
      auditId: "audit:seed-tsukuru-0001",
      actionApiName: "record-audit",
      targetObjectType: "TsukuruAuditRecord",
      targetId: "target-1",
      summary: "First server-minted audit",
    });
    await client(recordAudit).applyAction({
      auditId: "audit:seed-tsukuru-0001",
      actionApiName: "record-audit",
      targetObjectType: "TsukuruAuditRecord",
      targetId: "target-2",
      summary: "Second server-minted audit",
    });

    const audits = engine.getSnapshot().TsukuruAuditRecord;
    const allAuditIds = audits.map((a) => a.auditId);
    expect(new Set(allAuditIds).size).toBe(allAuditIds.length);
    const newlyCreated = audits.filter((a) => !beforeAuditIds.has(a.auditId));
    expect(newlyCreated).toHaveLength(2);
    expect(newlyCreated[0]?.auditId).not.toBe("audit:seed-tsukuru-0001");
    expect(newlyCreated[1]?.auditId).not.toBe("audit:seed-tsukuru-0001");
    expect(newlyCreated[0]?.auditId).not.toBe(newlyCreated[1]?.auditId);

    // register-supplier with omitted or empty certificationsCsv stores "" (undeclared), not "ISO-9001".
    await client(registerSupplier).applyAction({
      supplierId: "did:web:no-certs-omitted.jp",
      legalName: "No Certs Omitted KK",
      countryCode: "JP",
    });
    await client(registerSupplier).applyAction({
      supplierId: "did:web:no-certs-empty.jp",
      legalName: "No Certs Empty KK",
      countryCode: "JP",
      certificationsCsv: "   ",
    });
    await client(registerSupplier).applyAction({
      supplierId: "did:web:explicit-certs.jp",
      legalName: "Explicit Certs KK",
      countryCode: "JP",
      certificationsCsv: "ISO-9001,RoHS",
    });

    const suppliers = engine.getSnapshot().TsukuruSupplier;
    expect(
      suppliers.find((s) => s.supplierId === "did:web:no-certs-omitted.jp")?.certificationsCsv,
    ).toBe("");
    expect(
      suppliers.find((s) => s.supplierId === "did:web:no-certs-empty.jp")?.certificationsCsv,
    ).toBe("");
    expect(
      suppliers.find((s) => s.supplierId === "did:web:explicit-certs.jp")?.certificationsCsv,
    ).toBe("ISO-9001,RoHS");
  });

  it("16. omits caller principal on default native client and enforces strict Rust-parity IPC principal consistency", async () => {
    const originalTauri = window.__TAURI_INTERNALS__;
    type HostPrincipal = {
      actorKind: "human" | "ai-agent";
      actorId: string;
      botProfileId?: string;
    };

    let hostPrincipal: HostPrincipal | null = null;
    let omitAuthorizedPrincipalOn501 = false;
    const seenRequests: Array<{
      method: string;
      path: string;
      expectedRoute?: string;
      actorKind?: string;
      actorId?: string;
      botProfileId?: string;
    }> = [];

    // Strict Rust-parity mock IPC matching src-tauri/src/osdk_bridge.rs rules.
    window.__TAURI_INTERNALS__ = {
      invoke: async <T,>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
        if (cmd !== "tsukuru_osdk_request") {
          throw new Error(`Unexpected invoke: ${cmd}`);
        }
        const req = args?.request as {
          method: string;
          path: string;
          expectedRoute?: string;
          actorKind?: string;
          actorId?: string;
          botProfileId?: string;
        };
        seenRequests.push({
          method: req.method,
          path: req.path,
          expectedRoute: req.expectedRoute,
          actorKind: req.actorKind,
          actorId: req.actorId,
          botProfileId: req.botProfileId,
        });

        if (!hostPrincipal) {
          return {
            status: 403,
            route: "yataverse-loopback",
            body: {
              errorName: "MISSING_ACTOR_PRINCIPAL",
              errorCode: "MISSING_ACTOR_PRINCIPAL",
              message:
                "MISSING_ACTOR_PRINCIPAL: Host-authenticated actor principal is required before OSDK delegation or forwarding.",
            },
            fallbackReason: "MISSING_ACTOR_PRINCIPAL",
          } as T;
        }

        if (req.actorKind !== undefined && req.actorKind !== hostPrincipal.actorKind) {
          return {
            status: 403,
            route: "yataverse-loopback",
            body: {
              errorName: "ACTOR_PRINCIPAL_MISMATCH",
              errorCode: "ACTOR_PRINCIPAL_MISMATCH",
              message: `ACTOR_PRINCIPAL_MISMATCH: Host actorKind '${hostPrincipal.actorKind}' mismatches caller actorKind '${req.actorKind}'`,
            },
            fallbackReason: "ACTOR_PRINCIPAL_MISMATCH",
          } as T;
        }
        if (req.actorId !== undefined && req.actorId !== hostPrincipal.actorId) {
          return {
            status: 403,
            route: "yataverse-loopback",
            body: {
              errorName: "ACTOR_PRINCIPAL_MISMATCH",
              errorCode: "ACTOR_PRINCIPAL_MISMATCH",
              message: `ACTOR_PRINCIPAL_MISMATCH: Host actorId '${hostPrincipal.actorId}' mismatches caller actorId '${req.actorId}'`,
            },
            fallbackReason: "ACTOR_PRINCIPAL_MISMATCH",
          } as T;
        }
        if (req.botProfileId !== undefined && req.botProfileId !== hostPrincipal.botProfileId) {
          return {
            status: 403,
            route: "yataverse-loopback",
            body: {
              errorName: "INVALID_BOT_PROFILE_ID",
              errorCode: "INVALID_BOT_PROFILE_ID",
              message: `INVALID_BOT_PROFILE_ID: Host botProfileId mismatches caller botProfileId '${req.botProfileId}'`,
            },
            fallbackReason: "INVALID_BOT_PROFILE_ID",
          } as T;
        }

        if (
          req.method === "POST" &&
          req.path.includes("/actions/") &&
          hostPrincipal.actorKind === "ai-agent" &&
          !req.path.includes("/actions/create-bot-draft/apply") &&
          !req.path.includes("/actions/createBotDraft/apply")
        ) {
          return {
            status: 403,
            route: "yataverse-loopback",
            body: {
              errorName: "BOT_MUTATION_FORBIDDEN",
              errorCode: "BOT_MUTATION_FORBIDDEN",
              message: `BOT_MUTATION_FORBIDDEN: ai-agent cannot execute '${req.path}'`,
            },
            fallbackReason: "BOT_MUTATION_FORBIDDEN",
          } as T;
        }

        return {
          status: 501,
          route: "local-inprocess",
          body: { errorCode: "LOCAL_HOST_STORE_DELEGATED_TO_FRONTEND" },
          fallbackReason: null,
          ...(omitAuthorizedPrincipalOn501 ? {} : { authorizedPrincipal: hostPrincipal }),
        } as T;
      },
    };

    try {
      const engine = new LocalFoundryV2Engine(undefined, () => FIXED_NOW_MS);
      const initialSupplierCount = engine.getSnapshot().TsukuruSupplier.length;
      const initialDraftCount = engine.getSnapshot().TsukuruBotDraft.length;

      // Product entrypoint client (matches src/main.tsx): zero caller-asserted principal & no DEFAULT_HUMAN_PRINCIPAL.
      const mainSource = readFileSync(join(process.cwd(), "src", "main.tsx"), "utf8");
      expect(mainSource).not.toContain("DEFAULT_HUMAN_PRINCIPAL");
      expect(mainSource).not.toMatch(/actorKind|actorId|botProfileId/);
      expect(mainSource).toContain("createTsukuruOsdkClient()");

      const nativeDefaultBundle = createTsukuruOsdkClient({
        engine,
      });

      // (1) Unauthenticated startup host (hostPrincipal = null) -> 403 MISSING_ACTOR_PRINCIPAL & 0 mutations.
      hostPrincipal = null;
      await expect(
        nativeDefaultBundle.runWithBoundRoute("local-inprocess", (boundClient) =>
          boundClient(registerSupplier).applyAction({
            supplierId: "did:web:unauth-native.jp",
            legalName: "Unauth Native",
            countryCode: "JP",
          }),
        ),
      ).rejects.toThrow(/MISSING_ACTOR_PRINCIPAL/);
      expect(engine.getSnapshot().TsukuruSupplier.length).toBe(initialSupplierCount);
      expect(seenRequests.length).toBeGreaterThan(0);
      for (const req of seenRequests) {
        expect(req.actorKind).toBeUndefined();
        expect(req.actorId).toBeUndefined();
        expect(req.botProfileId).toBeUndefined();
      }

      // (2) Host-authenticated DIFFERENT human DID (NOT did:web:awai.network):
      //     default native client omits caller principal headers, delegates with host-returned DID,
      //     succeeds, and records audit under did:web:buyer.example.jp.
      seenRequests.length = 0;
      hostPrincipal = {
        actorKind: "human",
        actorId: "did:web:buyer.example.jp",
      };
      await nativeDefaultBundle.runWithBoundRoute("local-inprocess", (boundClient) =>
        boundClient(registerSupplier).applyAction({
          supplierId: "did:web:buyer-verified-local.jp",
          legalName: "Buyer Verified Local KK",
          countryCode: "JP",
        }),
      );
      expect(seenRequests.length).toBeGreaterThan(0);
      for (const req of seenRequests) {
        expect(req.actorKind).toBeUndefined();
        expect(req.actorId).toBeUndefined();
        expect(req.botProfileId).toBeUndefined();
        expect(req.expectedRoute).toBe("local-inprocess");
      }
      let snapshot = engine.getSnapshot();
      expect(snapshot.TsukuruSupplier.length).toBe(initialSupplierCount + 1);
      expect(
        snapshot.TsukuruSupplier.some((s) => s.supplierId === "did:web:buyer-verified-local.jp"),
      ).toBe(true);
      expect(snapshot.TsukuruAuditRecord[0]?.actionApiName).toBe("register-supplier");
      expect(snapshot.TsukuruAuditRecord[0]?.actorKind).toBe("human");
      expect(snapshot.TsukuruAuditRecord[0]?.actorId).toBe("did:web:buyer.example.jp");

      // (3) Host-authenticated canonical ai-agent:
      //     default native client succeeds on create-bot-draft and fails closed on human-only register-supplier.
      seenRequests.length = 0;
      hostPrincipal = {
        actorKind: "ai-agent",
        actorId: CANONICAL_BOT_PROFILE_ID,
        botProfileId: CANONICAL_BOT_PROFILE_ID,
      };
      await nativeDefaultBundle.runWithBoundRoute("local-inprocess", (boundClient) =>
        boundClient(createBotDraft).applyAction({
          draftId: "draft:native-host-bot-01",
          rfqId: "rfq-20261203-mk1",
          botProfileId: CANONICAL_BOT_PROFILE_ID,
          taskKind: "compare-quotes",
          inferenceRail: "itonami-on-device",
          summary: "Native host-bound bot draft",
          recommendedPayloadJson: "{}",
          approvalState: "draft-only",
        }),
      );
      snapshot = engine.getSnapshot();
      expect(snapshot.TsukuruBotDraft.length).toBe(initialDraftCount + 1);
      expect(snapshot.TsukuruAuditRecord[0]?.actionApiName).toBe("create-bot-draft");
      expect(snapshot.TsukuruAuditRecord[0]?.actorKind).toBe("ai-agent");
      expect(snapshot.TsukuruAuditRecord[0]?.actorId).toBe(CANONICAL_BOT_PROFILE_ID);

      const supplierCountBeforeBotAttempt = snapshot.TsukuruSupplier.length;
      await expect(
        nativeDefaultBundle.runWithBoundRoute("local-inprocess", (boundClient) =>
          boundClient(registerSupplier).applyAction({
            supplierId: "did:web:bot-forbidden-native.jp",
            legalName: "Bot Forbidden Native",
            countryCode: "JP",
          }),
        ),
      ).rejects.toThrow(/BOT_MUTATION_FORBIDDEN/);
      expect(engine.getSnapshot().TsukuruSupplier.length).toBe(supplierCountBeforeBotAttempt);

      // (4) Client explicitly sending hardcoded DEFAULT_HUMAN_PRINCIPAL against did:web:buyer.example.jp
      //     fails closed with 403 ACTOR_PRINCIPAL_MISMATCH & 0 mutations.
      hostPrincipal = {
        actorKind: "human",
        actorId: "did:web:buyer.example.jp",
      };
      const mismatchedClientBundle = createTsukuruOsdkClient({
        engine,
        preferTauriBridge: true,
        principal: DEFAULT_HUMAN_PRINCIPAL,
      });
      const supplierCountBeforeMismatch = engine.getSnapshot().TsukuruSupplier.length;
      await expect(
        mismatchedClientBundle.runWithBoundRoute("local-inprocess", (boundClient) =>
          boundClient(registerSupplier).applyAction({
            supplierId: "did:web:mismatch-native.jp",
            legalName: "Mismatch Native",
            countryCode: "JP",
          }),
        ),
      ).rejects.toThrow(/ACTOR_PRINCIPAL_MISMATCH/);
      expect(engine.getSnapshot().TsukuruSupplier.length).toBe(supplierCountBeforeMismatch);

      // (5) IPC returns 501 without authorizedPrincipal -> fails closed with 403 MISSING_ACTOR_PRINCIPAL & 0 mutations.
      omitAuthorizedPrincipalOn501 = true;
      const supplierCountBeforeMissingPrincipal = engine.getSnapshot().TsukuruSupplier.length;
      await expect(
        nativeDefaultBundle.runWithBoundRoute("local-inprocess", (boundClient) =>
          boundClient(registerSupplier).applyAction({
            supplierId: "did:web:no-auth-principal-501.jp",
            legalName: "No Auth Principal 501",
            countryCode: "JP",
          }),
        ),
      ).rejects.toThrow(/MISSING_ACTOR_PRINCIPAL/);
      expect(engine.getSnapshot().TsukuruSupplier.length).toBe(supplierCountBeforeMissingPrincipal);
      omitAuthorizedPrincipalOn501 = false;
    } finally {
      window.__TAURI_INTERNALS__ = originalTauri;
    }
  });

  it("17. fails closed with zero LocalFoundryV2Engine fallback or state mutation when native bridge is unreachable or returns error status", async () => {
    const originalTauri = window.__TAURI_INTERNALS__;
    try {
      const engine = new LocalFoundryV2Engine(undefined, () => FIXED_NOW_MS);
      const initialSupplierCount = engine.getSnapshot().TsukuruSupplier.length;
      const initialAuditCount = engine.getSnapshot().TsukuruAuditRecord.length;

      // (a) Native bridge absent (window.__TAURI_INTERNALS__ undefined) -> default product client fails closed
      //     with zero direct fallback to LocalFoundryV2Engine and zero mutations.
      window.__TAURI_INTERNALS__ = undefined;
      const productBundle = createTsukuruOsdkClient({ engine });
      await expect(
        productBundle.client(TsukuruRfqInquiry).fetchPage({ $pageSize: 5 }),
      ).rejects.toThrow(/ROUTE_UNAVAILABLE_FAIL_CLOSED/);
      await expect(
        productBundle.runWithBoundRoute("local-inprocess", (boundClient) =>
          boundClient(registerSupplier).applyAction({
            supplierId: "did:web:no-bridge-fallback.jp",
            legalName: "No Bridge Fallback",
            countryCode: "JP",
          }),
        ),
      ).rejects.toThrow(/ROUTE_UNAVAILABLE_FAIL_CLOSED/);
      expect(engine.getSnapshot().TsukuruSupplier.length).toBe(initialSupplierCount);
      expect(engine.getSnapshot().TsukuruAuditRecord.length).toBe(initialAuditCount);

      // (b) Native bridge rejects/throws (IPC disconnected) -> fails closed on both default and local-inprocess routes
      //     with zero fallback and zero mutations.
      window.__TAURI_INTERNALS__ = {
        invoke: async () => {
          throw new Error("TAURI_IPC_DISCONNECTED");
        },
      };
      const throwingBundle = createTsukuruOsdkClient({ engine });
      await expect(
        throwingBundle.client(TsukuruRfqInquiry).fetchPage({ $pageSize: 5 }),
      ).rejects.toThrow(/TAURI_IPC_DISCONNECTED/);
      await expect(
        throwingBundle.runWithBoundRoute("local-inprocess", (boundClient) =>
          boundClient(registerSupplier).applyAction({
            supplierId: "did:web:ipc-throw-fallback.jp",
            legalName: "IPC Throw Fallback",
            countryCode: "JP",
          }),
        ),
      ).rejects.toThrow(/TAURI_IPC_DISCONNECTED/);
      expect(engine.getSnapshot().TsukuruSupplier.length).toBe(initialSupplierCount);
      expect(engine.getSnapshot().TsukuruAuditRecord.length).toBe(initialAuditCount);

      // (c) Native bridge returns 502 / 503 / 500 or non-local-inprocess 501 -> fails closed with zero fallback & zero mutations.
      for (const failureResp of [
        {
          status: 502,
          route: "yataverse-loopback",
          body: {
            errorName: "LOOPBACK_REDIRECT_FORBIDDEN",
            errorCode: "LOOPBACK_REDIRECT_FORBIDDEN",
            message: "LOOPBACK_REDIRECT_FORBIDDEN: redirect rejected",
          },
          fallbackReason: "LOOPBACK_REDIRECT_FORBIDDEN",
        },
        {
          status: 503,
          route: "yataverse-loopback",
          body: {
            errorName: "ROUTE_UNAVAILABLE_FAIL_CLOSED",
            errorCode: "ROUTE_UNAVAILABLE_FAIL_CLOSED",
            message: "ROUTE_UNAVAILABLE_FAIL_CLOSED: loopback unavailable",
          },
          fallbackReason: "ROUTE_UNAVAILABLE_FAIL_CLOSED",
        },
        {
          status: 500,
          route: "local-inprocess",
          body: {
            errorName: "INTERNAL_HOST_ERROR",
            errorCode: "INTERNAL_HOST_ERROR",
            message: "INTERNAL_HOST_ERROR: host failure",
          },
          fallbackReason: "INTERNAL_HOST_ERROR",
        },
        {
          status: 501,
          route: "yataverse-loopback",
          body: {
            errorName: "NOT_IMPLEMENTED",
            errorCode: "NOT_IMPLEMENTED",
            message: "NOT_IMPLEMENTED: loopback 501 must not fall back to local engine",
          },
          fallbackReason: null,
        },
      ]) {
        window.__TAURI_INTERNALS__ = {
          invoke: async <T,>() => failureResp as T,
        };
        const errBundle = createTsukuruOsdkClient({ engine });
        await expect(
          errBundle.runWithBoundRoute("local-inprocess", (boundClient) =>
            boundClient(registerSupplier).applyAction({
              supplierId: `did:web:err-${failureResp.status}.jp`,
              legalName: `Err ${failureResp.status}`,
              countryCode: "JP",
            }),
          ),
        ).rejects.toThrow();
        expect(engine.getSnapshot().TsukuruSupplier.length).toBe(initialSupplierCount);
        expect(engine.getSnapshot().TsukuruAuditRecord.length).toBe(initialAuditCount);
      }
    } finally {
      window.__TAURI_INTERNALS__ = originalTauri;
    }
  });
});
