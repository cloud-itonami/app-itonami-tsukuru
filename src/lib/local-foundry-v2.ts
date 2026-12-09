import ontologyBundle from "../../ontology/ontology.json";
import { createInitialTsukuruSeed, type TsukuruSeedData } from "../../ontology/seed";
import {
  BOT_ALLOWED_TASKS,
  CANONICAL_BOT_PROFILE_ID,
  computeBoundApprovalDigest,
  computeSyntheticReceiptDigest,
  validateActorActionBoundary,
  validateArtifact,
  validateCanonicalBotProfileId,
  validateCountry,
  validateCurrency,
  validateFulfillmentMode,
  validateHsCode,
  validateIncoterm,
  validateKagitabaRef,
  validateSafeId,
  validateTieredPricing,
} from "./semantic-ui-bridge";

export type TsukuruObjectTypeName = keyof TsukuruSeedData;

type WhereClause =
  | { type: "and"; value: WhereClause[] }
  | { type: "or"; value: WhereClause[] }
  | { type: "not"; value: WhereClause }
  | { type: "eq"; field: string; value: unknown }
  | { type: "gt" | "gte" | "lt" | "lte"; field: string; value: number | string }
  | { type: "contains" | "containsAllTermsInOrder" | "startsWith"; field: string; value: string };

export interface ActorPrincipalInput {
  actorKind?: string;
  actorId?: string;
  botProfileId?: string;
}

export interface AuthenticatedActorPrincipal {
  actorKind: "human" | "ai-agent";
  actorId: string;
  botProfileId?: string;
}

const PRINCIPAL_FORBIDDEN_CODES = new Set([
  "MISSING_ACTOR_PRINCIPAL",
  "INVALID_ACTOR_KIND",
  "ACTOR_PRINCIPAL_MISMATCH",
  "BOT_MUTATION_FORBIDDEN",
  "INVALID_BOT_PROFILE_ID",
]);

const PK_FIELDS: Record<TsukuruObjectTypeName, string> = {
  TsukuruSupplier: "supplierId",
  TsukuruFactoryFacility: "facilityId",
  TsukuruCatalogListing: "listingId",
  TsukuruRfqInquiry: "rfqId",
  TsukuruDesignArtifact: "artifactId",
  TsukuruSupplierQuote: "quoteId",
  TsukuruSampleRequest: "sampleId",
  TsukuruPurchaseOrder: "orderId",
  TsukuruQualityInspection: "inspectionId",
  TsukuruShipment: "shipmentId",
  TsukuruTradeAssurance: "assuranceId",
  TsukuruBotDraft: "draftId",
  TsukuruAuditRecord: "auditId",
};

const TITLE_FIELDS: Record<TsukuruObjectTypeName, string> = {
  TsukuruSupplier: "legalName",
  TsukuruFactoryFacility: "name",
  TsukuruCatalogListing: "title",
  TsukuruRfqInquiry: "title",
  TsukuruDesignArtifact: "name",
  TsukuruSupplierQuote: "notes",
  TsukuruSampleRequest: "evaluationNotes",
  TsukuruPurchaseOrder: "summary",
  TsukuruQualityInspection: "findingsSummary",
  TsukuruShipment: "trackingCode",
  TsukuruTradeAssurance: "milestoneCondition",
  TsukuruBotDraft: "summary",
  TsukuruAuditRecord: "summary",
};

const LINK_DEFS: Record<
  string,
  { source: TsukuruObjectTypeName; target: TsukuruObjectTypeName; fk: string }
> = {
  facilities: { source: "TsukuruSupplier", target: "TsukuruFactoryFacility", fk: "supplierId" },
  listings: { source: "TsukuruSupplier", target: "TsukuruCatalogListing", fk: "supplierId" },
  quotes: { source: "TsukuruRfqInquiry", target: "TsukuruSupplierQuote", fk: "rfqId" },
  orders: { source: "TsukuruRfqInquiry", target: "TsukuruPurchaseOrder", fk: "rfqId" },
  artifacts: { source: "TsukuruRfqInquiry", target: "TsukuruDesignArtifact", fk: "rfqId" },
  samples: { source: "TsukuruRfqInquiry", target: "TsukuruSampleRequest", fk: "rfqId" },
  botDrafts: { source: "TsukuruRfqInquiry", target: "TsukuruBotDraft", fk: "rfqId" },
  inspections: { source: "TsukuruPurchaseOrder", target: "TsukuruQualityInspection", fk: "orderId" },
  shipments: { source: "TsukuruPurchaseOrder", target: "TsukuruShipment", fk: "orderId" },
  tradeAssurances: { source: "TsukuruPurchaseOrder", target: "TsukuruTradeAssurance", fk: "orderId" },
};

const ACTION_ALIASES: Record<string, string> = {
  "register-supplier": "register-supplier",
  registerSupplier: "register-supplier",
  "register-factory-facility": "register-factory-facility",
  registerFactoryFacility: "register-factory-facility",
  "publish-catalog-listing": "publish-catalog-listing",
  publishCatalogListing: "publish-catalog-listing",
  "create-rfq-inquiry": "create-rfq-inquiry",
  createRfqInquiry: "create-rfq-inquiry",
  "attach-design-artifact": "attach-design-artifact",
  attachDesignArtifact: "attach-design-artifact",
  "submit-supplier-quote": "submit-supplier-quote",
  submitSupplierQuote: "submit-supplier-quote",
  "place-purchase-order": "place-purchase-order",
  placePurchaseOrder: "place-purchase-order",
  "request-product-sample": "request-product-sample",
  requestProductSample: "request-product-sample",
  "record-quality-inspection": "record-quality-inspection",
  recordQualityInspection: "record-quality-inspection",
  "upsert-shipment": "upsert-shipment",
  upsertShipment: "upsert-shipment",
  "manage-trade-assurance": "manage-trade-assurance",
  manageTradeAssurance: "manage-trade-assurance",
  "create-bot-draft": "create-bot-draft",
  createBotDraft: "create-bot-draft",
  "record-audit": "record-audit",
  recordAudit: "record-audit",
  "publish-rfq-inquiry": "publish-rfq-inquiry",
  publishRfqInquiry: "publish-rfq-inquiry",
  "withdraw-supplier-quote": "withdraw-supplier-quote",
  withdrawSupplierQuote: "withdraw-supplier-quote",
  "award-supplier-quote": "award-supplier-quote",
  awardSupplierQuote: "award-supplier-quote",
  "cancel-rfq-inquiry": "cancel-rfq-inquiry",
  cancelRfqInquiry: "cancel-rfq-inquiry",
  "update-sample-evaluation": "update-sample-evaluation",
  updateSampleEvaluation: "update-sample-evaluation",
  "update-production-progress": "update-production-progress",
  updateProductionProgress: "update-production-progress",
};

const ACTION_TARGET_OBJECT: Record<string, TsukuruObjectTypeName> = {
  "register-supplier": "TsukuruSupplier",
  "register-factory-facility": "TsukuruFactoryFacility",
  "publish-catalog-listing": "TsukuruCatalogListing",
  "create-rfq-inquiry": "TsukuruRfqInquiry",
  "attach-design-artifact": "TsukuruDesignArtifact",
  "submit-supplier-quote": "TsukuruSupplierQuote",
  "place-purchase-order": "TsukuruPurchaseOrder",
  "request-product-sample": "TsukuruSampleRequest",
  "record-quality-inspection": "TsukuruQualityInspection",
  "upsert-shipment": "TsukuruShipment",
  "manage-trade-assurance": "TsukuruTradeAssurance",
  "create-bot-draft": "TsukuruBotDraft",
  "record-audit": "TsukuruAuditRecord",
  "publish-rfq-inquiry": "TsukuruRfqInquiry",
  "withdraw-supplier-quote": "TsukuruSupplierQuote",
  "award-supplier-quote": "TsukuruRfqInquiry",
  "cancel-rfq-inquiry": "TsukuruRfqInquiry",
  "update-sample-evaluation": "TsukuruSampleRequest",
  "update-production-progress": "TsukuruPurchaseOrder",
};

const CREATE_ACTIONS = new Set([
  "register-supplier",
  "register-factory-facility",
  "publish-catalog-listing",
  "create-rfq-inquiry",
  "attach-design-artifact",
  "submit-supplier-quote",
  "place-purchase-order",
  "request-product-sample",
  "record-quality-inspection",
  "upsert-shipment",
  "manage-trade-assurance",
  "create-bot-draft",
  "record-audit",
]);

const LIVE_TRADE_MUTATION_ACTIONS = new Set([
  "publish-rfq-inquiry",
  "award-supplier-quote",
  "place-purchase-order",
  "manage-trade-assurance",
]);

function matchesWhere(row: Record<string, unknown>, where?: WhereClause): boolean {
  if (!where) return true;
  switch (where.type) {
    case "and":
      return where.value.every((child) => matchesWhere(row, child));
    case "or":
      return where.value.some((child) => matchesWhere(row, child));
    case "not":
      return !matchesWhere(row, where.value);
    case "eq":
      return row[where.field] === where.value;
    case "gt":
      return (row[where.field] as number | string) > where.value;
    case "gte":
      return (row[where.field] as number | string) >= where.value;
    case "lt":
      return (row[where.field] as number | string) < where.value;
    case "lte":
      return (row[where.field] as number | string) <= where.value;
    case "startsWith":
      return String(row[where.field] ?? "").startsWith(where.value);
    case "contains":
    case "containsAllTermsInOrder":
      return String(row[where.field] ?? "")
        .toLowerCase()
        .includes(where.value.toLowerCase());
    default:
      return true;
  }
}

function hydrateRow(
  objectType: TsukuruObjectTypeName,
  row: Record<string, unknown>,
): Record<string, unknown> {
  const pkField = PK_FIELDS[objectType];
  const titleField = TITLE_FIELDS[objectType];
  return {
    ...row,
    __apiName: objectType,
    __primaryKey: row[pkField],
    __title: String(row[titleField] ?? row[pkField] ?? ""),
  };
}

export class LocalFoundryV2Engine {
  private tables: TsukuruSeedData;
  private listeners = new Set<() => void>();
  private seenOperations = new Set<string>();
  private seq = 1;
  private nowMsProvider: () => number;
  private readonly enforceLiveTradeWireClosed: boolean;
  private readonly liveTradeWireEnabled: boolean;

  constructor(
    initial?: TsukuruSeedData,
    nowMsProvider?: () => number,
    options?: { enforceLiveTradeWireClosed?: boolean; liveTradeWireEnabled?: boolean },
  ) {
    this.tables = initial
      ? (JSON.parse(JSON.stringify(initial)) as TsukuruSeedData)
      : createInitialTsukuruSeed();
    this.nowMsProvider = nowMsProvider ?? (() => Date.now());
    this.enforceLiveTradeWireClosed = options?.enforceLiveTradeWireClosed ?? false;
    this.liveTradeWireEnabled = options?.liveTradeWireEnabled ?? false;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitChange(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private nextId(prefix: string): string {
    const id = `${prefix}:${String(this.seq).padStart(4, "0")}`;
    this.seq += 1;
    return id;
  }

  private nextUniqueAuditId(): string {
    let candidate = this.nextId("audit");
    while (this.tables.TsukuruAuditRecord.some((row) => row.auditId === candidate)) {
      candidate = this.nextId("audit");
    }
    return candidate;
  }

  getSnapshot(): TsukuruSeedData {
    return JSON.parse(JSON.stringify(this.tables)) as TsukuruSeedData;
  }

  private findByPk(
    objectType: TsukuruObjectTypeName,
    pkValue: string,
  ): Record<string, unknown> | undefined {
    const pkField = PK_FIELDS[objectType];
    return (this.tables[objectType] as unknown as Record<string, unknown>[]).find(
      (row) => String(row[pkField]) === pkValue,
    );
  }

  private resolveTargetPk(params: Record<string, unknown>, primaryKeyField: string): string {
    const direct = params[primaryKeyField];
    if (typeof direct === "string" && direct.trim()) return direct.trim();
    const objParam = params.objectToModifyParameter;
    if (typeof objParam === "string" && objParam.trim()) return objParam.trim();
    if (
      objParam &&
      typeof objParam === "object" &&
      "$primaryKey" in (objParam as Record<string, unknown>)
    ) {
      return String((objParam as Record<string, unknown>).$primaryKey);
    }
    for (const candidateKey of Object.keys(params)) {
      const value = params[candidateKey];
      if (typeof value === "string" && value.trim()) {
        if (candidateKey.toLowerCase().includes("tsukuru") || candidateKey === primaryKeyField) {
          return value.trim();
        }
      }
      if (
        value &&
        typeof value === "object" &&
        "$primaryKey" in (value as Record<string, unknown>)
      ) {
        return String((value as Record<string, unknown>).$primaryKey);
      }
    }
    return "";
  }

  private checkSupplierNotBlocked(supplierId: string): { valid: boolean; reason?: string } {
    const supplier = this.findByPk("TsukuruSupplier", supplierId);
    if (!supplier) {
      return { valid: false, reason: `SUPPLIER_NOT_FOUND: サプライヤー '${supplierId}' が存在しません。` };
    }
    if (String(supplier.sanctionsStatus) === "blocked" || String(supplier.status) === "suspended") {
      return {
        valid: false,
        reason: `SANCTIONS_BLOCKED_SUPPLIER: サプライヤー '${supplierId}' は制裁・コンプライアンス遮断中のため取引不可です。`,
      };
    }
    return { valid: true };
  }

  private resolvePrincipalForAudit(
    principal?: ActorPrincipalInput,
  ): AuthenticatedActorPrincipal {
    const actorKind =
      typeof principal?.actorKind === "string" ? principal.actorKind.trim() : "";
    const actorId =
      typeof principal?.actorId === "string" ? principal.actorId.trim() : "";
    if ((actorKind !== "human" && actorKind !== "ai-agent") || !actorId) {
      throw new Error(
        "MISSING_ACTOR_PRINCIPAL: 監査記録には認証済み主体 (actorKind および actorId) が必須です。",
      );
    }
    const botProfileId =
      typeof principal?.botProfileId === "string" && principal.botProfileId.trim().length > 0
        ? principal.botProfileId.trim()
        : undefined;
    if (actorKind === "ai-agent" && botProfileId !== CANONICAL_BOT_PROFILE_ID) {
      throw new Error(
        `INVALID_BOT_PROFILE_ID: ai-agent 主体には正本 Bot Profile ID ('${CANONICAL_BOT_PROFILE_ID}') が必須です。`,
      );
    }
    return {
      actorKind,
      actorId,
      botProfileId,
    };
  }

  private validateAction(
    canonicalAction: string,
    params: Record<string, unknown>,
    principal?: ActorPrincipalInput,
  ): { valid: boolean; reason?: string } {
    const principalActorKind =
      typeof principal?.actorKind === "string" ? principal.actorKind.trim() : "";
    const principalActorId =
      typeof principal?.actorId === "string" ? principal.actorId.trim() : "";
    if (!principalActorKind || !principalActorId) {
      return {
        valid: false,
        reason:
          "MISSING_ACTOR_PRINCIPAL: 認証済み主体 (actorKind および actorId) が未指定のため操作を拒否しました。",
      };
    }

    const actorBoundary = validateActorActionBoundary(principalActorKind, canonicalAction);
    if (!actorBoundary.valid) return actorBoundary;

    if (params.actorKind !== undefined && params.actorKind !== null) {
      const paramActorKind =
        typeof params.actorKind === "string" ? params.actorKind.trim() : "__invalid__";
      if (paramActorKind !== principalActorKind) {
        return {
          valid: false,
          reason: `ACTOR_PRINCIPAL_MISMATCH: 認証済み主体 (${principalActorKind}) とパラメータ actorKind (${String(params.actorKind)}) が一致しません。`,
        };
      }
    }

    if (params.actorId !== undefined && params.actorId !== null) {
      const paramActorId =
        typeof params.actorId === "string" ? params.actorId.trim() : "__invalid__";
      if (paramActorId !== principalActorId) {
        return {
          valid: false,
          reason: `ACTOR_PRINCIPAL_MISMATCH: 認証済み actorId (${principalActorId}) とパラメータ actorId (${String(params.actorId)}) が一致しません。`,
        };
      }
    }

    const principalProfile =
      typeof principal?.botProfileId === "string" ? principal.botProfileId.trim() : "";
    if (principalActorKind === "ai-agent") {
      const profileCheck = validateCanonicalBotProfileId(principalProfile);
      if (!profileCheck.valid) return profileCheck;
      if (params.botProfileId !== undefined && params.botProfileId !== null) {
        const paramProfile =
          typeof params.botProfileId === "string" ? params.botProfileId.trim() : "__invalid__";
        if (paramProfile !== principalProfile) {
          return {
            valid: false,
            reason: `INVALID_BOT_PROFILE_ID: 認証済み Bot Profile ID (${principalProfile}) とパラメータ botProfileId (${String(params.botProfileId)}) が一致しません。`,
          };
        }
      }
    } else if (
      canonicalAction !== "create-bot-draft" &&
      params.botProfileId !== undefined &&
      params.botProfileId !== null
    ) {
      const paramProfile =
        typeof params.botProfileId === "string" ? params.botProfileId.trim() : "__invalid__";
      if (paramProfile !== principalProfile) {
        return {
          valid: false,
          reason: `INVALID_BOT_PROFILE_ID: 認証済み主体 (${principalActorKind}) の botProfileId (${principalProfile || "none"}) とパラメータ botProfileId (${String(params.botProfileId)}) が一致しません。`,
        };
      }
    } else if (
      principalProfile &&
      params.botProfileId !== undefined &&
      params.botProfileId !== null
    ) {
      const paramProfile =
        typeof params.botProfileId === "string" ? params.botProfileId.trim() : "__invalid__";
      if (paramProfile !== principalProfile) {
        return {
          valid: false,
          reason: `INVALID_BOT_PROFILE_ID: 認証済み Bot Profile ID (${principalProfile}) とパラメータ botProfileId (${String(params.botProfileId)}) が一致しません。`,
        };
      }
    }

    const nowMs = this.nowMsProvider();

    switch (canonicalAction) {
      case "register-supplier": {
        const idCheck = validateSafeId(params.supplierId, "supplier_id");
        if (!idCheck.valid) return idCheck;
        if (!String(params.legalName ?? "").trim()) {
          return { valid: false, reason: "INVALID_LEGAL_NAME: 法人名が必須です。" };
        }
        return validateCountry(params.countryCode);
      }

      case "register-factory-facility": {
        const idCheck = validateSafeId(params.facilityId, "facility_id");
        if (!idCheck.valid) return idCheck;
        const supCheck = this.checkSupplierNotBlocked(String(params.supplierId ?? ""));
        if (!supCheck.valid) return supCheck;
        return validateCountry(params.countryCode);
      }

      case "publish-catalog-listing": {
        const idCheck = validateSafeId(params.listingId, "listing_id");
        if (!idCheck.valid) return idCheck;
        const supCheck = this.checkSupplierNotBlocked(String(params.supplierId ?? ""));
        if (!supCheck.valid) return supCheck;
        const hs = validateHsCode(params.hsCode);
        if (!hs.valid) return hs;
        const cur = validateCurrency(params.currency);
        if (!cur.valid) return cur;
        const inc = validateIncoterm(params.incoterm);
        if (!inc.valid) return inc;
        return validateTieredPricing(
          Number(params.moq),
          Number(params.tier1MaxQty),
          Number(params.tier1PriceMicros),
          Number(params.tier2MaxQty),
          Number(params.tier2PriceMicros),
          Number(params.tier3PriceMicros),
        );
      }

      case "create-rfq-inquiry": {
        const rfqCheck = validateSafeId(params.rfqId, "rfq_id");
        if (!rfqCheck.valid) return rfqCheck;
        const buyerCheck = validateSafeId(params.buyerId, "buyer_id");
        if (!buyerCheck.valid) return buyerCheck;
        if (!String(params.title ?? "").trim()) {
          return { valid: false, reason: "INVALID_TITLE: 引き合いタイトルが必須です。" };
        }
        const hs = validateHsCode(params.hsCode);
        if (!hs.valid) return hs;
        const qty = Number(params.quantity);
        if (!Number.isSafeInteger(qty) || qty <= 0 || qty > 1_000_000_000) {
          return { valid: false, reason: "INVALID_QUANTITY: 数量は 1 〜 1,000,000,000 の整数が必要です。" };
        }
        const cur = validateCurrency(params.currency);
        if (!cur.valid) return cur;
        const inc = validateIncoterm(params.incoterm);
        if (!inc.valid) return inc;
        const country = validateCountry(params.deliveryCountry);
        if (!country.valid) return country;
        const ful = validateFulfillmentMode(params.fulfillmentMode);
        if (!ful.valid) return ful;
        const deadlineMs = Date.parse(String(params.quoteDeadline ?? ""));
        if (!Number.isFinite(deadlineMs)) {
          return { valid: false, reason: "INVALID_DEADLINE: quoteDeadline は ISO-8601 形式が必要です。" };
        }
        return { valid: true };
      }

      case "attach-design-artifact": {
        const rfqId = String(params.rfqId ?? "");
        const rfq = this.findByPk("TsukuruRfqInquiry", rfqId);
        if (!rfq) {
          return { valid: false, reason: `RFQ_NOT_FOUND: RFQ '${rfqId}' が見つかりません。` };
        }
        return validateArtifact(params.kind, params.name, params.sha256);
      }

      case "publish-rfq-inquiry": {
        const rfqId = this.resolveTargetPk(params, "rfqId") || String(params.TsukuruRfqInquiry ?? "");
        const rfq = this.findByPk("TsukuruRfqInquiry", rfqId);
        if (!rfq) return { valid: false, reason: `RFQ_NOT_FOUND: '${rfqId}' が存在しません。` };
        if (String(rfq.state) !== "draft") {
          return { valid: false, reason: `STATE_INVALID: draft 状態の RFQ のみ公開可能です (現在: ${String(rfq.state)})` };
        }
        const deadlineMs = Date.parse(String(rfq.quoteDeadline));
        if (!Number.isFinite(deadlineMs) || nowMs >= deadlineMs) {
          return { valid: false, reason: "DEADLINE_PASSED: 見積締切を過ぎた RFQ は公開できません。" };
        }
        if (String(rfq.fulfillmentMode) !== "stock") {
          const artifacts = this.tables.TsukuruDesignArtifact.filter((a) => a.rfqId === rfqId);
          if (artifacts.length === 0) {
            return {
              valid: false,
              reason: "MISSING_DESIGN_ARTIFACTS: BTO/MTO/CTO の引き合い公開には 1 件以上の検証済み CAD/設計図面の添付が必須です。",
            };
          }
        }
        return { valid: true };
      }

      case "submit-supplier-quote": {
        const rfqId = String(params.rfqId ?? "");
        const rfq = this.findByPk("TsukuruRfqInquiry", rfqId);
        if (!rfq) return { valid: false, reason: `RFQ_NOT_FOUND: '${rfqId}'` };
        if (String(rfq.state) !== "open") {
          return { valid: false, reason: `STATE_INVALID: open 状態の RFQ にのみ応札可能です (現在: ${String(rfq.state)})` };
        }
        const deadlineMs = Date.parse(String(rfq.quoteDeadline));
        if (!Number.isFinite(deadlineMs) || nowMs >= deadlineMs) {
          return { valid: false, reason: "DEADLINE_PASSED: 見積提出期限を過ぎています。" };
        }
        const supplierId = String(params.supplierId ?? "");
        if (supplierId === String(rfq.buyerId)) {
          return { valid: false, reason: "SELF_QUOTE_FORBIDDEN: 買い手自身が自分の RFQ に応札することはできません。" };
        }
        const supCheck = this.checkSupplierNotBlocked(supplierId);
        if (!supCheck.valid) return supCheck;
        const dup = this.tables.TsukuruSupplierQuote.find(
          (q) => q.rfqId === rfqId && q.supplierId === supplierId && q.state === "submitted",
        );
        if (dup) {
          return { valid: false, reason: "DUPLICATE_QUOTE: 同一サプライヤーによる重複応札は禁止されています。" };
        }
        if (String(params.currency ?? "") !== String(rfq.currency)) {
          return { valid: false, reason: `CURRENCY_MISMATCH: RFQ 通貨 (${String(rfq.currency)}) と一致しません。` };
        }
        if (String(params.incoterm ?? "") !== String(rfq.incoterm)) {
          return { valid: false, reason: `INCOTERM_MISMATCH: RFQ Incoterm (${String(rfq.incoterm)}) と一致しません。` };
        }
        const moq = Number(params.moq ?? 0);
        const qty = Number(rfq.quantity);
        if (!Number.isFinite(moq) || moq <= 0 || moq > qty) {
          return { valid: false, reason: `MOQ_EXCEEDS_QUANTITY: MOQ (${moq}) は RFQ 数量 (${qty}) 以下である必要があります。` };
        }
        const unitPrice = Number(params.unitPriceMicros ?? 0);
        if (!Number.isSafeInteger(unitPrice) || unitPrice <= 0) {
          return { valid: false, reason: "INVALID_UNIT_PRICE: unitPriceMicros は正の整数が必要です。" };
        }
        const validUntilMs = Date.parse(String(params.validUntil ?? ""));
        if (!Number.isFinite(validUntilMs) || validUntilMs <= nowMs) {
          return { valid: false, reason: "QUOTE_EXPIRED: 有効期限切れの見積は提出できません。" };
        }
        return { valid: true };
      }

      case "withdraw-supplier-quote": {
        const quoteId = this.resolveTargetPk(params, "quoteId") || String(params.TsukuruSupplierQuote ?? "");
        const quote = this.findByPk("TsukuruSupplierQuote", quoteId);
        if (!quote) return { valid: false, reason: `NO_SUCH_QUOTE: '${quoteId}'` };
        const rfq = this.findByPk("TsukuruRfqInquiry", String(quote.rfqId));
        if (!rfq || String(rfq.state) !== "open") {
          return { valid: false, reason: "STATE_INVALID: open 状態の RFQ の見積のみ取り下げ可能です。" };
        }
        return { valid: true };
      }

      case "award-supplier-quote": {
        const rfqId = this.resolveTargetPk(params, "rfqId") || String(params.TsukuruRfqInquiry ?? "");
        const rfq = this.findByPk("TsukuruRfqInquiry", rfqId);
        if (!rfq) return { valid: false, reason: `RFQ_NOT_FOUND: '${rfqId}'` };
        if (String(rfq.state) !== "open") {
          return { valid: false, reason: `STATE_INVALID: open 状態の RFQ のみ採択できます (現在: ${String(rfq.state)})` };
        }
        const quoteId = String(params.awardedQuoteId ?? "");
        const quote = this.findByPk("TsukuruSupplierQuote", quoteId);
        if (!quote || String(quote.rfqId) !== rfqId || String(quote.state) !== "submitted") {
          return { valid: false, reason: `NO_SUCH_QUOTE: 有効な見積 '${quoteId}' が RFQ に紐づいていません。` };
        }
        const supCheck = this.checkSupplierNotBlocked(String(quote.supplierId));
        if (!supCheck.valid) return supCheck;
        const validUntilMs = Date.parse(String(quote.validUntil));
        if (!Number.isFinite(validUntilMs) || validUntilMs <= nowMs) {
          return { valid: false, reason: "QUOTE_EXPIRED: 期限切れの見積は採択できません。" };
        }
        return { valid: true };
      }

      case "place-purchase-order": {
        const rfqId = String(params.rfqId ?? "");
        const rfq = this.findByPk("TsukuruRfqInquiry", rfqId);
        if (!rfq) return { valid: false, reason: `RFQ_NOT_FOUND: '${rfqId}'` };
        if (String(rfq.state) !== "awarded") {
          return { valid: false, reason: `STATE_INVALID: awarded 状態の RFQ からのみ発注できます (現在: ${String(rfq.state)})` };
        }
        const quote = this.findByPk("TsukuruSupplierQuote", String(rfq.awardedQuoteId));
        if (!quote) return { valid: false, reason: "NO_SUCH_QUOTE: 採択済み見積が見つかりません。" };
        const supCheck = this.checkSupplierNotBlocked(String(quote.supplierId));
        if (!supCheck.valid) return supCheck;
        const validUntilMs = Date.parse(String(quote.validUntil));
        if (!Number.isFinite(validUntilMs) || validUntilMs <= nowMs) {
          return { valid: false, reason: "QUOTE_EXPIRED: 採択済み見積の有効期限が切れています。" };
        }
        const expectedTotal = Number(rfq.quantity) * Number(quote.unitPriceMicros);
        const expectedDigest = computeBoundApprovalDigest({
          buyerId: String(rfq.buyerId),
          rfqId,
          supplierId: String(quote.supplierId),
          unitPriceMicros: Number(quote.unitPriceMicros),
          quantity: Number(rfq.quantity),
          currency: String(rfq.currency),
          totalMicros: expectedTotal,
        });
        if (
          String(params.approvedBy ?? "") !== String(rfq.buyerId) ||
          String(params.supplierId ?? "") !== String(quote.supplierId) ||
          Number(params.unitPriceMicros ?? -1) !== Number(quote.unitPriceMicros) ||
          Number(params.quantity ?? -1) !== Number(rfq.quantity) ||
          String(params.currency ?? "") !== String(rfq.currency) ||
          Number(params.totalMicros ?? -1) !== expectedTotal ||
          String(params.approvalDigestSha256 ?? "") !== expectedDigest
        ) {
          return {
            valid: false,
            reason: "APPROVAL_MISMATCH: 承認パラメータまたは束縛 SHA-256 ダイジェストが採択済み見積と一致しません。",
          };
        }
        return { valid: true };
      }

      case "cancel-rfq-inquiry": {
        const rfqId = this.resolveTargetPk(params, "rfqId") || String(params.TsukuruRfqInquiry ?? "");
        const rfq = this.findByPk("TsukuruRfqInquiry", rfqId);
        if (!rfq) return { valid: false, reason: `RFQ_NOT_FOUND: '${rfqId}'` };
        if (!["draft", "open", "awarded"].includes(String(rfq.state))) {
          return { valid: false, reason: `STATE_INVALID: '${String(rfq.state)}' 状態の RFQ はキャンセル不可です。` };
        }
        return { valid: true };
      }

      case "request-product-sample": {
        const supCheck = this.checkSupplierNotBlocked(String(params.supplierId ?? ""));
        if (!supCheck.valid) return supCheck;
        if (Number(params.quantity ?? 0) <= 0) {
          return { valid: false, reason: "INVALID_SAMPLE_QTY: サンプル数量は 1 以上が必要です。" };
        }
        return validateIncoterm(params.shippingIncoterm ?? "DAP");
      }

      case "update-sample-evaluation": {
        const sampleId =
          this.resolveTargetPk(params, "sampleId") || String(params.TsukuruSampleRequest ?? "");
        if (!this.findByPk("TsukuruSampleRequest", sampleId)) {
          return { valid: false, reason: `SAMPLE_NOT_FOUND: '${sampleId}'` };
        }
        return { valid: true };
      }

      case "update-production-progress": {
        const orderId =
          this.resolveTargetPk(params, "orderId") || String(params.TsukuruPurchaseOrder ?? "");
        if (!this.findByPk("TsukuruPurchaseOrder", orderId)) {
          return { valid: false, reason: `ORDER_NOT_FOUND: '${orderId}'` };
        }
        const pct = Number(params.progressPct ?? -1);
        if (!Number.isInteger(pct) || pct < 0 || pct > 100) {
          return { valid: false, reason: "INVALID_PROGRESS_PCT: progressPct は 0〜100 の整数が必要です。" };
        }
        return { valid: true };
      }

      case "record-quality-inspection": {
        const orderId = String(params.orderId ?? "");
        if (!this.findByPk("TsukuruPurchaseOrder", orderId)) {
          return { valid: false, reason: `ORDER_NOT_FOUND: '${orderId}'` };
        }
        if (!["pass", "conditional-pass", "fail"].includes(String(params.verdict ?? ""))) {
          return { valid: false, reason: "INVALID_QC_VERDICT: pass / conditional-pass / fail を指定してください。" };
        }
        return { valid: true };
      }

      case "upsert-shipment": {
        const orderId = String(params.orderId ?? "");
        if (!this.findByPk("TsukuruPurchaseOrder", orderId)) {
          return { valid: false, reason: `ORDER_NOT_FOUND: '${orderId}'` };
        }
        const inc = validateIncoterm(params.incoterm);
        if (!inc.valid) return inc;
        return validateHsCode(params.hsCode);
      }

      case "manage-trade-assurance": {
        const orderId = String(params.orderId ?? "");
        if (!this.findByPk("TsukuruPurchaseOrder", orderId)) {
          return { valid: false, reason: `ORDER_NOT_FOUND: '${orderId}'` };
        }
        if (
          typeof params.settlementRail !== "string" ||
          params.settlementRail !== "deferred-usdc-escrow-intent" ||
          typeof params.wirePolicy !== "string" ||
          params.wirePolicy !== "fail-closed-manual-consent"
        ) {
          return {
            valid: false,
            reason:
              "LIVE_PAYMENT_WIRE_CLOSED: 自動決済および未承認レールは AWAI-3244/3246 により禁止されています。settlementRail='deferred-usdc-escrow-intent' と wirePolicy='fail-closed-manual-consent' の明示的な文字列完全一致（欠落・null・前後空白・非文字列は拒否）のみ許可されます。",
          };
        }
        return validateKagitabaRef(params.escrowWalletRef);
      }

      case "create-bot-draft": {
        const rfqId = String(params.rfqId ?? "");
        if (!this.findByPk("TsukuruRfqInquiry", rfqId)) {
          return { valid: false, reason: `RFQ_NOT_FOUND: '${rfqId}'` };
        }
        const profileCheck = validateCanonicalBotProfileId(params.botProfileId);
        if (!profileCheck.valid) return profileCheck;
        if (principal?.botProfileId !== undefined) {
          const principalProfileCheck = validateCanonicalBotProfileId(principal.botProfileId);
          if (!principalProfileCheck.valid) return principalProfileCheck;
        }
        const taskKind = String(params.taskKind ?? "");
        if (!BOT_ALLOWED_TASKS.has(taskKind)) {
          return {
            valid: false,
            reason: `BOT_MUTATION_FORBIDDEN: ISIC 4610 Bot に許可されていないタスク種別です ('${taskKind}')。`,
          };
        }
        return { valid: true };
      }

      case "record-audit": {
        if (!String(params.summary ?? "").trim()) {
          return { valid: false, reason: "summary が必須です。" };
        }
        return { valid: true };
      }

      default:
        return { valid: false, reason: `UNKNOWN_ACTION: '${canonicalAction}'` };
    }
  }

  private applyMutation(
    canonicalAction: string,
    params: Record<string, unknown>,
    resolvedPrincipal: AuthenticatedActorPrincipal,
  ): { targetType: TsukuruObjectTypeName; targetId: string; summary: string } {
    const nowIso = new Date(this.nowMsProvider()).toISOString();

    switch (canonicalAction) {
      case "register-supplier": {
        const supplierId = String(params.supplierId);
        this.tables.TsukuruSupplier.unshift({
          supplierId,
          legalName: String(params.legalName),
          did: String(params.did ?? supplierId),
          countryCode: String(params.countryCode),
          verificationTier: String(params.verificationTier ?? "self-declared-unverified"),
          leiCode: String(params.leiCode ?? "PENDING-LEI"),
          trustScore: Number(params.trustScore ?? 90),
          sanctionsStatus: String(params.sanctionsStatus ?? "unverified-self-declared"),
          exportControlTier: String(params.exportControlTier ?? "self-declared-unverified"),
          certificationsCsv:
            typeof params.certificationsCsv === "string"
              ? params.certificationsCsv.trim()
              : "",
          responseRatePct: Number(params.responseRatePct ?? 95),
          onTimeDeliveryPct: Number(params.onTimeDeliveryPct ?? 95),
          yearsActive: Number(params.yearsActive ?? 5),
          verifiedHeadCid: String(params.verifiedHeadCid ?? "unverified-self-declared"),
          status: "active",
          updatedAt: nowIso,
        });
        return { targetType: "TsukuruSupplier", targetId: supplierId, summary: `サプライヤー登録: ${String(params.legalName)}` };
      }

      case "register-factory-facility": {
        const facilityId = String(params.facilityId);
        this.tables.TsukuruFactoryFacility.unshift({
          facilityId,
          name: String(params.name),
          supplierId: String(params.supplierId),
          city: String(params.city ?? "Osaka"),
          countryCode: String(params.countryCode),
          isicCodesCsv: String(params.isicCodesCsv ?? "2591"),
          capabilitiesCsv: String(params.capabilitiesCsv ?? "cnc"),
          monthlyCapacityUnits: Number(params.monthlyCapacityUnits ?? 10000),
          cleanroomClass: String(params.cleanroomClass ?? "ISO-8"),
          auditReportCid: String(params.auditReportCid ?? "bafybeiauditpending"),
          auditStatus: String(params.auditStatus ?? "passed"),
          updatedAt: nowIso,
        });
        return { targetType: "TsukuruFactoryFacility", targetId: facilityId, summary: `工場拠点登録: ${String(params.name)}` };
      }

      case "publish-catalog-listing": {
        const listingId = String(params.listingId);
        this.tables.TsukuruCatalogListing.unshift({
          listingId,
          title: String(params.title),
          supplierId: String(params.supplierId),
          facilityId: String(params.facilityId ?? ""),
          category: String(params.category ?? "OEM/ODM"),
          hsCode: String(params.hsCode),
          fulfillmentModesCsv: String(params.fulfillmentModesCsv ?? "mto,bto"),
          moq: Number(params.moq),
          unit: String(params.unit ?? "pcs"),
          currency: String(params.currency),
          incoterm: String(params.incoterm),
          tier1MaxQty: Number(params.tier1MaxQty),
          tier1PriceMicros: Number(params.tier1PriceMicros),
          tier2MaxQty: Number(params.tier2MaxQty),
          tier2PriceMicros: Number(params.tier2PriceMicros),
          tier3PriceMicros: Number(params.tier3PriceMicros),
          leadTimeDays: Number(params.leadTimeDays ?? 21),
          sampleAvailable: Boolean(params.sampleAvailable ?? true),
          samplePriceMicros: Number(params.samplePriceMicros ?? params.tier1PriceMicros),
          customizationSupported: Boolean(params.customizationSupported ?? true),
          cadTemplatesCsv: String(params.cadTemplatesCsv ?? "step"),
          catalogCid: String(params.catalogCid ?? "bafybeicatalogpending"),
          status: "active",
          updatedAt: nowIso,
        });
        return { targetType: "TsukuruCatalogListing", targetId: listingId, summary: `卸売カタログ掲載: ${String(params.title)}` };
      }

      case "create-rfq-inquiry": {
        const rfqId = String(params.rfqId);
        this.tables.TsukuruRfqInquiry.unshift({
          rfqId,
          title: String(params.title),
          schemaVersion: "itonami.tsukuru.rfq.v1",
          buyerId: String(params.buyerId),
          hsCode: String(params.hsCode),
          quantity: Number(params.quantity),
          unit: String(params.unit ?? "pcs"),
          currency: String(params.currency),
          incoterm: String(params.incoterm),
          deliveryCountry: String(params.deliveryCountry),
          quoteDeadline: String(params.quoteDeadline),
          fulfillmentMode: String(params.fulfillmentMode),
          targetUnitPriceMicros: Number(params.targetUnitPriceMicros ?? 0),
          certificationsRequiredCsv: String(params.certificationsRequiredCsv ?? "ISO-9001"),
          state: "draft",
          awardedSupplierId: "",
          awardedQuoteId: "",
          approvalDigestSha256: "",
          createdAt: nowIso,
          updatedAt: nowIso,
        });
        return { targetType: "TsukuruRfqInquiry", targetId: rfqId, summary: `RFQ 下書き作成: ${String(params.title)}` };
      }

      case "attach-design-artifact": {
        const artifactId = String(params.artifactId ?? this.nextId("art"));
        this.tables.TsukuruDesignArtifact.unshift({
          artifactId,
          name: String(params.name),
          rfqId: String(params.rfqId),
          kind: String(params.kind),
          sha256: String(params.sha256),
          yataverseCid: String(params.yataverseCid ?? "bafybeipendingartifact"),
          sizeBytes: Number(params.sizeBytes ?? 1024),
          simStatus: String(params.simStatus ?? "verified-hash"),
          uploadedBy: String(params.uploadedBy ?? "did:web:awai.network"),
          createdAt: nowIso,
        });
        return { targetType: "TsukuruDesignArtifact", targetId: artifactId, summary: `図面添付 (${String(params.kind)}): ${String(params.name)}` };
      }

      case "publish-rfq-inquiry": {
        const rfqId = this.resolveTargetPk(params, "rfqId") || String(params.TsukuruRfqInquiry);
        const rfq = this.findByPk("TsukuruRfqInquiry", rfqId)!;
        rfq.state = "open";
        rfq.updatedAt = nowIso;
        return { targetType: "TsukuruRfqInquiry", targetId: rfqId, summary: `RFQ 公開 (draft → open): ${rfqId}` };
      }

      case "submit-supplier-quote": {
        const quoteId = String(params.quoteId ?? this.nextId("quote"));
        const rfq = this.findByPk("TsukuruRfqInquiry", String(params.rfqId))!;
        const unitPrice = Number(params.unitPriceMicros);
        const total = Number(rfq.quantity) * unitPrice;
        this.tables.TsukuruSupplierQuote.unshift({
          quoteId,
          supplierId: String(params.supplierId),
          rfqId: String(params.rfqId),
          unitPriceMicros: unitPrice,
          totalMicros: total,
          currency: String(params.currency),
          incoterm: String(params.incoterm),
          moq: Number(params.moq),
          leadTimeDays: Number(params.leadTimeDays),
          validUntil: String(params.validUntil),
          toolingFeeMicros: Number(params.toolingFeeMicros ?? 0),
          sampleLeadDays: Number(params.sampleLeadDays ?? 7),
          complianceVerified: Boolean(params.complianceVerified ?? true),
          notes: String(params.notes ?? ""),
          state: "submitted",
          submittedAt: nowIso,
          updatedAt: nowIso,
        });
        return { targetType: "TsukuruSupplierQuote", targetId: quoteId, summary: `サプライヤー応札: ${quoteId} (${String(params.supplierId)})` };
      }

      case "withdraw-supplier-quote": {
        const quoteId = this.resolveTargetPk(params, "quoteId") || String(params.TsukuruSupplierQuote);
        const quote = this.findByPk("TsukuruSupplierQuote", quoteId)!;
        quote.state = "withdrawn";
        quote.updatedAt = nowIso;
        return { targetType: "TsukuruSupplierQuote", targetId: quoteId, summary: `応札取り下げ: ${quoteId}` };
      }

      case "award-supplier-quote": {
        const rfqId = this.resolveTargetPk(params, "rfqId") || String(params.TsukuruRfqInquiry);
        const rfq = this.findByPk("TsukuruRfqInquiry", rfqId)!;
        const quoteId = String(params.awardedQuoteId);
        const quote = this.findByPk("TsukuruSupplierQuote", quoteId)!;
        const total = Number(rfq.quantity) * Number(quote.unitPriceMicros);
        const digest = computeBoundApprovalDigest({
          buyerId: String(rfq.buyerId),
          rfqId,
          supplierId: String(quote.supplierId),
          unitPriceMicros: Number(quote.unitPriceMicros),
          quantity: Number(rfq.quantity),
          currency: String(rfq.currency),
          totalMicros: total,
        });
        rfq.state = "awarded";
        rfq.awardedQuoteId = quoteId;
        rfq.awardedSupplierId = String(quote.supplierId);
        rfq.approvalDigestSha256 = digest;
        rfq.updatedAt = nowIso;
        quote.state = "awarded";
        quote.updatedAt = nowIso;
        return { targetType: "TsukuruRfqInquiry", targetId: rfqId, summary: `見積採択 (open → awarded): ${quoteId}` };
      }

      case "place-purchase-order": {
        const rfqId = String(params.rfqId);
        const rfq = this.findByPk("TsukuruRfqInquiry", rfqId)!;
        const quote = this.findByPk("TsukuruSupplierQuote", String(rfq.awardedQuoteId))!;
        const orderId = String(params.orderId ?? this.nextId("po"));
        const facility = this.tables.TsukuruFactoryFacility.find(
          (f) => f.supplierId === String(quote.supplierId),
        );
        this.tables.TsukuruPurchaseOrder.unshift({
          orderId,
          schemaVersion: "itonami.tsukuru.purchase-order.v1",
          rfqId,
          quoteId: String(quote.quoteId),
          buyerId: String(rfq.buyerId),
          supplierId: String(quote.supplierId),
          facilityId: String(params.facilityId ?? facility?.facilityId ?? ""),
          quantity: Number(rfq.quantity),
          unit: String(rfq.unit),
          unitPriceMicros: Number(quote.unitPriceMicros),
          totalMicros: Number(params.totalMicros),
          currency: String(rfq.currency),
          incoterm: String(rfq.incoterm),
          deliveryCountry: String(rfq.deliveryCountry),
          fulfillmentMode: String(rfq.fulfillmentMode),
          leadTimeDays: Number(quote.leadTimeDays),
          approvalDigestSha256: String(params.approvalDigestSha256),
          approvedBy: String(params.approvedBy),
          approvedAt: nowIso,
          escrowStatus: "intent-recorded-fail-closed",
          productionStage: "material-procurement",
          progressPct: 10,
          summary: String(params.summary ?? `正式発注確定: ${String(rfq.title)}`),
          updatedAt: nowIso,
        });
        rfq.state = "ordered";
        rfq.updatedAt = nowIso;
        return { targetType: "TsukuruPurchaseOrder", targetId: orderId, summary: `正式発注確定 (awarded → ordered): ${orderId}` };
      }

      case "cancel-rfq-inquiry": {
        const rfqId = this.resolveTargetPk(params, "rfqId") || String(params.TsukuruRfqInquiry);
        const rfq = this.findByPk("TsukuruRfqInquiry", rfqId)!;
        rfq.state = "cancelled";
        rfq.updatedAt = nowIso;
        return { targetType: "TsukuruRfqInquiry", targetId: rfqId, summary: `RFQ キャンセル: ${rfqId}` };
      }

      case "request-product-sample": {
        const sampleId = String(params.sampleId ?? this.nextId("smp"));
        this.tables.TsukuruSampleRequest.unshift({
          sampleId,
          rfqId: String(params.rfqId ?? ""),
          listingId: String(params.listingId ?? ""),
          buyerId: String(params.buyerId ?? "did:web:awai.network"),
          supplierId: String(params.supplierId),
          quantity: Number(params.quantity),
          unitPriceMicros: Number(params.unitPriceMicros ?? 0),
          currency: String(params.currency ?? "USD"),
          shippingIncoterm: String(params.shippingIncoterm ?? "DAP"),
          state: "requested",
          trackingRef: String(params.trackingRef ?? "PENDING-DISPATCH"),
          evaluationNotes: String(params.evaluationNotes ?? "サンプル手配依頼"),
          updatedAt: nowIso,
        });
        return { targetType: "TsukuruSampleRequest", targetId: sampleId, summary: `サンプル依頼作成: ${sampleId}` };
      }

      case "update-sample-evaluation": {
        const sampleId =
          this.resolveTargetPk(params, "sampleId") || String(params.TsukuruSampleRequest);
        const sample = this.findByPk("TsukuruSampleRequest", sampleId)!;
        sample.state = String(params.state ?? "evaluated-pass");
        sample.evaluationNotes = String(params.evaluationNotes ?? sample.evaluationNotes);
        sample.updatedAt = nowIso;
        return { targetType: "TsukuruSampleRequest", targetId: sampleId, summary: `サンプル評価更新 (${String(sample.state)}): ${sampleId}` };
      }

      case "update-production-progress": {
        const orderId =
          this.resolveTargetPk(params, "orderId") || String(params.TsukuruPurchaseOrder);
        const order = this.findByPk("TsukuruPurchaseOrder", orderId)!;
        order.productionStage = String(params.productionStage ?? order.productionStage);
        order.progressPct = Number(params.progressPct);
        order.updatedAt = nowIso;
        return { targetType: "TsukuruPurchaseOrder", targetId: orderId, summary: `製造進捗更新 (${String(order.productionStage)} ${String(order.progressPct)}%): ${orderId}` };
      }

      case "record-quality-inspection": {
        const inspectionId = String(params.inspectionId ?? this.nextId("qc"));
        this.tables.TsukuruQualityInspection.unshift({
          inspectionId,
          orderId: String(params.orderId),
          inspectorOrg: String(params.inspectorOrg ?? "Awai Independent QMS Lab"),
          inspectionType: String(params.inspectionType ?? "pre-shipment-aql"),
          aqlLevel: String(params.aqlLevel ?? "Major 1.5 / Minor 2.5"),
          defectRatePct: Number(params.defectRatePct ?? 0),
          verdict: String(params.verdict),
          evidenceCid: String(params.evidenceCid ?? "bafybeipendingqc"),
          findingsSummary: String(params.findingsSummary ?? "検品記録"),
          inspectedAt: nowIso,
          updatedAt: nowIso,
        });
        return { targetType: "TsukuruQualityInspection", targetId: inspectionId, summary: `QC 検品記録 (${String(params.verdict)}): ${inspectionId}` };
      }

      case "upsert-shipment": {
        const shipmentId = String(params.shipmentId ?? this.nextId("shp"));
        const existing = this.findByPk("TsukuruShipment", shipmentId);
        const row = {
          shipmentId,
          orderId: String(params.orderId),
          incoterm: String(params.incoterm),
          carrier: String(params.carrier ?? "ONE Ocean Freight"),
          mode: String(params.mode ?? "sea-fcl"),
          originPort: String(params.originPort ?? "JP-OSA"),
          destinationPort: String(params.destinationPort ?? "JP-TYO"),
          hsCode: String(params.hsCode),
          customsClearanceStatus: String(params.customsClearanceStatus ?? "export-pending"),
          trackingCode: String(params.trackingCode ?? shipmentId),
          estimatedArrival: String(params.estimatedArrival ?? nowIso),
          status: String(params.status ?? "booked"),
          updatedAt: nowIso,
        };
        if (existing) {
          Object.assign(existing, row);
        } else {
          this.tables.TsukuruShipment.unshift(row);
        }
        return { targetType: "TsukuruShipment", targetId: shipmentId, summary: `物流・通関更新 (${row.status}): ${shipmentId}` };
      }

      case "manage-trade-assurance": {
        const assuranceId = String(params.assuranceId ?? this.nextId("ta"));
        const existing = this.findByPk("TsukuruTradeAssurance", assuranceId);
        const order = this.findByPk("TsukuruPurchaseOrder", String(params.orderId))!;
        const row = {
          assuranceId,
          orderId: String(params.orderId),
          buyerId: String(order.buyerId),
          supplierId: String(order.supplierId),
          amountMicros: Number(params.amountMicros ?? order.totalMicros),
          currency: String(order.currency),
          settlementRail: "deferred-usdc-escrow-intent",
          escrowWalletRef: String(params.escrowWalletRef),
          milestoneCondition: String(params.milestoneCondition ?? "QC合格後の買い手手動確認"),
          disputeState: String(params.disputeState ?? "none"),
          disputeReason: String(params.disputeReason ?? ""),
          wirePolicy: "fail-closed-manual-consent",
          updatedAt: nowIso,
        };
        if (existing) {
          Object.assign(existing, row);
        } else {
          this.tables.TsukuruTradeAssurance.unshift(row);
        }
        return { targetType: "TsukuruTradeAssurance", targetId: assuranceId, summary: `遅延支払意図記録 (非預託・保証なし) (${row.disputeState}): ${assuranceId}` };
      }

      case "create-bot-draft": {
        const draftId = String(params.draftId ?? this.nextId("draft"));
        this.tables.TsukuruBotDraft.unshift({
          draftId,
          rfqId: String(params.rfqId),
          botProfileId: CANONICAL_BOT_PROFILE_ID,
          taskKind: String(params.taskKind),
          inferenceRail: String(params.inferenceRail ?? "itonami-on-device"),
          summary: String(params.summary ?? `ISIC 4610 ${String(params.taskKind)} 下書き`),
          recommendedPayloadJson: String(params.recommendedPayloadJson ?? "{}"),
          approvalState: "draft-only",
          createdAt: nowIso,
        });
        return { targetType: "TsukuruBotDraft", targetId: draftId, summary: `ISIC 4610 Bot 下書き生成 (${String(params.taskKind)}): ${draftId}` };
      }

      case "record-audit": {
        const auditId = this.nextUniqueAuditId();
        const opId = String(params.operationId ?? this.nextId("op"));
        this.tables.TsukuruAuditRecord.unshift({
          auditId,
          actionApiName: String(params.actionApiName ?? "record-audit"),
          targetObjectType: String(params.targetObjectType ?? "TsukuruAuditRecord"),
          targetId: String(params.targetId ?? auditId),
          actorKind: resolvedPrincipal.actorKind,
          actorId: resolvedPrincipal.actorId,
          operationId: opId,
          route: String(params.route ?? "local-inprocess"),
          verdict: String(params.verdict ?? "allow"),
          receiptDigestSha256: computeSyntheticReceiptDigest({ auditId, opId, nowIso }),
          summary: String(params.summary),
          recordedAt: nowIso,
        });
        return { targetType: "TsukuruAuditRecord", targetId: auditId, summary: String(params.summary) };
      }

      default:
        throw new Error(`Unsupported action: ${canonicalAction}`);
    }
  }

  async handleRequest(
    method: string,
    pathname: string,
    body?: Record<string, unknown>,
    principal?: ActorPrincipalInput,
  ): Promise<{ status: number; body: unknown }> {
    const segments = pathname.split("/").filter(Boolean);

    if (segments[4] === "fullMetadata" || segments[4] === "ontology") {
      return { status: 200, body: ontologyBundle };
    }

    if (segments[3] && segments[4] === "actionTypes" && segments[5]) {
      const rawAction = segments[5];
      const canonical = ACTION_ALIASES[rawAction] ?? rawAction;
      const targetType = ACTION_TARGET_OBJECT[canonical] ?? "TsukuruRfqInquiry";
      const isCreate = CREATE_ACTIONS.has(canonical);
      const rawOntology = (
        ontologyBundle as unknown as {
          ontology?: {
            actionTypes?: Record<
              string,
              {
                actionType?: {
                  metadata?: {
                    displayMetadata?: { displayName?: string; description?: string };
                    parameters?: Record<
                      string,
                      {
                        displayMetadata?: { displayName?: string };
                        type?: {
                          type?: string;
                          objectReference?: { objectTypeId?: string };
                          object?: { objectTypeApiName?: string };
                        };
                        required?: boolean;
                      }
                    >;
                  };
                };
              }
            >;
          };
        }
      ).ontology;
      const meta = rawOntology?.actionTypes?.[canonical]?.actionType?.metadata;
      const parameters: Record<string, unknown> = {};
      for (const [paramKey, param] of Object.entries(meta?.parameters ?? {})) {
        const objectTypeRef =
          param.type?.objectReference?.objectTypeId ?? param.type?.object?.objectTypeApiName;
        const isObjectParam =
          param.type?.type === "objectReference" || param.type?.type === "object";
        parameters[paramKey] = {
          displayName: param.displayMetadata?.displayName ?? paramKey,
          description: "",
          required: paramKey === "objectToModifyParameter" ? true : Boolean(param.required),
          dataType: isObjectParam
            ? {
                type: "object",
                objectTypeApiName: objectTypeRef ?? targetType,
                objectApiName: objectTypeRef ?? targetType,
              }
            : { type: param.type?.type ?? "string" },
          typeClasses: [],
        };
      }
      return {
        status: 200,
        body: {
          apiName: canonical,
          displayName: meta?.displayMetadata?.displayName ?? canonical,
          description: meta?.displayMetadata?.description ?? canonical,
          rid: `ri.actions.main.action-type.${canonical}`,
          status: "ACTIVE",
          parameters,
          operations: [
            isCreate
              ? { type: "createObject", objectTypeApiName: targetType }
              : { type: "modifyObject", objectTypeApiName: targetType },
          ],
        },
      };
    }

    if (segments[3] && segments[4] === "objectTypes" && segments[6] === "fullMetadata") {
      const objectType = segments[5] as TsukuruObjectTypeName;
      const pk = PK_FIELDS[objectType] ?? "id";
      const titleProp = TITLE_FIELDS[objectType] ?? pk;
      const rawOntology = (
        ontologyBundle as unknown as {
          ontology?: {
            objectTypes?: Record<
              string,
              {
                objectType?: {
                  displayMetadata?: { displayName?: string; pluralDisplayName?: string };
                  propertyTypes?: Record<
                    string,
                    {
                      apiName?: string;
                      type?: { type?: string };
                      displayMetadata?: { displayName?: string };
                    }
                  >;
                };
              }
            >;
          };
        }
      ).ontology;
      const ot = rawOntology?.objectTypes?.[objectType]?.objectType;
      const properties: Record<string, unknown> = {};
      for (const [propKey, prop] of Object.entries(ot?.propertyTypes ?? {})) {
        const apiName = prop.apiName ?? propKey;
        properties[apiName] = {
          displayName: prop.displayMetadata?.displayName ?? apiName,
          rid: `ri.ontology.main.property.${objectType}.${apiName}`,
          status: { type: "active" },
          visibility: "NORMAL",
          dataType: { type: prop.type?.type ?? "string" },
          typeClasses: [],
        };
      }
      if (!properties[pk]) {
        properties[pk] = {
          displayName: pk,
          rid: `ri.ontology.main.property.${objectType}.${pk}`,
          status: { type: "active" },
          visibility: "NORMAL",
          dataType: { type: "string" },
          typeClasses: [],
        };
      }
      return {
        status: 200,
        body: {
          objectType: {
            apiName: objectType,
            displayName: ot?.displayMetadata?.displayName ?? objectType,
            pluralDisplayName: ot?.displayMetadata?.pluralDisplayName ?? `${objectType}s`,
            primaryKey: pk,
            titleProperty: titleProp,
            rid: `ri.ontology.main.object-type.${objectType}`,
            status: "ACTIVE",
            visibility: "NORMAL",
            icon: { type: "blueprint", color: "#1a535c", name: "shop" },
            properties,
          },
          linkTypes: [],
          implementsInterfaces: [],
          implementsInterfaces2: {},
          sharedPropertyTypeMapping: {},
        },
      };
    }

    if (segments[4] === "objects" && segments[5]) {
      const objectType = segments[5] as TsukuruObjectTypeName;
      if (segments[6] && segments[7] === "links" && segments[8]) {
        const pkVal = decodeURIComponent(segments[6]);
        const linkName = segments[8];
        const linkDef = LINK_DEFS[linkName];
        if (!linkDef) {
          return { status: 200, body: { data: [] } };
        }
        const rows = (this.tables[linkDef.target] as unknown as Record<string, unknown>[])
          .filter((row) => String(row[linkDef.fk]) === pkVal)
          .map((row) => hydrateRow(linkDef.target, row));
        return { status: 200, body: { data: rows } };
      }
      if (segments[6] === "search" && method === "POST") {
        const where = body?.where as WhereClause | undefined;
        const rows = ((this.tables[objectType] as unknown as Record<string, unknown>[]) ?? [])
          .filter((row) => matchesWhere(row, where))
          .map((row) => hydrateRow(objectType, row));
        return { status: 200, body: { data: rows } };
      }
      if (segments[6] && method === "GET") {
        const row = this.findByPk(objectType, decodeURIComponent(segments[6]));
        if (!row) {
          return { status: 404, body: { errorCode: "OBJECT_NOT_FOUND", message: segments[6] } };
        }
        return { status: 200, body: hydrateRow(objectType, row) };
      }
      const where = body?.where as WhereClause | undefined;
      const rows = ((this.tables[objectType] as unknown as Record<string, unknown>[]) ?? [])
        .filter((row) => matchesWhere(row, where))
        .map((row) => hydrateRow(objectType, row));
      return { status: 200, body: { data: rows } };
    }

    if (segments[4] === "objectSets" && segments[5] === "loadObjects") {
      const objectSet = (body?.objectSet ?? {}) as {
        objectType?: TsukuruObjectTypeName;
        objectSet?: { objectType?: TsukuruObjectTypeName };
        where?: WhereClause;
      };
      const objectType = (objectSet.objectType ??
        objectSet.objectSet?.objectType) as TsukuruObjectTypeName;
      const rows = ((this.tables[objectType] as unknown as Record<string, unknown>[]) ?? [])
        .filter((row) => matchesWhere(row, objectSet.where))
        .map((row) => hydrateRow(objectType, row));
      return { status: 200, body: { data: rows } };
    }

    if (segments[4] === "objectSets" && segments[5] === "aggregate") {
      const objectSet = (body?.objectSet ?? {}) as {
        objectType?: TsukuruObjectTypeName;
        where?: WhereClause;
      };
      const rows = (
        (this.tables[objectSet.objectType as TsukuruObjectTypeName] as unknown as Record<
          string,
          unknown
        >[]) ?? []
      ).filter((row) => matchesWhere(row, objectSet.where));
      return {
        status: 200,
        body: {
          excludedItems: 0,
          accuracy: "ACCURATE",
          data: [{ group: {}, metrics: [{ name: "count", value: rows.length }] }],
        },
      };
    }

    if (method === "POST" && segments[4] === "actions" && segments[6] === "apply") {
      const rawAction = segments[5];
      const canonical = ACTION_ALIASES[rawAction] ?? rawAction;
      const mode = String(
        (body?.options as { mode?: string } | undefined)?.mode ?? "VALIDATE_AND_EXECUTE",
      );
      const params = (body?.parameters ?? {}) as Record<string, unknown>;

      const validation = this.validateAction(canonical, params, principal);
      if (!validation.valid) {
        const errorCode = validation.reason?.split(":")[0]?.trim() ?? "ACTION_VALIDATION_FAILED";
        if (mode !== "VALIDATE_ONLY" && PRINCIPAL_FORBIDDEN_CODES.has(errorCode)) {
          return {
            status: 403,
            body: {
              errorName: errorCode,
              errorCode,
              message: validation.reason,
            },
          };
        }
        return {
          status: 200,
          body: {
            validation: {
              result: "INVALID",
              submissionCriteria: [
                { configuredFailureMessage: validation.reason, result: "INVALID" },
              ],
              parameters: {},
            },
          },
        };
      }

      if (mode === "VALIDATE_ONLY") {
        return {
          status: 200,
          body: {
            validation: {
              result: "VALID",
              submissionCriteria: [],
              parameters: {},
            },
          },
        };
      }

      if (
        this.enforceLiveTradeWireClosed &&
        !this.liveTradeWireEnabled &&
        LIVE_TRADE_MUTATION_ACTIONS.has(canonical)
      ) {
        return {
          status: 403,
          body: {
            errorName: "LIVE_TRADE_WIRE_CLOSED",
            errorCode: "LIVE_TRADE_WIRE_CLOSED",
            message:
              "LIVE_TRADE_WIRE_CLOSED: 実行側ガードにより対外取引・エスクロー変更操作は Legal / Decision / Torihiki 承認まで閉鎖されています。",
          },
        };
      }

      const explicitOpId = typeof params.operationId === "string" ? params.operationId.trim() : "";
      if (explicitOpId && this.seenOperations.has(explicitOpId)) {
        return {
          status: 200,
          body: {
            validation: {
              result: "VALID",
              submissionCriteria: [],
              parameters: {},
            },
          },
        };
      }

      const resolvedPrincipal = this.resolvePrincipalForAudit(principal);
      const applied = this.applyMutation(canonical, params, resolvedPrincipal);
      const opId = explicitOpId || this.nextId("op");
      this.seenOperations.add(opId);

      const isCreate = CREATE_ACTIONS.has(canonical);
      let recordedAuditId: string | undefined;
      if (canonical !== "record-audit") {
        const recordedAt = new Date(this.nowMsProvider()).toISOString();
        recordedAuditId = this.nextUniqueAuditId();
        this.tables.TsukuruAuditRecord.unshift({
          auditId: recordedAuditId,
          actionApiName: canonical,
          targetObjectType: applied.targetType,
          targetId: applied.targetId,
          actorKind: resolvedPrincipal.actorKind,
          actorId: resolvedPrincipal.actorId,
          operationId: opId,
          route: "local-inprocess",
          verdict: "allow",
          receiptDigestSha256: computeSyntheticReceiptDigest({
            canonical,
            targetId: applied.targetId,
            opId,
            recordedAt,
          }),
          summary: applied.summary,
          recordedAt,
        });
      }
      this.emitChange();

      const editEntries: Array<{
        type: "addObject" | "modifyObject";
        primaryKey: string;
        objectType: string;
      }> = [
        {
          type: isCreate ? "addObject" : "modifyObject",
          primaryKey: applied.targetId,
          objectType: applied.targetType,
        },
      ];
      if (recordedAuditId) {
        editEntries.push({
          type: "addObject",
          primaryKey: recordedAuditId,
          objectType: "TsukuruAuditRecord",
        });
      }

      return {
        status: 200,
        body: {
          validation: {
            result: "VALID",
            submissionCriteria: [],
            parameters: {},
          },
          edits: {
            type: "edits",
            edits: editEntries,
            addedObjectCount: (isCreate ? 1 : 0) + (recordedAuditId ? 1 : 0),
            modifiedObjectsCount: isCreate ? 0 : 1,
            deletedObjectsCount: 0,
            addedLinksCount: 0,
            deletedLinksCount: 0,
          },
        },
      };
    }

    return { status: 200, body: { data: [] } };
  }

  createFetch(): typeof fetch {
    return async (input, init) => {
      const urlStr =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      const url = new URL(urlStr, "http://127.0.0.1:8788");
      const method = (init?.method ?? "GET").toUpperCase();
      const parsedBody =
        typeof init?.body === "string" && init.body.trim().length > 0
          ? (JSON.parse(init.body) as Record<string, unknown>)
          : undefined;

      const reqHeaders = new Headers(input instanceof Request ? input.headers : undefined);
      if (init?.headers) {
        new Headers(init.headers).forEach((value, key) => {
          reqHeaders.set(key, value);
        });
      }
      const headerActorKind = reqHeaders.get("X-Tsukuru-Actor-Kind")?.trim();
      const headerActorId = reqHeaders.get("X-Tsukuru-Actor-Id")?.trim();
      const headerBotProfileId = reqHeaders.get("X-Tsukuru-Bot-Profile-Id")?.trim();
      const principal: ActorPrincipalInput | undefined =
        headerActorKind !== undefined ||
        headerActorId !== undefined ||
        headerBotProfileId !== undefined
          ? {
              actorKind: headerActorKind,
              actorId: headerActorId,
              botProfileId: headerBotProfileId,
            }
          : undefined;

      const result = await this.handleRequest(method, url.pathname, parsedBody, principal);
      return new Response(JSON.stringify(result.body), {
        status: result.status,
        headers: { "Content-Type": "application/json" },
      });
    };
  }
}
