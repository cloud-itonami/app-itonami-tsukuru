export interface TsukuruSupplierRow {
  supplierId: string;
  legalName: string;
  did: string;
  countryCode: string;
  verificationTier: string;
  leiCode: string;
  trustScore: number;
  sanctionsStatus: string;
  exportControlTier: string;
  certificationsCsv: string;
  responseRatePct: number;
  onTimeDeliveryPct: number;
  yearsActive: number;
  verifiedHeadCid: string;
  status: string;
  updatedAt: string;
}

export interface TsukuruFactoryFacilityRow {
  facilityId: string;
  name: string;
  supplierId: string;
  city: string;
  countryCode: string;
  isicCodesCsv: string;
  capabilitiesCsv: string;
  monthlyCapacityUnits: number;
  cleanroomClass: string;
  auditReportCid: string;
  auditStatus: string;
  updatedAt: string;
}

export interface TsukuruCatalogListingRow {
  listingId: string;
  title: string;
  supplierId: string;
  facilityId: string;
  category: string;
  hsCode: string;
  fulfillmentModesCsv: string;
  moq: number;
  unit: string;
  currency: string;
  incoterm: string;
  tier1MaxQty: number;
  tier1PriceMicros: number;
  tier2MaxQty: number;
  tier2PriceMicros: number;
  tier3PriceMicros: number;
  leadTimeDays: number;
  sampleAvailable: boolean;
  samplePriceMicros: number;
  customizationSupported: boolean;
  cadTemplatesCsv: string;
  catalogCid: string;
  status: string;
  updatedAt: string;
}

export interface TsukuruRfqInquiryRow {
  rfqId: string;
  title: string;
  schemaVersion: string;
  buyerId: string;
  hsCode: string;
  quantity: number;
  unit: string;
  currency: string;
  incoterm: string;
  deliveryCountry: string;
  quoteDeadline: string;
  fulfillmentMode: string;
  targetUnitPriceMicros: number;
  certificationsRequiredCsv: string;
  state: string;
  awardedSupplierId: string;
  awardedQuoteId: string;
  approvalDigestSha256: string;
  createdAt: string;
  updatedAt: string;
}

export interface TsukuruDesignArtifactRow {
  artifactId: string;
  name: string;
  rfqId: string;
  kind: string;
  sha256: string;
  yataverseCid: string;
  sizeBytes: number;
  simStatus: string;
  uploadedBy: string;
  createdAt: string;
}

export interface TsukuruSupplierQuoteRow {
  quoteId: string;
  supplierId: string;
  rfqId: string;
  unitPriceMicros: number;
  totalMicros: number;
  currency: string;
  incoterm: string;
  moq: number;
  leadTimeDays: number;
  validUntil: string;
  toolingFeeMicros: number;
  sampleLeadDays: number;
  complianceVerified: boolean;
  notes: string;
  state: string;
  submittedAt: string;
  updatedAt: string;
}

export interface TsukuruSampleRequestRow {
  sampleId: string;
  rfqId: string;
  listingId: string;
  buyerId: string;
  supplierId: string;
  quantity: number;
  unitPriceMicros: number;
  currency: string;
  shippingIncoterm: string;
  state: string;
  trackingRef: string;
  evaluationNotes: string;
  updatedAt: string;
}

export interface TsukuruPurchaseOrderRow {
  orderId: string;
  schemaVersion: string;
  rfqId: string;
  quoteId: string;
  buyerId: string;
  supplierId: string;
  facilityId: string;
  quantity: number;
  unit: string;
  unitPriceMicros: number;
  totalMicros: number;
  currency: string;
  incoterm: string;
  deliveryCountry: string;
  fulfillmentMode: string;
  leadTimeDays: number;
  approvalDigestSha256: string;
  approvedBy: string;
  approvedAt: string;
  escrowStatus: string;
  productionStage: string;
  progressPct: number;
  summary: string;
  updatedAt: string;
}

export interface TsukuruQualityInspectionRow {
  inspectionId: string;
  orderId: string;
  inspectorOrg: string;
  inspectionType: string;
  aqlLevel: string;
  defectRatePct: number;
  verdict: string;
  evidenceCid: string;
  findingsSummary: string;
  inspectedAt: string;
  updatedAt: string;
}

export interface TsukuruShipmentRow {
  shipmentId: string;
  orderId: string;
  incoterm: string;
  carrier: string;
  mode: string;
  originPort: string;
  destinationPort: string;
  hsCode: string;
  customsClearanceStatus: string;
  trackingCode: string;
  estimatedArrival: string;
  status: string;
  updatedAt: string;
}

export interface TsukuruTradeAssuranceRow {
  assuranceId: string;
  orderId: string;
  buyerId: string;
  supplierId: string;
  amountMicros: number;
  currency: string;
  settlementRail: string;
  escrowWalletRef: string;
  milestoneCondition: string;
  disputeState: string;
  disputeReason: string;
  wirePolicy: string;
  updatedAt: string;
}

export interface TsukuruBotDraftRow {
  draftId: string;
  rfqId: string;
  botProfileId: string;
  taskKind: string;
  inferenceRail: string;
  summary: string;
  recommendedPayloadJson: string;
  approvalState: string;
  createdAt: string;
}

export interface TsukuruAuditRecordRow {
  auditId: string;
  actionApiName: string;
  targetObjectType: string;
  targetId: string;
  actorKind: string;
  actorId: string;
  operationId: string;
  route: string;
  verdict: string;
  receiptDigestSha256: string;
  summary: string;
  recordedAt: string;
}

export interface TsukuruSeedData {
  TsukuruSupplier: TsukuruSupplierRow[];
  TsukuruFactoryFacility: TsukuruFactoryFacilityRow[];
  TsukuruCatalogListing: TsukuruCatalogListingRow[];
  TsukuruRfqInquiry: TsukuruRfqInquiryRow[];
  TsukuruDesignArtifact: TsukuruDesignArtifactRow[];
  TsukuruSupplierQuote: TsukuruSupplierQuoteRow[];
  TsukuruSampleRequest: TsukuruSampleRequestRow[];
  TsukuruPurchaseOrder: TsukuruPurchaseOrderRow[];
  TsukuruQualityInspection: TsukuruQualityInspectionRow[];
  TsukuruShipment: TsukuruShipmentRow[];
  TsukuruTradeAssurance: TsukuruTradeAssuranceRow[];
  TsukuruBotDraft: TsukuruBotDraftRow[];
  TsukuruAuditRecord: TsukuruAuditRecordRow[];
}

export function createInitialTsukuruSeed(): TsukuruSeedData {
  const ts = "2026-12-03T04:00:00.000Z";
  return {
    TsukuruSupplier: [
      {
        supplierId: "did:web:kurogane-precision.jp",
        legalName: "黒鉄精密工業株式会社（架空デモ / Kurogane Precision Mfg. Demo）",
        did: "did:web:kurogane-precision.jp",
        countryCode: "JP",
        verificationTier: "self-declared-demo",
        leiCode: "353800KUROGANE000188",
        trustScore: 98.4,
        sanctionsStatus: "unverified-self-declared",
        exportControlTier: "self-declared-unverified",
        certificationsCsv: "ISO-9001,ISO-14001,RoHS,CE",
        responseRatePct: 99.1,
        onTimeDeliveryPct: 98.6,
        yearsActive: 14,
        verifiedHeadCid: "bafybeihkuroganefactoryhead0001demo",
        status: "active",
        updatedAt: ts,
      },
      {
        supplierId: "did:web:formosa-smt-thermal.tw",
        legalName: "福爾摩沙熱管理電子股份有限公司（架空デモ / Formosa Thermal & SMT Demo）",
        did: "did:web:formosa-smt-thermal.tw",
        countryCode: "TW",
        verificationTier: "self-declared-demo",
        leiCode: "549300FORMOSASMT0042",
        trustScore: 96.2,
        sanctionsStatus: "unverified-self-declared",
        exportControlTier: "self-declared-unverified",
        certificationsCsv: "ISO-9001,IATF-16949,UL,FCC",
        responseRatePct: 96.5,
        onTimeDeliveryPct: 95.8,
        yearsActive: 11,
        verifiedHeadCid: "bafybeihformosasmtthermalhead0002demo",
        status: "active",
        updatedAt: ts,
      },
      {
        supplierId: "did:web:hanoi-sheetmetal-works.vn",
        legalName: "Hanoi Precision Enclosure & Assembly Co., Ltd.（架空デモ）",
        did: "did:web:hanoi-sheetmetal-works.vn",
        countryCode: "VN",
        verificationTier: "self-declared-demo",
        leiCode: "549300HANOIENCLOS0077",
        trustScore: 92.8,
        sanctionsStatus: "unverified-self-declared",
        exportControlTier: "self-declared-unverified",
        certificationsCsv: "ISO-9001,RoHS,REACH",
        responseRatePct: 94.0,
        onTimeDeliveryPct: 93.4,
        yearsActive: 8,
        verifiedHeadCid: "bafybeihhanoisheetmetalhead0003demo",
        status: "active",
        updatedAt: ts,
      },
      {
        supplierId: "did:web:restricted-foundry.invalid",
        legalName: "Restricted Entity Demo (Fail-Closed Sanctions Test / 架空デモ)",
        did: "did:web:restricted-foundry.invalid",
        countryCode: "XX",
        verificationTier: "suspended",
        leiCode: "00000000000000000000",
        trustScore: 0.0,
        sanctionsStatus: "blocked",
        exportControlTier: "sanctions-denied",
        certificationsCsv: "",
        responseRatePct: 0.0,
        onTimeDeliveryPct: 0.0,
        yearsActive: 0,
        verifiedHeadCid: "bafybeihblockedentity0000",
        status: "suspended",
        updatedAt: ts,
      },
    ],
    TsukuruFactoryFacility: [
      {
        facilityId: "fac:osaka-higashi-01",
        name: "東大阪 5軸 CNC・アルマイト統合工場",
        supplierId: "did:web:kurogane-precision.jp",
        city: "Higashiosaka",
        countryCode: "JP",
        isicCodesCsv: "2591,2592,2620",
        capabilitiesCsv: "5-axis-cnc,anodizing,sheet-metal,openusd-dfm",
        monthlyCapacityUnits: 45000,
        cleanroomClass: "ISO-8",
        auditReportCid: "bafybeiosakacncauditreportcid0001",
        auditStatus: "passed",
        updatedAt: ts,
      },
      {
        facilityId: "fac:taichung-smt-02",
        name: "台中 8層基板 SMT・ヒートシンクライン",
        supplierId: "did:web:formosa-smt-thermal.tw",
        city: "Taichung",
        countryCode: "TW",
        isicCodesCsv: "2610,2620",
        capabilitiesCsv: "smt-assembly,aoi-xray,vapor-chamber,burn-in",
        monthlyCapacityUnits: 80000,
        cleanroomClass: "ISO-7",
        auditReportCid: "bafybeitaichungsmtauditcid0002",
        auditStatus: "passed",
        updatedAt: ts,
      },
      {
        facilityId: "fac:hanoi-longbien-03",
        name: "ハノイ・ロンビエン 板金プレス・筐体組立拠点",
        supplierId: "did:web:hanoi-sheetmetal-works.vn",
        city: "Hanoi",
        countryCode: "VN",
        isicCodesCsv: "2511,2591",
        capabilitiesCsv: "stamping,powder-coating,laser-cutting,box-build",
        monthlyCapacityUnits: 120000,
        cleanroomClass: "standard-esd",
        auditReportCid: "bafybeihanoipressauditcid0003",
        auditStatus: "passed",
        updatedAt: ts,
      },
    ],
    TsukuruCatalogListing: [
      {
        listingId: "cat:mk1-sandwich-enclosure",
        title: "叢雲 MK-1 アルミ削り出しサンドイッチ筐体 (OpenUSD/STEP 対応 OEM)",
        supplierId: "did:web:kurogane-precision.jp",
        facilityId: "fac:osaka-higashi-01",
        category: "CNC アルミ筐体・AI Edge ハードウェア",
        hsCode: "761699",
        fulfillmentModesCsv: "cto,mto,bto",
        moq: 500,
        unit: "pcs",
        currency: "USD",
        incoterm: "FOB",
        tier1MaxQty: 999,
        tier1PriceMicros: 23500000,
        tier2MaxQty: 4999,
        tier2PriceMicros: 21000000,
        tier3PriceMicros: 19000000,
        leadTimeDays: 20,
        sampleAvailable: true,
        samplePriceMicros: 85000000,
        customizationSupported: true,
        cadTemplatesCsv: "step,openusd-usda,autocad-dxf",
        catalogCid: "bafybeieevppwzv7b3ifwkvovqlcauibsd5aphnu6koxj37uirs7bce76ai",
        status: "active",
        updatedAt: ts,
      },
      {
        listingId: "cat:edge-chassis-2609",
        title: "Murakumo AI Edge 2609 産業用ファンレス筐体 (IP54)",
        supplierId: "did:web:formosa-smt-thermal.tw",
        facilityId: "fac:taichung-smt-02",
        category: "産業用 PC 筐体・サーマルモジュール",
        hsCode: "847330",
        fulfillmentModesCsv: "mto,bto,stock",
        moq: 200,
        unit: "pcs",
        currency: "USD",
        incoterm: "FOB",
        tier1MaxQty: 999,
        tier1PriceMicros: 42000000,
        tier2MaxQty: 2999,
        tier2PriceMicros: 37500000,
        tier3PriceMicros: 34000000,
        leadTimeDays: 18,
        sampleAvailable: true,
        samplePriceMicros: 120000000,
        customizationSupported: true,
        cadTemplatesCsv: "step,iges,pdf-drawing",
        catalogCid: "bafybeicedge2609thermalcatalog0002",
        status: "active",
        updatedAt: ts,
      },
      {
        listingId: "cat:pcba-8layer-npu",
        title: "エッジ推論向け 8層 HDI 制御基板 PCBA (RoHS/UL 準拠)",
        supplierId: "did:web:formosa-smt-thermal.tw",
        facilityId: "fac:taichung-smt-02",
        category: "電子基板・PCBA 受託製造",
        hsCode: "853400",
        fulfillmentModesCsv: "bto,mto",
        moq: 300,
        unit: "pcs",
        currency: "USD",
        incoterm: "CIF",
        tier1MaxQty: 999,
        tier1PriceMicros: 68000000,
        tier2MaxQty: 4999,
        tier2PriceMicros: 61500000,
        tier3PriceMicros: 55000000,
        leadTimeDays: 24,
        sampleAvailable: true,
        samplePriceMicros: 180000000,
        customizationSupported: true,
        cadTemplatesCsv: "step,pdf-drawing,spec-text",
        catalogCid: "bafybeicpcba8layercatalog0003",
        status: "active",
        updatedAt: ts,
      },
      {
        listingId: "cat:sensor-ip67-housing",
        title: "屋外 Agri/IoT IP67 防水アルミダイカスト・板金エンクロージャ",
        supplierId: "did:web:hanoi-sheetmetal-works.vn",
        facilityId: "fac:hanoi-longbien-03",
        category: "板金・屋外センサー筐体",
        hsCode: "761699",
        fulfillmentModesCsv: "stock,bto,mto",
        moq: 1000,
        unit: "pcs",
        currency: "USD",
        incoterm: "FOB",
        tier1MaxQty: 2999,
        tier1PriceMicros: 14500000,
        tier2MaxQty: 9999,
        tier2PriceMicros: 12200000,
        tier3PriceMicros: 10500000,
        leadTimeDays: 16,
        sampleAvailable: true,
        samplePriceMicros: 45000000,
        customizationSupported: true,
        cadTemplatesCsv: "step,autocad-dxf,gltf",
        catalogCid: "bafybeicwaterproofhousingcatalog0004",
        status: "active",
        updatedAt: ts,
      },
    ],
    TsukuruRfqInquiry: [
      {
        rfqId: "rfq-20261203-mk1",
        title: "叢雲 MK-1 アルマイト筐体 5,000台量産引き合い (FOB JP)",
        schemaVersion: "itonami.tsukuru.rfq.v1",
        buyerId: "did:web:awai.network",
        hsCode: "761699",
        quantity: 5000,
        unit: "pcs",
        currency: "USD",
        incoterm: "FOB",
        deliveryCountry: "JP",
        quoteDeadline: "2026-12-20T00:00:00.000Z",
        fulfillmentMode: "mto",
        targetUnitPriceMicros: 20000000,
        certificationsRequiredCsv: "ISO-9001,RoHS",
        state: "open",
        awardedSupplierId: "",
        awardedQuoteId: "",
        approvalDigestSha256: "",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        rfqId: "rfq-20261203-pcba",
        title: "AI Edge キャリア基板 1,000枚 BTO 下書き (図面添付待ち)",
        schemaVersion: "itonami.tsukuru.rfq.v1",
        buyerId: "did:web:awai.network",
        hsCode: "853400",
        quantity: 1000,
        unit: "pcs",
        currency: "USD",
        incoterm: "CIF",
        deliveryCountry: "JP",
        quoteDeadline: "2026-12-28T00:00:00.000Z",
        fulfillmentMode: "bto",
        targetUnitPriceMicros: 60000000,
        certificationsRequiredCsv: "ISO-9001,UL",
        state: "draft",
        awardedSupplierId: "",
        awardedQuoteId: "",
        approvalDigestSha256: "",
        createdAt: ts,
        updatedAt: ts,
      },
    ],
    TsukuruDesignArtifact: [
      {
        artifactId: "art:mk1-step-v3",
        name: "mk1-enclosure-v3.step",
        rfqId: "rfq-20261203-mk1",
        kind: "step",
        sha256: "0f343b0931126a20f133d67c2b018a3b1d2c7a1f0e8b6c5d4e3f2a1b0c9d8e7f",
        yataverseCid: "bafybeimk1stepartifactv30001",
        sizeBytes: 1428576,
        simStatus: "verified-dfm",
        uploadedBy: "did:web:awai.network",
        createdAt: ts,
      },
      {
        artifactId: "art:mk1-openusd-sandwich",
        name: "mk1-enclosure-sandwich.usda",
        rfqId: "rfq-20261203-mk1",
        kind: "openusd-usda",
        sha256: "24040fa091bc7a4052ee08c112a98b7c6d5e4f3a2b1c0d9e8f7a6b5c4dec1a48",
        yataverseCid: "bafybeieevppwzv7b3ifwkvovqlcauibsd5aphnu6koxj37uirs7bce76ai",
        sizeBytes: 1897,
        simStatus: "aabb-findings-reviewed",
        uploadedBy: "did:web:awai.network",
        createdAt: ts,
      },
    ],
    TsukuruSupplierQuote: [
      {
        quoteId: "quote:mk1-kurogane",
        supplierId: "did:web:kurogane-precision.jp",
        rfqId: "rfq-20261203-mk1",
        unitPriceMicros: 19000000,
        totalMicros: 95000000000,
        currency: "USD",
        incoterm: "FOB",
        moq: 500,
        leadTimeDays: 20,
        validUntil: "2026-12-30T00:00:00.000Z",
        toolingFeeMicros: 1500000000,
        sampleLeadDays: 7,
        complianceVerified: true,
        notes: "黒鉄精密: AABB 挿入経路クリア調整込・陽極酸化処理付 20日納期",
        state: "submitted",
        submittedAt: ts,
        updatedAt: ts,
      },
      {
        quoteId: "quote:mk1-formosa",
        supplierId: "did:web:formosa-smt-thermal.tw",
        rfqId: "rfq-20261203-mk1",
        unitPriceMicros: 19500000,
        totalMicros: 97500000000,
        currency: "USD",
        incoterm: "FOB",
        moq: 500,
        leadTimeDays: 18,
        validUntil: "2026-12-30T00:00:00.000Z",
        toolingFeeMicros: 1200000000,
        sampleLeadDays: 6,
        complianceVerified: true,
        notes: "Formosa: サーマルパッド事前貼付対応・18日最短納期",
        state: "submitted",
        submittedAt: ts,
        updatedAt: ts,
      },
      {
        quoteId: "quote:mk1-hanoi",
        supplierId: "did:web:hanoi-sheetmetal-works.vn",
        rfqId: "rfq-20261203-mk1",
        unitPriceMicros: 19000000,
        totalMicros: 95000000000,
        currency: "USD",
        incoterm: "FOB",
        moq: 1000,
        leadTimeDays: 28,
        validUntil: "2026-12-30T00:00:00.000Z",
        toolingFeeMicros: 1800000000,
        sampleLeadDays: 10,
        complianceVerified: true,
        notes: "Hanoi Works: 同単価 $19.00・量産金型対応 (28日納期)",
        state: "submitted",
        submittedAt: ts,
        updatedAt: ts,
      },
    ],
    TsukuruSampleRequest: [
      {
        sampleId: "smp:mk1-golden-01",
        rfqId: "rfq-20261203-mk1",
        listingId: "cat:mk1-sandwich-enclosure",
        buyerId: "did:web:awai.network",
        supplierId: "did:web:kurogane-precision.jp",
        quantity: 3,
        unitPriceMicros: 85000000,
        currency: "USD",
        shippingIncoterm: "DAP",
        state: "evaluated-pass",
        trackingRef: "DHL-JP-20261201-8841",
        evaluationNotes: "Golden sample 寸法公差 ±0.05mm 合格・アルマイト均一",
        updatedAt: ts,
      },
    ],
    TsukuruPurchaseOrder: [
      {
        orderId: "po:edge-2609-batch01",
        schemaVersion: "itonami.tsukuru.purchase-order.v1",
        rfqId: "rfq-20261128-edge",
        quoteId: "quote:edge-formosa-01",
        buyerId: "did:web:awai.network",
        supplierId: "did:web:formosa-smt-thermal.tw",
        facilityId: "fac:taichung-smt-02",
        quantity: 500,
        unit: "pcs",
        unitPriceMicros: 37500000,
        totalMicros: 18750000000,
        currency: "USD",
        incoterm: "FOB",
        deliveryCountry: "JP",
        fulfillmentMode: "bto",
        leadTimeDays: 18,
        approvalDigestSha256: "8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b",
        approvedBy: "did:web:awai.network",
        approvedAt: "2026-11-28T06:00:00.000Z",
        escrowStatus: "intent-recorded-fail-closed",
        productionStage: "pre-shipment-qc",
        progressPct: 80,
        summary: "Murakumo AI Edge 2609 筐体 500台 BTO 発注 (出荷前検品中)",
        updatedAt: ts,
      },
    ],
    TsukuruQualityInspection: [
      {
        inspectionId: "qc:edge-2609-psi-01",
        orderId: "po:edge-2609-batch01",
        inspectorOrg: "Awai Independent QMS Lab (Taichung)",
        inspectionType: "pre-shipment-aql",
        aqlLevel: "Major 1.5 / Minor 2.5",
        defectRatePct: 0.4,
        verdict: "pass",
        evidenceCid: "bafybeiqcedge2609psievidencecid01",
        findingsSummary: "抜取 50台全数寸法・熱試験・絶縁試験合格 (軽微傷 0件)",
        inspectedAt: ts,
        updatedAt: ts,
      },
    ],
    TsukuruShipment: [
      {
        shipmentId: "shp:edge-2609-01",
        orderId: "po:edge-2609-batch01",
        incoterm: "FOB",
        carrier: "ONE Ocean Freight",
        mode: "sea-fcl",
        originPort: "TW-TXG (Taichung)",
        destinationPort: "JP-TYO (Tokyo)",
        hsCode: "847330",
        customsClearanceStatus: "export-cleared",
        trackingCode: "ONE-TXGTYO-202612-009",
        estimatedArrival: "2026-12-10T09:00:00.000Z",
        status: "in-transit",
        updatedAt: ts,
      },
    ],
    TsukuruTradeAssurance: [
      {
        assuranceId: "ta:edge-2609-01",
        orderId: "po:edge-2609-batch01",
        buyerId: "did:web:awai.network",
        supplierId: "did:web:formosa-smt-thermal.tw",
        amountMicros: 18750000000,
        currency: "USD",
        settlementRail: "deferred-usdc-escrow-intent",
        escrowWalletRef: "kagitaba://buyer-self-vault/payment-intent-01",
        milestoneCondition: "出荷前 AQL 1.5 合格 & BL 受領後の買い手手動確定 (自動決済なし)",
        disputeState: "none",
        disputeReason: "",
        wirePolicy: "fail-closed-manual-consent",
        updatedAt: ts,
      },
    ],
    TsukuruBotDraft: [
      {
        draftId: "draft:mk1-compare-01",
        rfqId: "rfq-20261203-mk1",
        botProfileId: "bot-profile:cloud-itonami-isic-4610",
        taskKind: "compare-quotes",
        inferenceRail: "itonami-on-device",
        summary: "ISIC 4610 下書き比較: 1位 黒鉄精密 ($95,000 / 20日)、2位 Hanoi ($95,000 / 28日)、3位 Formosa ($97,500 / 18日)",
        recommendedPayloadJson: JSON.stringify({
          rankedQuoteIds: ["quote:mk1-kurogane", "quote:mk1-hanoi", "quote:mk1-formosa"],
          advisoryOnly: true,
          requiresHumanApprovalFor: ["publish-rfq-inquiry", "award-supplier-quote", "place-purchase-order"],
        }),
        approvalState: "draft-only",
        createdAt: ts,
      },
      {
        draftId: "draft:pcba-suppliers-02",
        rfqId: "rfq-20261203-pcba",
        botProfileId: "bot-profile:cloud-itonami-isic-4610",
        taskKind: "find-suppliers",
        inferenceRail: "itonami-on-device",
        summary: "ISIC 4610 サプライヤー候補抽出: Formosa Thermal & SMT (IATF-16949 / UL / Trust 96.2)",
        recommendedPayloadJson: JSON.stringify({
          candidateSupplierIds: ["did:web:formosa-smt-thermal.tw"],
          blockedMissingArtifacts: true,
        }),
        approvalState: "draft-only",
        createdAt: ts,
      },
    ],
    TsukuruAuditRecord: [
      {
        auditId: "audit:seed-tsukuru-0001",
        actionApiName: "create-bot-draft",
        targetObjectType: "TsukuruBotDraft",
        targetId: "draft:mk1-compare-01",
        actorKind: "ai-agent",
        actorId: "bot-profile:cloud-itonami-isic-4610",
        operationId: "op-seed-tsukuru-0001",
        route: "local-inprocess",
        verdict: "allow-draft-only",
        receiptDigestSha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        summary: "ISIC 4610 commission-broker-governor 下書き比較作成（状態変更・決済権限なし）",
        recordedAt: ts,
      },
    ],
  };
}
