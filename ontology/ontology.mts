import {
  defineCreateObjectAction,
  defineLink,
  defineModifyObjectAction,
  defineObject,
} from "@osdk/maker";

const string = { type: "string" } as const;
const integer = { type: "integer" } as const;
const double = { type: "double" } as const;
const boolean = { type: "boolean" } as const;
const timestamp = { type: "timestamp" } as const;

export const tsukuruSupplier = defineObject({
  apiName: "TsukuruSupplier",
  displayName: "Tsukuru Supplier",
  pluralDisplayName: "Tsukuru Suppliers",
  primaryKeyPropertyApiName: "supplierId",
  titlePropertyApiName: "legalName",
  properties: {
    supplierId: string,
    legalName: string,
    did: string,
    countryCode: string,
    verificationTier: string,
    leiCode: string,
    trustScore: double,
    sanctionsStatus: string,
    exportControlTier: string,
    certificationsCsv: string,
    responseRatePct: double,
    onTimeDeliveryPct: double,
    yearsActive: integer,
    verifiedHeadCid: string,
    status: string,
    updatedAt: timestamp,
  },
});

export const tsukuruFactoryFacility = defineObject({
  apiName: "TsukuruFactoryFacility",
  displayName: "Tsukuru Factory Facility",
  pluralDisplayName: "Tsukuru Factory Facilities",
  primaryKeyPropertyApiName: "facilityId",
  titlePropertyApiName: "name",
  properties: {
    facilityId: string,
    name: string,
    supplierId: string,
    city: string,
    countryCode: string,
    isicCodesCsv: string,
    capabilitiesCsv: string,
    monthlyCapacityUnits: double,
    cleanroomClass: string,
    auditReportCid: string,
    auditStatus: string,
    updatedAt: timestamp,
  },
});

export const tsukuruCatalogListing = defineObject({
  apiName: "TsukuruCatalogListing",
  displayName: "Tsukuru Catalog Listing",
  pluralDisplayName: "Tsukuru Catalog Listings",
  primaryKeyPropertyApiName: "listingId",
  titlePropertyApiName: "title",
  properties: {
    listingId: string,
    title: string,
    supplierId: string,
    facilityId: string,
    category: string,
    hsCode: string,
    fulfillmentModesCsv: string,
    moq: double,
    unit: string,
    currency: string,
    incoterm: string,
    tier1MaxQty: double,
    tier1PriceMicros: double,
    tier2MaxQty: double,
    tier2PriceMicros: double,
    tier3PriceMicros: double,
    leadTimeDays: integer,
    sampleAvailable: boolean,
    samplePriceMicros: double,
    customizationSupported: boolean,
    cadTemplatesCsv: string,
    catalogCid: string,
    status: string,
    updatedAt: timestamp,
  },
});

export const tsukuruRfqInquiry = defineObject({
  apiName: "TsukuruRfqInquiry",
  displayName: "Tsukuru RFQ Inquiry",
  pluralDisplayName: "Tsukuru RFQ Inquiries",
  primaryKeyPropertyApiName: "rfqId",
  titlePropertyApiName: "title",
  properties: {
    rfqId: string,
    title: string,
    schemaVersion: string,
    buyerId: string,
    hsCode: string,
    quantity: double,
    unit: string,
    currency: string,
    incoterm: string,
    deliveryCountry: string,
    quoteDeadline: timestamp,
    fulfillmentMode: string,
    targetUnitPriceMicros: double,
    certificationsRequiredCsv: string,
    state: string,
    awardedSupplierId: string,
    awardedQuoteId: string,
    approvalDigestSha256: string,
    createdAt: timestamp,
    updatedAt: timestamp,
  },
});

export const tsukuruDesignArtifact = defineObject({
  apiName: "TsukuruDesignArtifact",
  displayName: "Tsukuru Design Artifact",
  pluralDisplayName: "Tsukuru Design Artifacts",
  primaryKeyPropertyApiName: "artifactId",
  titlePropertyApiName: "name",
  properties: {
    artifactId: string,
    name: string,
    rfqId: string,
    kind: string,
    sha256: string,
    yataverseCid: string,
    sizeBytes: double,
    simStatus: string,
    uploadedBy: string,
    createdAt: timestamp,
  },
});

export const tsukuruSupplierQuote = defineObject({
  apiName: "TsukuruSupplierQuote",
  displayName: "Tsukuru Supplier Quote",
  pluralDisplayName: "Tsukuru Supplier Quotes",
  primaryKeyPropertyApiName: "quoteId",
  titlePropertyApiName: "notes",
  properties: {
    quoteId: string,
    supplierId: string,
    rfqId: string,
    unitPriceMicros: double,
    totalMicros: double,
    currency: string,
    incoterm: string,
    moq: double,
    leadTimeDays: integer,
    validUntil: timestamp,
    toolingFeeMicros: double,
    sampleLeadDays: integer,
    complianceVerified: boolean,
    notes: string,
    state: string,
    submittedAt: timestamp,
    updatedAt: timestamp,
  },
});

export const tsukuruSampleRequest = defineObject({
  apiName: "TsukuruSampleRequest",
  displayName: "Tsukuru Sample Request",
  pluralDisplayName: "Tsukuru Sample Requests",
  primaryKeyPropertyApiName: "sampleId",
  titlePropertyApiName: "evaluationNotes",
  properties: {
    sampleId: string,
    rfqId: string,
    listingId: string,
    buyerId: string,
    supplierId: string,
    quantity: double,
    unitPriceMicros: double,
    currency: string,
    shippingIncoterm: string,
    state: string,
    trackingRef: string,
    evaluationNotes: string,
    updatedAt: timestamp,
  },
});

export const tsukuruPurchaseOrder = defineObject({
  apiName: "TsukuruPurchaseOrder",
  displayName: "Tsukuru Purchase Order",
  pluralDisplayName: "Tsukuru Purchase Orders",
  primaryKeyPropertyApiName: "orderId",
  titlePropertyApiName: "summary",
  properties: {
    orderId: string,
    schemaVersion: string,
    rfqId: string,
    quoteId: string,
    buyerId: string,
    supplierId: string,
    facilityId: string,
    quantity: double,
    unit: string,
    unitPriceMicros: double,
    totalMicros: double,
    currency: string,
    incoterm: string,
    deliveryCountry: string,
    fulfillmentMode: string,
    leadTimeDays: integer,
    approvalDigestSha256: string,
    approvedBy: string,
    approvedAt: timestamp,
    escrowStatus: string,
    productionStage: string,
    progressPct: integer,
    summary: string,
    updatedAt: timestamp,
  },
});

export const tsukuruQualityInspection = defineObject({
  apiName: "TsukuruQualityInspection",
  displayName: "Tsukuru Quality Inspection",
  pluralDisplayName: "Tsukuru Quality Inspections",
  primaryKeyPropertyApiName: "inspectionId",
  titlePropertyApiName: "findingsSummary",
  properties: {
    inspectionId: string,
    orderId: string,
    inspectorOrg: string,
    inspectionType: string,
    aqlLevel: string,
    defectRatePct: double,
    verdict: string,
    evidenceCid: string,
    findingsSummary: string,
    inspectedAt: timestamp,
    updatedAt: timestamp,
  },
});

export const tsukuruShipment = defineObject({
  apiName: "TsukuruShipment",
  displayName: "Tsukuru Shipment",
  pluralDisplayName: "Tsukuru Shipments",
  primaryKeyPropertyApiName: "shipmentId",
  titlePropertyApiName: "trackingCode",
  properties: {
    shipmentId: string,
    orderId: string,
    incoterm: string,
    carrier: string,
    mode: string,
    originPort: string,
    destinationPort: string,
    hsCode: string,
    customsClearanceStatus: string,
    trackingCode: string,
    estimatedArrival: timestamp,
    status: string,
    updatedAt: timestamp,
  },
});

export const tsukuruTradeAssurance = defineObject({
  apiName: "TsukuruTradeAssurance",
  displayName: "Tsukuru Payment Terms Memo (Intent Only)",
  pluralDisplayName: "Tsukuru Payment Terms Memos",
  primaryKeyPropertyApiName: "assuranceId",
  titlePropertyApiName: "milestoneCondition",
  properties: {
    assuranceId: string,
    orderId: string,
    buyerId: string,
    supplierId: string,
    amountMicros: double,
    currency: string,
    settlementRail: string,
    escrowWalletRef: string,
    milestoneCondition: string,
    disputeState: string,
    disputeReason: string,
    wirePolicy: string,
    updatedAt: timestamp,
  },
});

export const tsukuruBotDraft = defineObject({
  apiName: "TsukuruBotDraft",
  displayName: "Tsukuru Bot Draft",
  pluralDisplayName: "Tsukuru Bot Drafts",
  primaryKeyPropertyApiName: "draftId",
  titlePropertyApiName: "summary",
  properties: {
    draftId: string,
    rfqId: string,
    botProfileId: string,
    taskKind: string,
    inferenceRail: string,
    summary: string,
    recommendedPayloadJson: string,
    approvalState: string,
    createdAt: timestamp,
  },
});

export const tsukuruAuditRecord = defineObject({
  apiName: "TsukuruAuditRecord",
  displayName: "Tsukuru Audit Record",
  pluralDisplayName: "Tsukuru Audit Records",
  primaryKeyPropertyApiName: "auditId",
  titlePropertyApiName: "summary",
  properties: {
    auditId: string,
    actionApiName: string,
    targetObjectType: string,
    targetId: string,
    actorKind: string,
    actorId: string,
    operationId: string,
    route: string,
    verdict: string,
    receiptDigestSha256: string,
    summary: string,
    recordedAt: timestamp,
  },
});

function link(
  apiName: string,
  one: ReturnType<typeof defineObject>,
  list: string,
  many: ReturnType<typeof defineObject>,
  single: string,
  foreignKey: string,
) {
  return defineLink({
    apiName,
    one: { object: one, metadata: { apiName: list } },
    toMany: { object: many, metadata: { apiName: single } },
    manyForeignKeyProperty: foreignKey,
  });
}

export const supplierFacilitiesLink = link("tsukuru-supplier-facilities", tsukuruSupplier, "facilities", tsukuruFactoryFacility, "supplier", "supplierId");
export const supplierListingsLink = link("tsukuru-supplier-listings", tsukuruSupplier, "listings", tsukuruCatalogListing, "supplier", "supplierId");
export const supplierQuotesLink = link("tsukuru-supplier-quotes", tsukuruSupplier, "quotes", tsukuruSupplierQuote, "supplier", "supplierId");
export const supplierOrdersLink = link("tsukuru-supplier-orders", tsukuruSupplier, "orders", tsukuruPurchaseOrder, "supplier", "supplierId");

export const facilityListingsLink = link("tsukuru-facility-listings", tsukuruFactoryFacility, "listings", tsukuruCatalogListing, "facility", "facilityId");
export const facilityOrdersLink = link("tsukuru-facility-orders", tsukuruFactoryFacility, "orders", tsukuruPurchaseOrder, "facility", "facilityId");

export const rfqArtifactsLink = link("tsukuru-rfq-artifacts", tsukuruRfqInquiry, "artifacts", tsukuruDesignArtifact, "rfq", "rfqId");
export const rfqQuotesLink = link("tsukuru-rfq-quotes", tsukuruRfqInquiry, "quotes", tsukuruSupplierQuote, "rfq", "rfqId");
export const rfqSamplesLink = link("tsukuru-rfq-samples", tsukuruRfqInquiry, "samples", tsukuruSampleRequest, "rfq", "rfqId");
export const rfqOrdersLink = link("tsukuru-rfq-orders", tsukuruRfqInquiry, "orders", tsukuruPurchaseOrder, "rfq", "rfqId");
export const rfqBotDraftsLink = link("tsukuru-rfq-bot-drafts", tsukuruRfqInquiry, "botDrafts", tsukuruBotDraft, "rfq", "rfqId");

export const listingSamplesLink = link("tsukuru-listing-samples", tsukuruCatalogListing, "samples", tsukuruSampleRequest, "listing", "listingId");

export const orderInspectionsLink = link("tsukuru-order-inspections", tsukuruPurchaseOrder, "inspections", tsukuruQualityInspection, "order", "orderId");
export const orderShipmentsLink = link("tsukuru-order-shipments", tsukuruPurchaseOrder, "shipments", tsukuruShipment, "order", "orderId");
export const orderTradeAssuranceLink = link("tsukuru-order-trade-assurance", tsukuruPurchaseOrder, "tradeAssurances", tsukuruTradeAssurance, "order", "orderId");

export const registerSupplierAction = defineCreateObjectAction({
  objectType: tsukuruSupplier,
  apiName: "register-supplier",
  displayName: "Register Supplier",
  description: "Register a B2B manufacturer or supplier with LEI, trust score, sanctions status, and Yataverse CID.",
  primaryKeyOption: "userInput",
});

export const registerFactoryFacilityAction = defineCreateObjectAction({
  objectType: tsukuruFactoryFacility,
  apiName: "register-factory-facility",
  displayName: "Register Factory Facility",
  description: "Register a manufacturing plant with ISIC codes, cleanroom class, monthly capacity, and audit report CID.",
  primaryKeyOption: "userInput",
});

export const publishCatalogListingAction = defineCreateObjectAction({
  objectType: tsukuruCatalogListing,
  apiName: "publish-catalog-listing",
  displayName: "Publish Catalog Listing",
  description: "Publish a tiered wholesale OEM/ODM catalog SKU with MOQ, HS code, Incoterm, and sample option.",
  primaryKeyOption: "userInput",
});

export const createRfqInquiryAction = defineCreateObjectAction({
  objectType: tsukuruRfqInquiry,
  apiName: "create-rfq-inquiry",
  displayName: "Create RFQ Inquiry",
  description: "Create a new B2B RFQ inquiry in draft state with HS code, quantity, currency, Incoterm, and fulfillment mode.",
  primaryKeyOption: "userInput",
});

export const attachDesignArtifactAction = defineCreateObjectAction({
  objectType: tsukuruDesignArtifact,
  apiName: "attach-design-artifact",
  displayName: "Attach Design Artifact",
  description: "Attach a CAD/OpenUSD/PDF drawing artifact verified by 64-hex SHA-256 and Yataverse CID to an RFQ.",
  primaryKeyOption: "userInput",
});

export const submitSupplierQuoteAction = defineCreateObjectAction({
  objectType: tsukuruSupplierQuote,
  apiName: "submit-supplier-quote",
  displayName: "Submit Supplier Quote",
  description: "Submit a supplier quote enforcing currency/Incoterm parity, MOQ <= quantity, non-self-quote, and sanctions check.",
  primaryKeyOption: "userInput",
});

export const placePurchaseOrderAction = defineCreateObjectAction({
  objectType: tsukuruPurchaseOrder,
  apiName: "place-purchase-order",
  displayName: "Place Purchase Order",
  description: "Place a human-approved B2B purchase order bound strictly to the awarded quote digest and parameters.",
  primaryKeyOption: "userInput",
});

export const requestProductSampleAction = defineCreateObjectAction({
  objectType: tsukuruSampleRequest,
  apiName: "request-product-sample",
  displayName: "Request Product Sample",
  description: "Request a pre-production or golden sample from a registered supplier.",
  primaryKeyOption: "userInput",
});

export const recordQualityInspectionAction = defineCreateObjectAction({
  objectType: tsukuruQualityInspection,
  apiName: "record-quality-inspection",
  displayName: "Record Quality Inspection",
  description: "Record AQL pre-shipment or in-line factory inspection verdict and Yataverse evidence CID.",
  primaryKeyOption: "userInput",
});

export const upsertShipmentAction = defineCreateObjectAction({
  objectType: tsukuruShipment,
  apiName: "upsert-shipment",
  displayName: "Upsert Shipment",
  description: "Register or update cross-border freight tracking, customs clearance status, and Incoterm logistics.",
  primaryKeyOption: "userInput",
});

export const manageTradeAssuranceAction = defineCreateObjectAction({
  objectType: tsukuruTradeAssurance,
  apiName: "manage-trade-assurance",
  displayName: "Record Deferred Payment Intent",
  description: "Record or update a non-custodial deferred payment terms memo (intent record only, no funds moved) referencing the buyer's own Kagitaba vault.",
  primaryKeyOption: "userInput",
});

export const createBotDraftAction = defineCreateObjectAction({
  objectType: tsukuruBotDraft,
  apiName: "create-bot-draft",
  displayName: "Create Bot Draft",
  description: "Record an ISIC 4610 draft-only sourcing recommendation without mutating RFQ state or settling payment.",
  primaryKeyOption: "userInput",
});

export const recordAuditAction = defineCreateObjectAction({
  objectType: tsukuruAuditRecord,
  apiName: "record-audit",
  displayName: "Record Audit",
  description: "Append an immutable human or AI-agent operation audit record.",
  primaryKeyOption: "userInput",
});

export const publishRfqInquiryAction = defineModifyObjectAction({
  objectType: tsukuruRfqInquiry,
  apiName: "publish-rfq-inquiry",
  displayName: "Publish RFQ Inquiry",
  description: "Transition a draft RFQ inquiry to open state (BTO/MTO/CTO require at least one verified design artifact).",
});

export const withdrawSupplierQuoteAction = defineModifyObjectAction({
  objectType: tsukuruSupplierQuote,
  apiName: "withdraw-supplier-quote",
  displayName: "Withdraw Supplier Quote",
  description: "Withdraw a submitted supplier quote while the RFQ remains open.",
});

export const awardSupplierQuoteAction = defineModifyObjectAction({
  objectType: tsukuruRfqInquiry,
  apiName: "award-supplier-quote",
  displayName: "Award Supplier Quote",
  description: "Buyer-only action to award one valid, non-expired supplier quote on an open RFQ.",
});

export const cancelRfqInquiryAction = defineModifyObjectAction({
  objectType: tsukuruRfqInquiry,
  apiName: "cancel-rfq-inquiry",
  displayName: "Cancel RFQ Inquiry",
  description: "Buyer-only cancellation of a draft, open, or awarded RFQ inquiry.",
});

export const updateSampleEvaluationAction = defineModifyObjectAction({
  objectType: tsukuruSampleRequest,
  apiName: "update-sample-evaluation",
  displayName: "Update Sample Evaluation",
  description: "Record sample receipt, physical evaluation verdict, and QA notes.",
});

export const updateProductionProgressAction = defineModifyObjectAction({
  objectType: tsukuruPurchaseOrder,
  apiName: "update-production-progress",
  displayName: "Update Production Progress",
  description: "Update factory manufacturing stage and completion percentage for an active purchase order.",
});
