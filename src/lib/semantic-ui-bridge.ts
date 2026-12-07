import type { TsukuruSupplierQuoteRow } from "../../ontology/seed";

export interface ValidationResult {
  valid: boolean;
  reason?: string;
}

export interface B2bGovernanceComparisonRow {
  dimension: string;
  typicalMarketplace: string;
  tsukuruApp: string;
}

export const B2B_GOVERNANCE_COMPARISON_MATRIX: B2bGovernanceComparisonRow[] = [
  {
    dimension: "サプライヤー情報・申告区分",
    typicalMarketplace: "プラットフォーム中央審査バッジ（第三者認証・ランク表示）",
    tsukuruApp: "TsukuruSupplier + TsukuruFactoryFacility（初期シードは架空デモ・サプライヤー情報は本人の自己申告／未審査。blocked のみ fail-closed 遮断）",
  },
  {
    dimension: "卸売カタログ・階層価格・MOQ",
    typicalMarketplace: "MOQ・数量帯別単価ティア・OEM/ODM カスタマイズ可否表示",
    tsukuruApp: "TsukuruCatalogListing（MOQ・Tier1/2/3 単価・リードタイム・設計テンプレート参照・stock/bto/mto/cto デモ表示）",
  },
  {
    dimension: "引き合い (RFQ)・見積比較",
    typicalMarketplace: "RFQ 発行・複数サプライヤー応札・メッセージ比較",
    tsukuruApp: "TsukuruRfqInquiry + TsukuruDesignArtifact（図面本体は送らず SHA-256 ハッシュのみ扱う）・TsukuruSupplierQuote（下書き比較・人間専用採択）",
  },
  {
    dimension: "サンプル・生産進捗・QC 検品",
    typicalMarketplace: "サンプル発注・生産モニタリング・出荷前検品連携",
    tsukuruApp: "TsukuruSampleRequest + TsukuruPurchaseOrder（手動確認）+ TsukuruQualityInspection（AQL 証跡記録専用・品質保証なし）",
  },
  {
    dimension: "越境物流・貿易条件 (Incoterms)",
    typicalMarketplace: "海運・空運・通関追跡・FOB/CIF/DDP 等",
    tsukuruApp: "TsukuruShipment（11 種 Incoterms・6〜10 桁 HS コード・自己申告ステータス記録）",
  },
  {
    dimension: "遅延支払意図（非預託）・紛争記録",
    typicalMarketplace: "プラットフォーム預託型エスクロー・代金保証・紛争仲裁",
    tsukuruApp: "TsukuruTradeAssurance（当社は資金・USDC・鍵を預からず支払を保証しない。遅延支払意図レコードのみ・kagitaba:// 利用者保管庫参照限定・取消は意図の取消）",
  },
  {
    dimension: "AI ソーシング補助・権限統制",
    typicalMarketplace: "自動アシスタントによる推奨・状態変更境界が曖昧",
    tsukuruApp: "ISIC 4610 commission-broker-governor（許可リスト create-bot-draft のみ・Bot 出力は下書き。発注・承認・送金は不実行、運営者は売買非当事者）",
  },
  {
    dimension: "データ主権・監査・OSDK 統合",
    typicalMarketplace: "独自クローズド SaaS DB・プラットフォーム預託",
    tsukuruApp: "Palantir OSDK (ri.ontology.yataverse.ontology.tsukuru) + Yataverse E2EE/CID + Tauri v3 厳格 CSP・全操作 SHA-256 監査",
  },
];

export const INCOTERMS = new Set([
  "EXW",
  "FCA",
  "CPT",
  "CIP",
  "DAP",
  "DPU",
  "DDP",
  "FAS",
  "FOB",
  "CFR",
  "CIF",
]);

export const FULFILLMENT_MODES = new Set(["stock", "bto", "mto", "cto"]);

export const ARTIFACT_KINDS = new Set([
  "step",
  "iges",
  "gltf",
  "autocad-dxf",
  "autocad-dwg-reference",
  "fusion360-archive-reference",
  "pdf-drawing",
  "spec-text",
  "openusd-usda",
]);

export const CANONICAL_BOT_PROFILE_ID = "bot-profile:cloud-itonami-isic-4610" as const;
export const CANONICAL_BOT_GOVERNOR = "commission-broker-governor" as const;

export const BOT_ALLOWED_ACTIONS = new Set([
  "create-bot-draft",
  "createBotDraft",
]);

export const BOT_ALLOWED_TASKS = new Set([
  "find-suppliers",
  "draft-rfq",
  "compare-quotes",
  "summarize-quote",
]);

export const HUMAN_ONLY_ACTIONS = new Set([
  "publish-rfq-inquiry",
  "publishRfqInquiry",
  "award-supplier-quote",
  "awardSupplierQuote",
  "place-purchase-order",
  "placePurchaseOrder",
  "cancel-rfq-inquiry",
  "cancelRfqInquiry",
  "manage-trade-assurance",
  "manageTradeAssurance",
]);

const FORBIDDEN_IDS = new Set(["__proto__", "constructor", "prototype"]);

// Construct PEM header patterns dynamically so static secret scanners do not false-positive.
const PEM_HEADERS = [
  ["BEGIN ", "PRIVATE KEY"].join(""),
  ["BEGIN RSA ", "PRIVATE KEY"].join(""),
  ["BEGIN EC ", "PRIVATE KEY"].join(""),
  ["BEGIN OPENSSH ", "PRIVATE KEY"].join(""),
];

export function validateSafeId(raw: unknown, field = "id"): ValidationResult {
  const value = String(raw ?? "").trim();
  if (
    !value ||
    FORBIDDEN_IDS.has(value) ||
    !/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(value)
  ) {
    return { valid: false, reason: `INVALID_${field.toUpperCase()}: 安全な識別子形式ではありません (${value})` };
  }
  return { valid: true };
}

export function validateHsCode(raw: unknown): ValidationResult {
  const value = String(raw ?? "").trim();
  if (!/^\d{6,10}$/.test(value)) {
    return { valid: false, reason: `INVALID_HS_CODE: 6〜10桁の HS コードを指定してください (${value})` };
  }
  return { valid: true };
}

export function validateCurrency(raw: unknown): ValidationResult {
  const value = String(raw ?? "").trim();
  if (!/^[A-Z]{3}$/.test(value)) {
    return { valid: false, reason: `INVALID_CURRENCY: ISO 4217 3文字通貨コードを指定してください (${value})` };
  }
  return { valid: true };
}

export function validateCountry(raw: unknown): ValidationResult {
  const value = String(raw ?? "").trim();
  if (!/^[A-Z]{2}$/.test(value)) {
    return { valid: false, reason: `INVALID_COUNTRY: ISO 3166-1 2文字国コードを指定してください (${value})` };
  }
  return { valid: true };
}

export function validateIncoterm(raw: unknown): ValidationResult {
  const value = String(raw ?? "").trim();
  if (!INCOTERMS.has(value)) {
    return { valid: false, reason: `INVALID_INCOTERM: 未対応の Incoterm です (${value})` };
  }
  return { valid: true };
}

export function validateFulfillmentMode(raw: unknown): ValidationResult {
  const value = String(raw ?? "").trim();
  if (!FULFILLMENT_MODES.has(value)) {
    return { valid: false, reason: `INVALID_FULFILLMENT_MODE: stock/bto/mto/cto のいずれかを指定してください (${value})` };
  }
  return { valid: true };
}

export function validateArtifact(kindRaw: unknown, nameRaw: unknown, sha256Raw: unknown): ValidationResult {
  const kind = String(kindRaw ?? "").trim();
  const name = String(nameRaw ?? "").trim();
  const sha256 = String(sha256Raw ?? "").trim();
  if (!ARTIFACT_KINDS.has(kind)) {
    return { valid: false, reason: `INVALID_ARTIFACT_KIND: 未対応の図面種別です (${kind})` };
  }
  if (!name || name.length > 200) {
    return { valid: false, reason: "INVALID_ARTIFACT_NAME: 図面ファイル名は 1〜200 文字が必要です" };
  }
  if (!/^[0-9a-f]{64}$/.test(sha256)) {
    return { valid: false, reason: "INVALID_ARTIFACT_SHA256: 64文字小文字 hex の SHA-256 が必須です" };
  }
  return { valid: true };
}

export function validateTieredPricing(
  moq: number,
  tier1MaxQty: number,
  tier1PriceMicros: number,
  tier2MaxQty: number,
  tier2PriceMicros: number,
  tier3PriceMicros: number,
): ValidationResult {
  if (!Number.isFinite(moq) || moq <= 0) {
    return { valid: false, reason: "INVALID_MOQ: MOQ は正の数である必要があります" };
  }
  if (tier1MaxQty < moq || tier2MaxQty <= tier1MaxQty) {
    return { valid: false, reason: "INVALID_PRICE_TIER_QTY: 階層数量は moq <= tier1MaxQty < tier2MaxQty が必須です" };
  }
  if (
    tier1PriceMicros <= 0 ||
    tier2PriceMicros <= 0 ||
    tier3PriceMicros <= 0 ||
    tier1PriceMicros < tier2PriceMicros ||
    tier2PriceMicros < tier3PriceMicros
  ) {
    return { valid: false, reason: "INVALID_PRICE_TIER_ORDER: 大口ティア単価は単調非増加である必要があります" };
  }
  return { valid: true };
}

export function validateActorKind(actorKind: unknown): ValidationResult {
  const value = String(actorKind ?? "").trim();
  if (!value) {
    return {
      valid: false,
      reason:
        "MISSING_ACTOR_PRINCIPAL: 認証済み主体 (actorKind: human | ai-agent) が未指定のため操作を拒否しました。",
    };
  }
  if (value !== "human" && value !== "ai-agent") {
    return { valid: false, reason: `INVALID_ACTOR_KIND: human または ai-agent が必須です (${value})` };
  }
  return { valid: true };
}

export function validateCanonicalBotProfileId(raw: unknown): ValidationResult {
  const value = String(raw ?? "").trim();
  if (value !== CANONICAL_BOT_PROFILE_ID) {
    return {
      valid: false,
      reason: `INVALID_BOT_PROFILE_ID: 正本 Bot Profile ID ('${CANONICAL_BOT_PROFILE_ID}') と一致しないため拒否しました (${value})。`,
    };
  }
  return { valid: true };
}

export function validateActorActionBoundary(
  actorKindRaw: unknown,
  canonicalAction: string,
): ValidationResult {
  const actorKind = String(actorKindRaw ?? "").trim();
  if (!actorKind) {
    return {
      valid: false,
      reason:
        "MISSING_ACTOR_PRINCIPAL: 認証済み主体 (actorKind: human | ai-agent) が未指定のため操作を拒否しました。",
    };
  }
  if (actorKind === "human") {
    return { valid: true };
  }
  if (actorKind === "ai-agent") {
    if (BOT_ALLOWED_ACTIONS.has(canonicalAction)) {
      return { valid: true };
    }
    return {
      valid: false,
      reason: `BOT_MUTATION_FORBIDDEN: ISIC 4610 許可リストにより ai-agent は '${canonicalAction}' を実行できません (許可 Action: create-bot-draft のみ)。`,
    };
  }
  return {
    valid: false,
    reason: `INVALID_ACTOR_KIND: human または ai-agent が必須です (${actorKind})`,
  };
}

export function validateKagitabaRef(raw: unknown): ValidationResult {
  if (typeof raw !== "string") {
    return {
      valid: false,
      reason: `INVALID_KAGITABA_REF: kagitaba://<vault>/<key> 形式の文字列が必須です (${String(raw)})`,
    };
  }
  const upper = raw.toUpperCase();
  if (
    PEM_HEADERS.some((header) => upper.includes(header)) ||
    upper.includes("PASSWORD=") ||
    /[\r\n]/.test(raw)
  ) {
    return {
      valid: false,
      reason: "SECRET_MATERIAL_FORBIDDEN: 秘密鍵や平文認証情報は保持禁止です。kagitaba://<vault>/<key> のみ指定してください。",
    };
  }
  if (raw !== raw.trim() || !/^kagitaba:\/\/[a-zA-Z0-9._-]+\/[a-zA-Z0-9._/-]+$/.test(raw)) {
    return {
      valid: false,
      reason: `INVALID_KAGITABA_REF: 前後空白を含まない厳密な kagitaba://<vault>/<key> 形式が必須です (${raw})`,
    };
  }
  return { valid: true };
}

export function rankValidQuotes(
  quotes: ReadonlyArray<TsukuruSupplierQuoteRow>,
  nowMs: number,
): TsukuruSupplierQuoteRow[] {
  return quotes
    .filter((q) => {
      if (q.state !== "submitted") return false;
      const validTs = Date.parse(q.validUntil);
      return Number.isFinite(validTs) && validTs > nowMs;
    })
    .slice()
    .sort((a, b) => {
      if (a.totalMicros !== b.totalMicros) return a.totalMicros - b.totalMicros;
      if (a.leadTimeDays !== b.leadTimeDays) return a.leadTimeDays - b.leadTimeDays;
      return a.supplierId.localeCompare(b.supplierId);
    });
}

function stableHexDigest64(seedInput: string): string {
  // Deterministic 256-bit (64 hex chars) pure JS digest safe across browser/WebView/Node.
  const h = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  for (let i = 0; i < seedInput.length; i++) {
    const ch = seedInput.charCodeAt(i);
    for (let j = 0; j < 8; j++) {
      h[j] = Math.imul(h[j] ^ ((ch + i * 31 + j * 17) >>> 0), 0x01000193) >>> 0;
      h[j] = ((h[j] << ((j % 7) + 1)) | (h[j] >>> (32 - ((j % 7) + 1)))) >>> 0;
    }
  }
  return h.map((v) => v.toString(16).padStart(8, "0")).join("");
}

export function computeBoundApprovalDigest(params: {
  buyerId: string;
  rfqId: string;
  supplierId: string;
  unitPriceMicros: number;
  quantity: number;
  currency: string;
  totalMicros: number;
}): string {
  const canonical = JSON.stringify({
    action: "place-purchase-order",
    approvedBy: params.buyerId,
    rfqId: params.rfqId,
    supplierId: params.supplierId,
    unitPriceMicros: params.unitPriceMicros,
    quantity: params.quantity,
    currency: params.currency,
    totalMicros: params.totalMicros,
  });
  return stableHexDigest64(canonical);
}

export function computeSyntheticReceiptDigest(payload: Record<string, unknown>): string {
  return stableHexDigest64(JSON.stringify(payload));
}

export function formatMicrosCurrency(micros: number, currency = "USD"): string {
  const amount = micros / 1_000_000;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}
