import {
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useObservableClient, useOsdkAction, useOsdkObjects } from "@osdk/react";
import { useOsdkTheme } from "@osdk/react-components/experimental/theme";
import {
  TsukuruAuditRecord,
  TsukuruBotDraft,
  TsukuruCatalogListing,
  TsukuruDesignArtifact,
  TsukuruFactoryFacility,
  TsukuruPurchaseOrder,
  TsukuruQualityInspection,
  TsukuruRfqInquiry,
  TsukuruSampleRequest,
  TsukuruShipment,
  TsukuruSupplier,
  TsukuruSupplierQuote,
  TsukuruTradeAssurance,
  attachDesignArtifact,
  awardSupplierQuote,
  createBotDraft,
  createRfqInquiry,
  manageTradeAssurance,
  placePurchaseOrder,
  publishRfqInquiry,
  recordQualityInspection,
  requestProductSample,
  updateProductionProgress,
  upsertShipment,
} from "@itonami/tsukuru-sdk";
import type { TsukuruSupplierQuoteRow } from "../../ontology/seed";
import {
  B2B_GOVERNANCE_COMPARISON_MATRIX,
  computeBoundApprovalDigest,
  formatMicrosCurrency,
  rankValidQuotes,
} from "../lib/semantic-ui-bridge";
import type { TsukuruClientBundle, TsukuruRouteState } from "../lib/tsukuru-osdk-client";
import {
  type GlobalManufacturerCandidateRow,
  type GleifEntityLookupRow,
  SANCTIONS_PRE_SCREENING_DISCLAIMER,
  type SanctionsScreeningHitRow,
  type SupplierProvenanceBadge,
  type YataverseSqlAdapter,
  createYataverseSqlAdapter,
} from "../lib/yataverse-sql-adapter";
import {
  TsukuruActionConfirmDialog,
  type TsukuruValidationPreview,
} from "./TsukuruActionConfirmDialog";

type TabKey =
  | "catalog-suppliers"
  | "rfq-quotes"
  | "orders-qc"
  | "logistics-assurance"
  | "governance-boundary"
  | "ontology-audit";

type Row = Record<string, unknown>;

interface TsukuruViewState {
  suppliers: Row[];
  facilities: Row[];
  listings: Row[];
  rfqs: Row[];
  artifacts: Row[];
  quotes: Row[];
  samples: Row[];
  orders: Row[];
  inspections: Row[];
  shipments: Row[];
  assurances: Row[];
  botDrafts: Row[];
  audits: Row[];
}

/** The quote deadline a new request proposes, counted from today. */
const QUOTE_DEADLINE_DAYS = 30;

function statusBadgeClass(status: string): string {
  const s = status.toLowerCase();
  if (
    [
      "active",
      "passed",
      "pass",
      "open",
      "ordered",
      "evaluated-pass",
      "export-cleared",
      "delivered",
      "allow",
      "allow-draft-only",
    ].includes(s)
  ) {
    return "tsukuru-badge tsukuru-badge--ok";
  }
  if (
    [
      "draft",
      "draft-only",
      "awarded",
      "requested",
      "in-transit",
      "pre-shipment-qc",
      "material-procurement",
      "intent-recorded-fail-closed",
      "conditional-pass",
      "submitted",
      "unverified-self-declared",
      "self-declared-unverified",
      "self-declared-demo",
    ].includes(s)
  ) {
    return "tsukuru-badge tsukuru-badge--warn";
  }
  return "tsukuru-badge tsukuru-badge--danger";
}

function formatSanctionsLabel(raw: string): string {
  return raw.trim() === "blocked" ? "遮断 (fail-closed)" : "未審査／自己申告";
}

function formatExportControlLabel(raw: string): string {
  return raw.trim() === "sanctions-denied" ? "遮断テスト対象" : "自己申告・未検証";
}

function formatSupplierTierLabel(raw: string): string {
  return raw.trim() === "suspended" ? "停止デモ" : "架空デモ・自己申告（未検証）";
}

export function extractValidationPreview(
  res: unknown,
  previewLines: string[],
): TsukuruValidationPreview {
  const payload = res as {
    result?: string;
    submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
    validation?: {
      result?: string;
      submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
    };
  };
  const v = payload?.validation ?? payload;
  if (!v || v.result !== "VALID") {
    const reason =
      v?.submissionCriteria?.find((c) => c.configuredFailureMessage)?.configuredFailureMessage ??
      "OSDK 事前検証 (VALIDATE_ONLY) で明示的な VALID が得られなかったため失敗しました。";
    return { valid: false, reason };
  }
  return { valid: true, previewLines };
}

function provenanceBadgeClass(badge: SupplierProvenanceBadge): string {
  if (badge === "observed-public-registry") {
    return "tsukuru-badge tsukuru-badge--info";
  }
  if (badge === "sanctions-review-hit") {
    return "tsukuru-badge tsukuru-badge--danger";
  }
  return "tsukuru-badge tsukuru-badge--warn";
}

function formatProvenanceBadgeLabel(badge: SupplierProvenanceBadge): string {
  switch (badge) {
    case "demo-seed":
      return "demo-seed (架空デモ / ontology/seed.ts)";
    case "candidate-unverified":
      return "candidate-unverified (未オンボード候補)";
    case "observed-public-registry":
      return "observed-public-registry (公開台帳メタデータ)";
    case "sanctions-review-hit":
      return "sanctions-review-hit (事前確認シグナル)";
    case "unmeasured":
      return "unmeasured (未計測・CID 未添付)";
  }
}

type YataverseSqlViewKind = "candidates" | "gleif" | "sanctions";

export interface TsukuruAppProps {
  bundle: TsukuruClientBundle;
  yataverseSqlAdapter?: YataverseSqlAdapter;
}

export function TsukuruApp({ bundle, yataverseSqlAdapter }: TsukuruAppProps) {
  const { resolvedTheme, setTheme } = useOsdkTheme();
  const observableClient = useObservableClient();
  const sqlAdapter = useMemo(
    () => yataverseSqlAdapter ?? createYataverseSqlAdapter(),
    [yataverseSqlAdapter],
  );
  const [tab, setTab] = useState<TabKey>("catalog-suppliers");
  const [routeState, setRouteState] = useState<TsukuruRouteState>(bundle.getRouteState());

  // Catalog search & filter state
  const [catalogSearch, setCatalogSearch] = useState("");
  const [fulfillmentFilter, setFulfillmentFilter] = useState("all");
  const [incotermFilter, setIncotermFilter] = useState("all");

  // Yataverse Ontology SQL read-only discovery state (explicit user trigger only; never falls back to demo-seed)
  const [sqlCountry, setSqlCountry] = useState("");
  const [sqlIsic, setSqlIsic] = useState("");
  const [sqlQueryText, setSqlQueryText] = useState("");
  const [sqlLoading, setSqlLoading] = useState(false);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const [sqlActiveKind, setSqlActiveKind] = useState<YataverseSqlViewKind | null>(null);
  const [sqlCandidateRows, setSqlCandidateRows] = useState<GlobalManufacturerCandidateRow[]>([]);
  const [sqlGleifRows, setSqlGleifRows] = useState<GleifEntityLookupRow[]>([]);
  const [sqlSanctionsRows, setSqlSanctionsRows] = useState<SanctionsScreeningHitRow[]>([]);
  const [sqlSanctionsStatus, setSqlSanctionsStatus] = useState<
    "sanctions-review-hit" | "no-hit-in-indexed-public-lists" | null
  >(null);

  // RFQ creation / artifact attach state
  const [newRfqMode, setNewRfqMode] = useState("mto");
  const [newRfqQty, setNewRfqQty] = useState("1000");
  const [artifactSha256, setArtifactSha256] = useState(
    "111122223333444455556666777788889999aaaabbbbccccddddeeeeffff0000",
  );

  // Audit filter
  const [auditActionFilter, setAuditActionFilter] = useState("all");

  const suppliersQuery = useOsdkObjects(TsukuruSupplier, { pageSize: 50 });
  const facilitiesQuery = useOsdkObjects(TsukuruFactoryFacility, { pageSize: 50 });
  const listingsQuery = useOsdkObjects(TsukuruCatalogListing, { pageSize: 50 });
  const rfqsQuery = useOsdkObjects(TsukuruRfqInquiry, { pageSize: 50 });
  const artifactsQuery = useOsdkObjects(TsukuruDesignArtifact, { pageSize: 50 });
  const quotesQuery = useOsdkObjects(TsukuruSupplierQuote, { pageSize: 50 });
  const samplesQuery = useOsdkObjects(TsukuruSampleRequest, { pageSize: 50 });
  const ordersQuery = useOsdkObjects(TsukuruPurchaseOrder, { pageSize: 50 });
  const inspectionsQuery = useOsdkObjects(TsukuruQualityInspection, { pageSize: 50 });
  const shipmentsQuery = useOsdkObjects(TsukuruShipment, { pageSize: 50 });
  const assurancesQuery = useOsdkObjects(TsukuruTradeAssurance, { pageSize: 50 });
  const botDraftsQuery = useOsdkObjects(TsukuruBotDraft, { pageSize: 50 });
  const auditsQuery = useOsdkObjects(TsukuruAuditRecord, { pageSize: 50 });

  const requestSampleAct = useOsdkAction(requestProductSample);
  const createRfqAct = useOsdkAction(createRfqInquiry);
  const attachArtifactAct = useOsdkAction(attachDesignArtifact);
  const publishRfqAct = useOsdkAction(publishRfqInquiry);
  const awardQuoteAct = useOsdkAction(awardSupplierQuote);
  const createBotDraftAct = useOsdkAction(createBotDraft);
  const placeOrderAct = useOsdkAction(placePurchaseOrder);
  const updateProgressAct = useOsdkAction(updateProductionProgress);
  const recordQcAct = useOsdkAction(recordQualityInspection);
  const upsertShipmentAct = useOsdkAction(upsertShipment);
  const manageAssuranceAct = useOsdkAction(manageTradeAssurance);

  const data: TsukuruViewState = useMemo(
    () => ({
      suppliers: (suppliersQuery.data ?? []) as unknown as Row[],
      facilities: (facilitiesQuery.data ?? []) as unknown as Row[],
      listings: (listingsQuery.data ?? []) as unknown as Row[],
      rfqs: (rfqsQuery.data ?? []) as unknown as Row[],
      artifacts: (artifactsQuery.data ?? []) as unknown as Row[],
      quotes: (quotesQuery.data ?? []) as unknown as Row[],
      samples: (samplesQuery.data ?? []) as unknown as Row[],
      orders: (ordersQuery.data ?? []) as unknown as Row[],
      inspections: (inspectionsQuery.data ?? []) as unknown as Row[],
      shipments: (shipmentsQuery.data ?? []) as unknown as Row[],
      assurances: (assurancesQuery.data ?? []) as unknown as Row[],
      botDrafts: (botDraftsQuery.data ?? []) as unknown as Row[],
      audits: (auditsQuery.data ?? []) as unknown as Row[],
    }),
    [
      suppliersQuery.data,
      facilitiesQuery.data,
      listingsQuery.data,
      rfqsQuery.data,
      artifactsQuery.data,
      quotesQuery.data,
      samplesQuery.data,
      ordersQuery.data,
      inspectionsQuery.data,
      shipmentsQuery.data,
      assurancesQuery.data,
      botDraftsQuery.data,
      auditsQuery.data,
    ],
  );

  const loading =
    suppliersQuery.isLoading ||
    facilitiesQuery.isLoading ||
    listingsQuery.isLoading ||
    rfqsQuery.isLoading ||
    artifactsQuery.isLoading ||
    quotesQuery.isLoading ||
    samplesQuery.isLoading ||
    ordersQuery.isLoading ||
    inspectionsQuery.isLoading ||
    shipmentsQuery.isLoading ||
    assurancesQuery.isLoading ||
    botDraftsQuery.isLoading ||
    auditsQuery.isLoading;

  const firstQueryError =
    suppliersQuery.error ??
    facilitiesQuery.error ??
    listingsQuery.error ??
    rfqsQuery.error ??
    artifactsQuery.error ??
    quotesQuery.error ??
    samplesQuery.error ??
    ordersQuery.error ??
    inspectionsQuery.error ??
    shipmentsQuery.error ??
    assurancesQuery.error ??
    botDraftsQuery.error ??
    auditsQuery.error;
  const loadError = firstQueryError
    ? firstQueryError instanceof Error
      ? firstQueryError.message
      : String(firstQueryError)
    : null;

  const refreshAll = useCallback(async () => {
    await observableClient.invalidateAll();
  }, [observableClient]);

  const runSqlCandidatesQuery = useCallback(async () => {
    setSqlLoading(true);
    setSqlError(null);
    setSqlActiveKind("candidates");
    setSqlGleifRows([]);
    setSqlSanctionsRows([]);
    setSqlSanctionsStatus(null);
    try {
      const res = await sqlAdapter.queryGlobalManufacturerCandidates({
        countryIso2: sqlCountry || undefined,
        isicPrefix: sqlIsic || undefined,
        searchTerm: sqlQueryText || undefined,
        limit: 25,
      });
      setSqlCandidateRows(res.rows);
    } catch (err) {
      setSqlCandidateRows([]);
      setSqlError(err instanceof Error ? err.message : String(err));
    } finally {
      setSqlLoading(false);
    }
  }, [sqlAdapter, sqlCountry, sqlIsic, sqlQueryText]);

  const runSqlGleifQuery = useCallback(async () => {
    setSqlLoading(true);
    setSqlError(null);
    setSqlActiveKind("gleif");
    setSqlCandidateRows([]);
    setSqlSanctionsRows([]);
    setSqlSanctionsStatus(null);
    const trimmed = sqlQueryText.trim();
    const looksLikeLei = /^[0-9A-Za-z]{20}$/.test(trimmed);
    try {
      const res = await sqlAdapter.queryGleifEntityLookup({
        lei: looksLikeLei ? trimmed.toUpperCase() : undefined,
        legalName: !looksLikeLei ? trimmed : undefined,
        countryIso2: sqlCountry || undefined,
        limit: 25,
      });
      setSqlGleifRows(res.rows);
    } catch (err) {
      setSqlGleifRows([]);
      setSqlError(err instanceof Error ? err.message : String(err));
    } finally {
      setSqlLoading(false);
    }
  }, [sqlAdapter, sqlCountry, sqlQueryText]);

  const runSqlSanctionsQuery = useCallback(async () => {
    setSqlLoading(true);
    setSqlError(null);
    setSqlActiveKind("sanctions");
    setSqlCandidateRows([]);
    setSqlGleifRows([]);
    setSqlSanctionsStatus(null);
    const trimmed = sqlQueryText.trim();
    const looksLikeLei = /^[0-9A-Za-z]{20}$/.test(trimmed);
    try {
      const res = await sqlAdapter.querySanctionsScreeningPreview({
        lei: looksLikeLei ? trimmed.toUpperCase() : undefined,
        legalName: !looksLikeLei ? trimmed : undefined,
        countryIso2: sqlCountry || undefined,
        limit: 25,
      });
      setSqlSanctionsRows(res.rows);
      setSqlSanctionsStatus(res.status);
    } catch (err) {
      setSqlSanctionsRows([]);
      setSqlSanctionsStatus(null);
      setSqlError(err instanceof Error ? err.message : String(err));
    } finally {
      setSqlLoading(false);
    }
  }, [sqlAdapter, sqlCountry, sqlQueryText]);

  useEffect(() => {
    const unsubEngine = bundle.engine.subscribe(() => {
      void observableClient.invalidateAll();
    });
    const unsubRoute = bundle.subscribeRoute(() => {
      setRouteState(bundle.getRouteState());
    });
    return () => {
      unsubEngine();
      unsubRoute();
    };
  }, [bundle, observableClient]);

  const filteredListings = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return data.listings.filter((item) => {
      const modes = String(item.fulfillmentModesCsv ?? "").split(",");
      if (fulfillmentFilter !== "all" && !modes.includes(fulfillmentFilter)) {
        return false;
      }
      if (incotermFilter !== "all" && String(item.incoterm) !== incotermFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = `${String(item.title)} ${String(item.category)} ${String(item.hsCode)}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [data.listings, catalogSearch, fulfillmentFilter, incotermFilter]);

  const openRfq = data.rfqs.find((r) => String(r.state) === "open") ?? data.rfqs[0];
  const draftRfq = data.rfqs.find((r) => String(r.state) === "draft");
  const awardedRfq = data.rfqs.find((r) => String(r.state) === "awarded");
  const primaryListing = filteredListings[0] ?? data.listings[0];
  const primaryOrder = data.orders[0];

  const rankedOpenQuotes = useMemo(() => {
    if (!openRfq) return [];
    const rfqQuotes = data.quotes.filter(
      (q) => String(q.rfqId) === String(openRfq.rfqId),
    ) as unknown as TsukuruSupplierQuoteRow[];
    return rankValidQuotes(rfqQuotes, Date.now());
  }, [data.quotes, openRfq]);

  const filteredAudits = useMemo(() => {
    if (auditActionFilter === "all") return data.audits;
    return data.audits.filter((a) => String(a.actionApiName) === auditActionFilter);
  }, [data.audits, auditActionFilter]);

  const isDark = resolvedTheme === "dark";

  const tabs: Array<[TabKey, string]> = [
    ["catalog-suppliers", "カタログ・サプライヤー検索"],
    ["rfq-quotes", "RFQ・見積比較"],
    ["orders-qc", "サンプル・発注・QC 検品"],
    ["logistics-assurance", "越境物流・遅延支払意図（非預託）"],
    ["governance-boundary", "ISIC 4610 統制・利用境界・利用規約"],
    ["ontology-audit", "OSDK オントロジー・監査"],
  ];

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }
    if (nextIndex === null) {
      return;
    }
    event.preventDefault();
    const [nextKey] = tabs[nextIndex];
    setTab(nextKey);
    tabRefs.current[nextKey]?.focus();
  };

  const renderTabPanel = (
    key: TabKey,
    ariaLabel: string,
    renderContent: () => ReactNode,
  ) => {
    const isActive = tab === key;
    return (
      <div
        role="tabpanel"
        id={`tsukuru-panel-${key}`}
        aria-labelledby={`tsukuru-tab-${key}`}
        tabIndex={isActive ? 0 : undefined}
        hidden={!isActive}
        className="tsukuru-stack"
        aria-label={ariaLabel}
      >
        {loading
          ? isActive && (
              <section className="tsukuru-card" role="status">
                OSDK B2B データグラフを読み込み中...
              </section>
            )
          : isActive && renderContent()}
      </div>
    );
  };

  return (
    <div className="tsukuru-shell">
      <header className="tsukuru-header">
        <div className="tsukuru-brand">
          <h1>Tsukuru — B2B 調達・OEM/ODM 下書き・比較ワークスペース</h1>
          <p>
            Yataverse × Palantir OSDK (
            <span className="tsukuru-mono">ri.ontology.yataverse.ontology.tsukuru</span>) · ISIC 4610
            commission-broker-governor · Tauri v3
          </p>
        </div>
        <div className="tsukuru-header-controls">
          <span
            className={
              routeState.route === "yataverse-loopback"
                ? "tsukuru-badge tsukuru-badge--ok"
                : "tsukuru-badge tsukuru-badge--warn"
            }
          >
            経路: {routeState.route}
          </span>
          <span className="tsukuru-badge tsukuru-badge--ok">
            ISIC 4610: Draft-Only Bot / Human Approval
          </span>
          <button
            type="button"
            className="tsukuru-btn"
            onClick={() => setTheme(isDark ? "light" : "dark")}
          >
            {isDark ? "ライトテーマへ切替" : "ダークテーマへ切替"}
          </button>
        </div>
      </header>

      <nav className="tsukuru-nav" role="tablist" aria-label="Tsukuru 機能セクション">
        {tabs.map(([key, label], index) => (
          <button
            key={key}
            ref={(el) => {
              tabRefs.current[key] = el;
            }}
            id={`tsukuru-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={tab === key}
            aria-controls={`tsukuru-panel-${key}`}
            tabIndex={tab === key ? 0 : -1}
            className={tab === key ? "tsukuru-btn tsukuru-btn--active" : "tsukuru-btn"}
            onClick={() => setTab(key)}
            onKeyDown={(event) => handleTabKeyDown(event, index)}
          >
            {label}
          </button>
        ))}
      </nav>

      <section
        className="tsukuru-card"
        role="region"
        aria-label="仲介者境界・非預託・未審査デモ注記"
        style={{ marginBottom: "1rem" }}
      >
        <p className="tsukuru-muted" style={{ margin: 0 }}>
          <strong>利用境界・重要注記（下書き・比較デモ）:</strong>{" "}
          運営者は売買の当事者ではなく、商品・代金・引渡し・品質を保証しません。初期表示のサプライヤーは架空のデモであり、サプライヤー情報は本人の自己申告（未審査）、Bot
          の出力は下書き（<code>draft-only</code>）です。当社は資金・USDC・秘密鍵を預からず支払を保証しません（
          <code>kagitaba://</code>
          参照は利用者自身の保管庫に限定し、運営者は払い出し権限を持たず、USDC
          の売買の案内・媒介を行いません）。制裁・輸出管理の表示は法的判断ではなく確認は利用者の責任です（図面は
          SHA-256 ハッシュのみを扱い、図面本体の外国送付機能はありません）。運営主体: Awai Network LLC（米国デラウェア州法人、日本語国内問い合わせ窓口は公開前に掲載予定）。
        </p>
      </section>

      {loadError && (
        <div role="alert" className="tsukuru-alert">
          OSDK 読み込みエラー: {loadError}
        </div>
      )}

      <section className="tsukuru-kpi-grid" aria-label="B2B 取引サマリー">
        <div className="tsukuru-card">
          <div className="tsukuru-muted">デモ登録サプライヤー / 工場</div>
          <div className="tsukuru-kpi-value">
            {data.suppliers.filter((s) => String(s.sanctionsStatus) !== "blocked").length} /{" "}
            {data.facilities.length}
          </div>
          <div className="tsukuru-muted">
            制裁遮断デモ {data.suppliers.filter((s) => String(s.sanctionsStatus) === "blocked").length} 社（その他は未審査／自己申告）
          </div>
        </div>
        <div className="tsukuru-card">
          <div className="tsukuru-muted">卸売カタログ / 引き合い RFQ</div>
          <div className="tsukuru-kpi-value">
            {data.listings.length} / {data.rfqs.length}
          </div>
          <div className="tsukuru-muted">応札見積 {data.quotes.length} 件</div>
        </div>
        <div className="tsukuru-card">
          <div className="tsukuru-muted">発注 PO / QC 検品</div>
          <div className="tsukuru-kpi-value">
            {data.orders.length} / {data.inspections.length}
          </div>
          <div className="tsukuru-muted">サンプル進行 {data.samples.length} 件</div>
        </div>
        <div className="tsukuru-card">
          <div className="tsukuru-muted">遅延支払意図 / 監査証跡</div>
          <div className="tsukuru-kpi-value">
            {data.assurances.length} / {data.audits.length}
          </div>
          <div className="tsukuru-muted">非預託・支払保証なし・自動送金 wire 閉鎖</div>
        </div>
      </section>

      {renderTabPanel(
        "catalog-suppliers",
        "カタログ・サプライヤー検索",
        () => (
          <>
            <section className="tsukuru-card">
                <h2>卸売カタログ検索（架空デモ）・MOQ / 価格ティア</h2>
                <div className="tsukuru-action-row">
                  <div className="tsukuru-field">
                    <label htmlFor="tsukuru-catalog-search">製品名・カテゴリ・HS コード検索</label>
                    <input
                      id="tsukuru-catalog-search"
                      className="tsukuru-input"
                      type="text"
                      value={catalogSearch}
                      placeholder="例: MK-1, 761699, PCBA"
                      onChange={(e) => setCatalogSearch(e.target.value)}
                    />
                  </div>
                  <div className="tsukuru-field">
                    <label htmlFor="tsukuru-fulfillment-filter">製造形態 (Fulfillment)</label>
                    <select
                      id="tsukuru-fulfillment-filter"
                      className="tsukuru-input"
                      value={fulfillmentFilter}
                      onChange={(e) => setFulfillmentFilter(e.target.value)}
                    >
                      <option value="all">すべて (all)</option>
                      <option value="cto">cto</option>
                      <option value="mto">mto</option>
                      <option value="bto">bto</option>
                      <option value="stock">stock</option>
                    </select>
                  </div>
                  <div className="tsukuru-field">
                    <label htmlFor="tsukuru-incoterm-filter">Incoterm</label>
                    <select
                      id="tsukuru-incoterm-filter"
                      className="tsukuru-input"
                      value={incotermFilter}
                      onChange={(e) => setIncotermFilter(e.target.value)}
                    >
                      <option value="all">すべて</option>
                      <option value="FOB">FOB</option>
                      <option value="CIF">CIF</option>
                    </select>
                  </div>
                </div>

                <div className="tsukuru-table-wrap" style={{ marginTop: "0.75rem" }}>
                  <table className="tsukuru-table">
                    <thead>
                      <tr>
                        <th>SKU / カテゴリ</th>
                        <th>HS / 形態</th>
                        <th>MOQ・価格ティア</th>
                        <th>リードタイム / サンプル</th>
                        <th>Catalog CID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredListings.map((item) => (
                        <tr key={String(item.listingId)}>
                          <td>
                            <strong>{String(item.title)}</strong>
                            <div className="tsukuru-muted">{String(item.category)}</div>
                          </td>
                          <td>
                            <span className="tsukuru-mono">HS {String(item.hsCode)}</span>
                            <div className="tsukuru-muted">
                              {String(item.incoterm)} · {String(item.fulfillmentModesCsv)}
                            </div>
                          </td>
                          <td>
                            MOQ {String(item.moq)} {String(item.unit)}
                            <div className="tsukuru-muted">
                              T1(≤{String(item.tier1MaxQty)}):{" "}
                              {formatMicrosCurrency(Number(item.tier1PriceMicros), String(item.currency))}
                              {" / "}T3:{" "}
                              {formatMicrosCurrency(Number(item.tier3PriceMicros), String(item.currency))}
                            </div>
                          </td>
                          <td>
                            {String(item.leadTimeDays)} 日
                            <div className="tsukuru-muted">
                              試作:{" "}
                              {formatMicrosCurrency(
                                Number(item.samplePriceMicros),
                                String(item.currency),
                              )}
                            </div>
                          </td>
                          <td className="tsukuru-mono">{String(item.catalogCid)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {primaryListing && (
                  <TsukuruActionConfirmDialog
                    title={`サンプル手配依頼 (${String(primaryListing.title)})`}
                    triggerLabel="選択先頭 SKU のサンプル依頼 (OSDK)"
                    textLabel="希望数量 (pcs)"
                    initialText="2"
                    getCurrentRoute={() => bundle.getRouteState().route}
                    runWithBoundRoute={bundle.runWithBoundRoute}
                    buildParameters={(text) => ({
                      sampleId: `smp:${Date.now()}`,
                      rfqId: String(openRfq?.rfqId ?? ""),
                      listingId: String(primaryListing.listingId),
                      buyerId: "did:web:awai.network",
                      supplierId: String(primaryListing.supplierId),
                      quantity: Number(text),
                      unitPriceMicros: Number(primaryListing.samplePriceMicros),
                      currency: String(primaryListing.currency),
                      shippingIncoterm: "DAP",
                      state: "requested",
                      trackingRef: "PENDING-DISPATCH",
                      evaluationNotes: `${String(primaryListing.title)} サンプル依頼`,
                      updatedAt: new Date().toISOString(),
                    })}
                    validateDryRun={async (params) => {
                      const res = await requestSampleAct.validateAction(params as never);
                      return extractValidationPreview(res, [
                        `対象 SKU: ${String(primaryListing.title)}`,
                        `サプライヤー: ${String(primaryListing.supplierId)}`,
                        `数量: ${String(params.quantity)} pcs (${String(params.shippingIncoterm)})`,
                      ]);
                    }}
                    applyAction={async (params) => {
                      await requestSampleAct.applyAction(params as never);
                    }}
                    onCommitted={() => void refreshAll()}
                  />
                )}
              </section>

              <section className="tsukuru-card" aria-label="デモシードサプライヤー一覧">
                <h2>サプライヤー一覧（架空のデモ・自己申告データ / demo-seed）</h2>
                <p className="tsukuru-muted">
                  初期表示のサプライヤーは <code>ontology/seed.ts</code> 由来の架空デモデータ（<code>demo-seed</code>）であり、各項目は本人の自己申告（未検証）です。Yataverse Ontology SQL 照会結果とは明確に分離されています。輸出管理と制裁の確認は利用者の責任であり、本画面の表示は法的判断ではありません。
                </p>
                <div className="tsukuru-table-wrap">
                  <table className="tsukuru-table">
                    <thead>
                      <tr>
                        <th>来歴 (Provenance)</th>
                        <th>サプライヤー / DID</th>
                        <th>申告区分（未検証）</th>
                        <th>制裁・輸出管理（未審査／自己申告）</th>
                        <th>認証規格（自己申告） / 納期参考</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.suppliers.map((sup) => (
                        <tr key={String(sup.supplierId)}>
                          <td>
                            <span className={provenanceBadgeClass("demo-seed")}>demo-seed</span>
                            <div className="tsukuru-muted">架空デモ / ontology/seed.ts</div>
                          </td>
                          <td>
                            <strong>{String(sup.legalName)}</strong>
                            <div className="tsukuru-mono tsukuru-muted">{String(sup.did)}</div>
                          </td>
                          <td>
                            <span className={statusBadgeClass(String(sup.verificationTier))}>
                              {formatSupplierTierLabel(String(sup.verificationTier))}
                            </span>
                            <div className="tsukuru-muted">
                              信頼度（参考値・自己申告） {String(sup.trustScore)} · LEI（自己申告） {String(sup.leiCode)}
                            </div>
                          </td>
                          <td>
                            <span className={statusBadgeClass(String(sup.sanctionsStatus))}>
                              {formatSanctionsLabel(String(sup.sanctionsStatus))}
                            </span>
                            <div className="tsukuru-muted">
                              {formatExportControlLabel(String(sup.exportControlTier))}
                            </div>
                          </td>
                          <td>
                            {String(sup.certificationsCsv) || "—"}
                            <div className="tsukuru-muted">
                              On-time {String(sup.onTimeDeliveryPct)}% · 創業 {String(sup.yearsActive)} 年
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="tsukuru-card" aria-label="Yataverse Ontology SQL 候補照会">
                <h2>Yataverse Ontology SQL 照会（読み取り専用・未オンボード候補）</h2>
                <div className="tsukuru-header-controls" style={{ marginBottom: "0.5rem" }}>
                  <span className="tsukuru-badge tsukuru-badge--info">
                    sourcePlane: yataverse-ontology-sql
                  </span>
                  <span className="tsukuru-badge tsukuru-badge--info">
                    read-only SELECT/WITH · b2BackedOnly · r2Used: false
                  </span>
                  <span className="tsukuru-badge tsukuru-badge--warn">
                    piiExcluded · fullTextBytesHeld: 0 · proposalOnly
                  </span>
                </div>
                <p className="tsukuru-muted">
                  公開レジストリ・ディレクトリ由来の参照シャード（<code>tsukuru-candidates</code> / <code>wave10</code> GLEIF・NTA・SEC / <code>renkei-er</code>）を明示操作で読み取り専用照会します。取得行は未オンボード候補（<code>onboarded: false</code> / <code>laborProvenance: unknown</code> / <code>contactAuthority: false</code>）であり、上記の架空デモ（<code>demo-seed</code>）とは別データです。オフライン・エラー時に <code>demo-seed</code> へ自動フォールバックしません。制裁事前照会の結果は「{SANCTIONS_PRE_SCREENING_DISCLAIMER}」です。
                </p>
                <div className="tsukuru-action-row">
                  <div className="tsukuru-field">
                    <label htmlFor="tsukuru-ysql-country">国コード (ISO-2)</label>
                    <input
                      id="tsukuru-ysql-country"
                      className="tsukuru-input"
                      type="text"
                      value={sqlCountry}
                      placeholder="例: JP, DE, US"
                      onChange={(e) => setSqlCountry(e.target.value)}
                    />
                  </div>
                  <div className="tsukuru-field">
                    <label htmlFor="tsukuru-ysql-isic">ISIC プレフィックス</label>
                    <input
                      id="tsukuru-ysql-isic"
                      className="tsukuru-input"
                      type="text"
                      value={sqlIsic}
                      placeholder="例: 2591"
                      onChange={(e) => setSqlIsic(e.target.value)}
                    />
                  </div>
                  <div className="tsukuru-field" style={{ minWidth: "240px" }}>
                    <label htmlFor="tsukuru-ysql-query">企業名 / 検索語 / LEI</label>
                    <input
                      id="tsukuru-ysql-query"
                      className="tsukuru-input"
                      type="text"
                      value={sqlQueryText}
                      placeholder="例: Precision または 20桁 LEI"
                      onChange={(e) => setSqlQueryText(e.target.value)}
                    />
                  </div>
                </div>
                <div className="tsukuru-action-row">
                  <button
                    type="button"
                    className="tsukuru-btn tsukuru-btn--primary"
                    disabled={sqlLoading}
                    onClick={() => void runSqlCandidatesQuery()}
                  >
                    グローバル製造候補を照会 (Yataverse SQL)
                  </button>
                  <button
                    type="button"
                    className="tsukuru-btn"
                    disabled={sqlLoading}
                    onClick={() => void runSqlGleifQuery()}
                  >
                    GLEIF 法人照会 (LEI / 名称)
                  </button>
                  <button
                    type="button"
                    className="tsukuru-btn"
                    disabled={sqlLoading}
                    onClick={() => void runSqlSanctionsQuery()}
                  >
                    制裁事前シグナル照会 (pre-screening)
                  </button>
                </div>

                {sqlLoading && (
                  <div role="status" className="tsukuru-status">
                    Yataverse Ontology SQL を読み取り専用照会中... ({sqlAdapter.baseUrl})
                  </div>
                )}

                {sqlError && (
                  <div role="alert" className="tsukuru-alert">
                    Yataverse Ontology SQL 照会失敗 (demo-seed への自動フォールバックなし): {sqlError}
                  </div>
                )}

                {!sqlLoading && !sqlError && sqlActiveKind === "candidates" && (
                  <div className="tsukuru-table-wrap" style={{ marginTop: "0.75rem" }}>
                    <table className="tsukuru-table">
                      <thead>
                        <tr>
                          <th>来歴バッジ (Provenance)</th>
                          <th>候補法人 / EID</th>
                          <th>国 / ISIC / LEI</th>
                          <th>dataset / dataSourceKind / basisCid</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sqlCandidateRows.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="tsukuru-muted">
                              該当候補は 0 件です（未オンボード候補・demo-seed 混入なし）。
                            </td>
                          </tr>
                        ) : (
                          sqlCandidateRows.map((row) => (
                            <tr key={row.eid}>
                              <td>
                                <span className={provenanceBadgeClass(row.provenance.provenanceBadge)}>
                                  {row.provenance.provenanceBadge}
                                </span>
                                <div className="tsukuru-muted">
                                  {formatProvenanceBadgeLabel(row.provenance.provenanceBadge)}
                                </div>
                              </td>
                              <td>
                                <strong>{row.legalName}</strong>
                                <div className="tsukuru-mono tsukuru-muted">{row.eid}</div>
                                <div className="tsukuru-muted">
                                  未オンボード (onboarded: false) · laborProvenance: {row.provenance.laborProvenance}
                                </div>
                              </td>
                              <td>
                                {row.countryIso2 ?? "unmeasured"} / ISIC {row.isicCode ?? "unmeasured"}
                                <div className="tsukuru-mono tsukuru-muted">
                                  LEI: {row.leiCode ?? "none"}
                                </div>
                              </td>
                              <td className="tsukuru-mono">
                                {row.provenance.sourceDataset} / {row.provenance.dataSourceKind}
                                <div className="tsukuru-muted">
                                  basisCid: {row.provenance.basisCid ?? "unmeasured"}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {!sqlLoading && !sqlError && sqlActiveKind === "gleif" && (
                  <div className="tsukuru-table-wrap" style={{ marginTop: "0.75rem" }}>
                    <table className="tsukuru-table">
                      <thead>
                        <tr>
                          <th>来歴バッジ (Provenance)</th>
                          <th>法人名 / EID</th>
                          <th>LEI / 国 / 状態</th>
                          <th>basisCid / dataset</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sqlGleifRows.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="tsukuru-muted">
                              該当する GLEIF レコードは 0 件です。
                            </td>
                          </tr>
                        ) : (
                          sqlGleifRows.map((row) => (
                            <tr key={row.eid}>
                              <td>
                                <span className={provenanceBadgeClass(row.provenance.provenanceBadge)}>
                                  {row.provenance.provenanceBadge}
                                </span>
                              </td>
                              <td>
                                <strong>{row.legalName}</strong>
                                <div className="tsukuru-mono tsukuru-muted">{row.eid}</div>
                              </td>
                              <td>
                                <span className="tsukuru-mono">{row.lei ?? "unmeasured"}</span>
                                <div className="tsukuru-muted">
                                  {row.countryIso2 ?? "unmeasured"} · {row.entityStatus ?? "unmeasured"}
                                </div>
                              </td>
                              <td className="tsukuru-mono">
                                {row.provenance.sourceDataset}
                                <div className="tsukuru-muted">
                                  basisCid: {row.provenance.basisCid ?? "unmeasured"}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {!sqlLoading && !sqlError && sqlActiveKind === "sanctions" && (
                  <div style={{ marginTop: "0.75rem" }}>
                    <div role="status" className="tsukuru-status">
                      事前照会ステータス: {sqlSanctionsStatus ?? "unmeasured"} — {SANCTIONS_PRE_SCREENING_DISCLAIMER}
                    </div>
                    <div className="tsukuru-table-wrap" style={{ marginTop: "0.5rem" }}>
                      <table className="tsukuru-table">
                        <thead>
                          <tr>
                            <th>来歴バッジ (Provenance)</th>
                            <th>対象名 / EID</th>
                            <th>出典リスト / 国</th>
                            <th>basisCid / 注記</th>
                          </tr>
                        </thead>
                        <tbody>
                          {sqlSanctionsRows.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="tsukuru-muted">
                                公開索引上のヒットは 0 件です（{SANCTIONS_PRE_SCREENING_DISCLAIMER}）。
                              </td>
                            </tr>
                          ) : (
                            sqlSanctionsRows.map((row) => (
                              <tr key={row.eid}>
                                <td>
                                  <span className={provenanceBadgeClass(row.provenance.provenanceBadge)}>
                                    {row.provenance.provenanceBadge}
                                  </span>
                                </td>
                                <td>
                                  <strong>{row.entityName}</strong>
                                  <div className="tsukuru-mono tsukuru-muted">{row.eid}</div>
                                </td>
                                <td>
                                  {row.listSource ?? "unmeasured"}
                                  <div className="tsukuru-muted">{row.countryIso2 ?? "unmeasured"}</div>
                                </td>
                                <td className="tsukuru-mono">
                                  {row.provenance.basisCid ?? "unmeasured"}
                                  <div className="tsukuru-muted">{row.disclaimer}</div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            </>
          ),
      )}

      {renderTabPanel(
        "rfq-quotes",
        "RFQ・見積比較",
        () => (
          <>
            <section className="tsukuru-card">
                <h2>新規 B2B 引き合い (RFQ) 作成 (itonami.tsukuru.rfq.v1)</h2>
                <div className="tsukuru-action-row">
                  <div className="tsukuru-field">
                    <label htmlFor="tsukuru-new-rfq-mode">製造形態</label>
                    <select
                      id="tsukuru-new-rfq-mode"
                      className="tsukuru-input"
                      value={newRfqMode}
                      onChange={(e) => setNewRfqMode(e.target.value)}
                    >
                      <option value="mto">mto (受注設計)</option>
                      <option value="bto">bto (受注組立)</option>
                      <option value="cto">cto (仕様選択)</option>
                      <option value="stock">stock (標準在庫)</option>
                    </select>
                  </div>
                  <div className="tsukuru-field">
                    <label htmlFor="tsukuru-new-rfq-qty">数量 (pcs)</label>
                    <input
                      id="tsukuru-new-rfq-qty"
                      className="tsukuru-input"
                      type="number"
                      value={newRfqQty}
                      onChange={(e) => setNewRfqQty(e.target.value)}
                    />
                  </div>
                </div>
                <TsukuruActionConfirmDialog
                  title="新規 RFQ 作成 (draft)"
                  triggerLabel="RFQ 下書きを作成 (OSDK)"
                  textLabel="引き合い案件タイトル"
                  initialText="CNC ヒートシンク筐体 OEM 引き合い（デモ下書き）"
                  getCurrentRoute={() => bundle.getRouteState().route}
                  runWithBoundRoute={bundle.runWithBoundRoute}
                  buildParameters={(titleText) => ({
                    rfqId: `rfq-${Date.now()}`,
                    title: titleText,
                    schemaVersion: "itonami.tsukuru.rfq.v1",
                    buyerId: "did:web:awai.network",
                    hsCode: "761699",
                    quantity: Number(newRfqQty),
                    unit: "pcs",
                    currency: "USD",
                    incoterm: "FOB",
                    deliveryCountry: "JP",
                    quoteDeadline: new Date(Date.now() + QUOTE_DEADLINE_DAYS * 86_400_000).toISOString(),
                    fulfillmentMode: newRfqMode,
                    targetUnitPriceMicros: 20000000,
                    certificationsRequiredCsv: "ISO-9001,RoHS",
                    state: "draft",
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  })}
                  validateDryRun={async (params) => {
                    const res = await createRfqAct.validateAction(params as never);
                    return extractValidationPreview(res, [
                      `案件: ${String(params.title)}`,
                      `形態: ${String(params.fulfillmentMode)} · 数量: ${String(params.quantity)} pcs · FOB JP`,
                    ]);
                  }}
                  applyAction={async (params) => {
                    await createRfqAct.applyAction(params as never);
                  }}
                  onCommitted={() => void refreshAll()}
                />
              </section>

              {draftRfq && (
                <section className="tsukuru-card">
                  <h2>下書き RFQ の CAD 図面添付・公開ゲート ({String(draftRfq.title)})</h2>
                  <p className="tsukuru-muted">
                    BTO/MTO/CTO は 64文字 hex SHA-256 付きの CAD/OpenUSD 図面参照なしで公開できません (fail-closed)。本画面で扱うのは設計図面の SHA-256 ハッシュのみであり、図面ファイル本体を外国のサプライヤーへ送信する機能は提供しません（外為法 25 条・OFAC 確認後に対応）。
                  </p>
                  <div className="tsukuru-action-row">
                    <div className="tsukuru-field" style={{ minWidth: "320px" }}>
                      <label htmlFor="tsukuru-artifact-sha">図面 SHA-256 (64 hex)</label>
                      <input
                        id="tsukuru-artifact-sha"
                        className="tsukuru-input tsukuru-mono"
                        type="text"
                        value={artifactSha256}
                        onChange={(e) => setArtifactSha256(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="tsukuru-action-row">
                    <TsukuruActionConfirmDialog
                      title={`図面添付 (${String(draftRfq.rfqId)})`}
                      triggerLabel="STEP 図面を添付 (OSDK)"
                      textLabel="図面ファイル名"
                      initialText="carrier-board-rev2.step"
                      getCurrentRoute={() => bundle.getRouteState().route}
                      runWithBoundRoute={bundle.runWithBoundRoute}
                      buildParameters={(nameText) => ({
                        artifactId: `art:${Date.now()}`,
                        name: nameText,
                        rfqId: String(draftRfq.rfqId),
                        kind: "step",
                        sha256: artifactSha256,
                        yataverseCid: "bafybeidraftartifactstep001",
                        sizeBytes: 524288,
                        simStatus: "verified-hash",
                        uploadedBy: "did:web:awai.network",
                        createdAt: new Date().toISOString(),
                      })}
                      validateDryRun={async (params) => {
                        const res = await attachArtifactAct.validateAction(params as never);
                        return extractValidationPreview(res, [
                          `対象 RFQ: ${String(draftRfq.rfqId)}`,
                          `図面: ${String(params.name)} (SHA-256: ${String(params.sha256).slice(0, 16)}...)`,
                        ]);
                      }}
                      applyAction={async (params) => {
                        await attachArtifactAct.applyAction(params as never);
                      }}
                      onCommitted={() => void refreshAll()}
                    />

                    <TsukuruActionConfirmDialog
                      title={`RFQ 公開 (${String(draftRfq.rfqId)})`}
                      triggerLabel="この RFQ を公開 (draft → open)"
                      showTextInput={false}
                      getCurrentRoute={() => bundle.getRouteState().route}
                      runWithBoundRoute={bundle.runWithBoundRoute}
                      buildParameters={() => ({
                        objectToModifyParameter: String(draftRfq.rfqId),
                        state: "open",
                        updatedAt: new Date().toISOString(),
                      })}
                      validateDryRun={async (params) => {
                        const res = await publishRfqAct.validateAction(params as never);
                        return extractValidationPreview(res, [
                          `RFQ: ${String(draftRfq.rfqId)} (${String(draftRfq.fulfillmentMode)})`,
                          "状態遷移: draft → open（人間確認必須）",
                        ]);
                      }}
                      applyAction={async (params) => {
                        await publishRfqAct.applyAction(params as never);
                      }}
                      onCommitted={() => void refreshAll()}
                    />
                  </div>
                </section>
              )}

              {openRfq && (
                <section className="tsukuru-card">
                  <h2>公開中 RFQ・応札見積ランキング比較 ({String(openRfq.title)})</h2>
                  <p className="tsukuru-muted">
                    ISIC 4610 ルール: ランキング順位は助言であり、見積採択 (`award`) と発注確定 (`place-order`) は買い手人間の専権です。
                  </p>
                  <div className="tsukuru-table-wrap">
                    <table className="tsukuru-table">
                      <thead>
                        <tr>
                          <th>順位 / サプライヤー</th>
                          <th>単価 / 総額</th>
                          <th>MOQ / 納期</th>
                          <th>金型費 / 備考</th>
                          <th>採択 (人間専用)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rankedOpenQuotes.map((q, index) => (
                          <tr key={q.quoteId}>
                            <td>
                              <strong>#{index + 1}</strong> ·{" "}
                              <span className="tsukuru-mono">{q.supplierId}</span>
                            </td>
                            <td>
                              {formatMicrosCurrency(q.unitPriceMicros, q.currency)}
                              <div className="tsukuru-muted">
                                総額 {formatMicrosCurrency(q.totalMicros, q.currency)}
                              </div>
                            </td>
                            <td>
                              MOQ {q.moq} / {q.leadTimeDays} 日
                            </td>
                            <td>
                              {formatMicrosCurrency(q.toolingFeeMicros, q.currency)}
                              <div className="tsukuru-muted">{q.notes}</div>
                            </td>
                            <td>
                              <TsukuruActionConfirmDialog
                                title={`見積採択 (${q.quoteId})`}
                                triggerLabel="この見積を採択"
                                showTextInput={false}
                                getCurrentRoute={() => bundle.getRouteState().route}
                                runWithBoundRoute={bundle.runWithBoundRoute}
                                buildParameters={() => ({
                                  objectToModifyParameter: String(openRfq.rfqId),
                                  awardedQuoteId: q.quoteId,
                                  awardedSupplierId: q.supplierId,
                                  state: "awarded",
                                  updatedAt: new Date().toISOString(),
                                })}
                                validateDryRun={async (params) => {
                                  const res = await awardQuoteAct.validateAction(params as never);
                                  return extractValidationPreview(res, [
                                    `RFQ: ${String(openRfq.rfqId)}`,
                                    `採択見積: ${q.quoteId} (${q.supplierId})`,
                                    `総額: ${formatMicrosCurrency(q.totalMicros, q.currency)}`,
                                  ]);
                                }}
                                applyAction={async (params) => {
                                  await awardQuoteAct.applyAction(params as never);
                                }}
                                onCommitted={() => void refreshAll()}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="tsukuru-action-row">
                    <TsukuruActionConfirmDialog
                      title={`ISIC 4610 Bot 見積要約下書き (${String(openRfq.rfqId)})`}
                      triggerLabel="Bot 下書き要約を作成 (Draft-Only)"
                      triggerVariant="default"
                      showTextInput={false}
                      getCurrentRoute={() => bundle.getRouteState().route}
                      runWithBoundRoute={bundle.runWithBoundRoute}
                      buildParameters={() => ({
                        draftId: `draft:${Date.now()}`,
                        rfqId: String(openRfq.rfqId),
                        botProfileId: "bot-profile:cloud-itonami-isic-4610",
                        taskKind: "summarize-quote",
                        inferenceRail: "itonami-on-device",
                        summary: `${String(openRfq.rfqId)} 上位 ${rankedOpenQuotes.length} 件の見積比較・総コスト要約 (Draft-Only)`,
                        recommendedPayloadJson: JSON.stringify({
                          topQuoteId: rankedOpenQuotes[0]?.quoteId ?? null,
                          advisoryOnly: true,
                        }),
                        approvalState: "draft-only",
                        createdAt: new Date().toISOString(),
                      })}
                      validateDryRun={async (params) => {
                        const res = await createBotDraftAct.validateAction(params as never);
                        return extractValidationPreview(res, [
                          `Bot Profile: ${String(params.botProfileId)}`,
                          `タスク種別: ${String(params.taskKind)} (RFQ 状態は不変)`,
                        ]);
                      }}
                      applyAction={async (params) => {
                        await createBotDraftAct.applyAction(params as never);
                      }}
                      onCommitted={() => void refreshAll()}
                    />
                  </div>
                </section>
              )}

              {awardedRfq && (
                <section className="tsukuru-card">
                  <h2>採択済み RFQ の束縛承認発注 (Bound Place-Order)</h2>
                  {(() => {
                    const q = data.quotes.find(
                      (item) => String(item.quoteId) === String(awardedRfq.awardedQuoteId),
                    );
                    if (!q) return null;
                    const qty = Number(awardedRfq.quantity);
                    const unitPrice = Number(q.unitPriceMicros);
                    const total = qty * unitPrice;
                    const digest = computeBoundApprovalDigest({
                      buyerId: String(awardedRfq.buyerId),
                      rfqId: String(awardedRfq.rfqId),
                      supplierId: String(q.supplierId),
                      unitPriceMicros: unitPrice,
                      quantity: qty,
                      currency: String(awardedRfq.currency),
                      totalMicros: total,
                    });
                    return (
                      <TsukuruActionConfirmDialog
                        title={`正式発注確定 (${String(awardedRfq.rfqId)})`}
                        triggerLabel="束縛承認付きで PO を確定 (awarded → ordered)"
                        showTextInput={false}
                        getCurrentRoute={() => bundle.getRouteState().route}
                        runWithBoundRoute={bundle.runWithBoundRoute}
                        buildParameters={() => ({
                          orderId: `po:${Date.now()}`,
                          schemaVersion: "itonami.tsukuru.purchase-order.v1",
                          rfqId: String(awardedRfq.rfqId),
                          quoteId: String(q.quoteId),
                          buyerId: String(awardedRfq.buyerId),
                          supplierId: String(q.supplierId),
                          quantity: qty,
                          unit: String(awardedRfq.unit),
                          unitPriceMicros: unitPrice,
                          totalMicros: total,
                          currency: String(awardedRfq.currency),
                          incoterm: String(awardedRfq.incoterm),
                          deliveryCountry: String(awardedRfq.deliveryCountry),
                          fulfillmentMode: String(awardedRfq.fulfillmentMode),
                          leadTimeDays: Number(q.leadTimeDays),
                          approvalDigestSha256: digest,
                          approvedBy: String(awardedRfq.buyerId),
                          approvedAt: new Date().toISOString(),
                          escrowStatus: "intent-recorded-fail-closed",
                          productionStage: "material-procurement",
                          progressPct: 10,
                          summary: `PO 確定: ${String(awardedRfq.title)}`,
                          updatedAt: new Date().toISOString(),
                        })}
                        validateDryRun={async (params) => {
                          const res = await placeOrderAct.validateAction(params as never);
                          return extractValidationPreview(res, [
                            `見積束縛 SHA-256: ${digest.slice(0, 24)}...`,
                            `サプライヤー: ${String(q.supplierId)} · 総額: ${formatMicrosCurrency(total, String(awardedRfq.currency))}`,
                            "注意: 決済は自動実行されず escrow_intent のみ記録されます。",
                          ]);
                        }}
                        applyAction={async (params) => {
                          await placeOrderAct.applyAction(params as never);
                        }}
                        onCommitted={() => void refreshAll()}
                      />
                    );
                  })()}
                </section>
              )}

              <section className="tsukuru-card">
                <h2>ISIC 4610 Bot 下書き一覧 (承認待ち・状態変更権限なし)</h2>
                <div className="tsukuru-table-wrap">
                  <table className="tsukuru-table">
                    <thead>
                      <tr>
                        <th>RFQ / タスク</th>
                        <th>要約</th>
                        <th>推論経路 / 承認状態</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.botDrafts.map((d) => (
                        <tr key={String(d.draftId)}>
                          <td>
                            <span className="tsukuru-mono">{String(d.rfqId)}</span>
                            <div className="tsukuru-muted">{String(d.taskKind)}</div>
                          </td>
                          <td>{String(d.summary)}</td>
                          <td>
                            <span className={statusBadgeClass(String(d.approvalState))}>
                              {String(d.approvalState)}
                            </span>
                            <div className="tsukuru-muted">{String(d.inferenceRail)}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ),
      )}

      {renderTabPanel(
        "orders-qc",
        "サンプル・発注・QC 検品",
        () => (
          <>
            <section className="tsukuru-card">
                <h2>製造発注 (PO)・工程進捗モニタリング</h2>
                <div className="tsukuru-table-wrap">
                  <table className="tsukuru-table">
                    <thead>
                      <tr>
                        <th>PO ID / 案件</th>
                        <th>サプライヤー / 数量・総額</th>
                        <th>工程進捗</th>
                        <th>エスクロー状態</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.orders.map((po) => (
                        <tr key={String(po.orderId)}>
                          <td>
                            <span className="tsukuru-mono">{String(po.orderId)}</span>
                            <div>{String(po.summary)}</div>
                          </td>
                          <td>
                            <span className="tsukuru-mono">{String(po.supplierId)}</span>
                            <div className="tsukuru-muted">
                              {String(po.quantity)} {String(po.unit)} ·{" "}
                              {formatMicrosCurrency(Number(po.totalMicros), String(po.currency))}
                            </div>
                          </td>
                          <td>
                            <span className={statusBadgeClass(String(po.productionStage))}>
                              {String(po.productionStage)} ({String(po.progressPct)}%)
                            </span>
                            <div className="tsukuru-progress" style={{ marginTop: "0.35rem" }}>
                              <div style={{ width: `${Math.min(100, Number(po.progressPct))}%` }} />
                            </div>
                          </td>
                          <td>
                            <span className={statusBadgeClass(String(po.escrowStatus))}>
                              {String(po.escrowStatus)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {primaryOrder && (
                  <div className="tsukuru-action-row">
                    <TsukuruActionConfirmDialog
                      title={`生産進捗更新 (${String(primaryOrder.orderId)})`}
                      triggerLabel="工程進捗を 95% (出荷準備) へ更新"
                      showTextInput={false}
                      getCurrentRoute={() => bundle.getRouteState().route}
                      runWithBoundRoute={bundle.runWithBoundRoute}
                      buildParameters={() => ({
                        objectToModifyParameter: String(primaryOrder.orderId),
                        productionStage: "ready-to-ship",
                        progressPct: 95,
                        updatedAt: new Date().toISOString(),
                      })}
                      validateDryRun={async (params) => {
                        const res = await updateProgressAct.validateAction(params as never);
                        return extractValidationPreview(res, [
                          `対象 PO: ${String(primaryOrder.orderId)}`,
                          `更新後: ready-to-ship (${String(params.progressPct)}%)`,
                        ]);
                      }}
                      applyAction={async (params) => {
                        await updateProgressAct.applyAction(params as never);
                      }}
                      onCommitted={() => void refreshAll()}
                    />

                    <TsukuruActionConfirmDialog
                      title={`AQL 検品記録追加 (${String(primaryOrder.orderId)})`}
                      triggerLabel="出荷前検品合格を追加記録 (OSDK)"
                      textLabel="検品所見"
                      initialText="最終包装・ラベル・シリアル照合 合格 (AQL 1.5)"
                      getCurrentRoute={() => bundle.getRouteState().route}
                      runWithBoundRoute={bundle.runWithBoundRoute}
                      buildParameters={(summaryText) => ({
                        inspectionId: `qc:${Date.now()}`,
                        orderId: String(primaryOrder.orderId),
                        inspectorOrg: "Awai Independent QMS Lab",
                        inspectionType: "final-random-inspection",
                        aqlLevel: "Major 1.5 / Minor 2.5",
                        defectRatePct: 0.2,
                        verdict: "pass",
                        evidenceCid: "bafybeifinalqcevidence002",
                        findingsSummary: summaryText,
                        inspectedAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                      })}
                      validateDryRun={async (params) => {
                        const res = await recordQcAct.validateAction(params as never);
                        return extractValidationPreview(res, [
                          `PO: ${String(primaryOrder.orderId)}`,
                          `判定: pass · CID: ${String(params.evidenceCid)}`,
                        ]);
                      }}
                      applyAction={async (params) => {
                        await recordQcAct.applyAction(params as never);
                      }}
                      onCommitted={() => void refreshAll()}
                    />
                  </div>
                )}
              </section>

              <section className="tsukuru-card">
                <h2>サンプル評価・QC 検品台帳</h2>
                <div className="tsukuru-table-wrap">
                  <table className="tsukuru-table">
                    <thead>
                      <tr>
                        <th>種別 / ID</th>
                        <th>検査機関・対象</th>
                        <th>結果・証拠 CID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.samples.map((smp) => (
                        <tr key={String(smp.sampleId)}>
                          <td>
                            サンプル <span className="tsukuru-mono">{String(smp.sampleId)}</span>
                          </td>
                          <td>
                            {String(smp.supplierId)} · 数量 {String(smp.quantity)}
                            <div className="tsukuru-muted">{String(smp.evaluationNotes)}</div>
                          </td>
                          <td>
                            <span className={statusBadgeClass(String(smp.state))}>
                              {String(smp.state)}
                            </span>
                            <div className="tsukuru-mono tsukuru-muted">{String(smp.trackingRef)}</div>
                          </td>
                        </tr>
                      ))}
                      {data.inspections.map((qc) => (
                        <tr key={String(qc.inspectionId)}>
                          <td>
                            QC ({String(qc.aqlLevel)}){" "}
                            <span className="tsukuru-mono">{String(qc.inspectionId)}</span>
                          </td>
                          <td>
                            {String(qc.inspectorOrg)}
                            <div className="tsukuru-muted">{String(qc.findingsSummary)}</div>
                          </td>
                          <td>
                            <span className={statusBadgeClass(String(qc.verdict))}>
                              {String(qc.verdict)} (不良率 {String(qc.defectRatePct)}%)
                            </span>
                            <div className="tsukuru-mono tsukuru-muted">{String(qc.evidenceCid)}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ),
      )}

      {renderTabPanel(
        "logistics-assurance",
        "越境物流・遅延支払意図（非預託）",
        () => (
          <>
            <section className="tsukuru-card">
                <h2>越境物流・通関トラッキング (TsukuruShipment)</h2>
                <div className="tsukuru-table-wrap">
                  <table className="tsukuru-table">
                    <thead>
                      <tr>
                        <th>追跡番号 / キャリア</th>
                        <th>ルート (Incoterm / HS)</th>
                        <th>通関・輸送状態</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.shipments.map((shp) => (
                        <tr key={String(shp.shipmentId)}>
                          <td>
                            <strong className="tsukuru-mono">{String(shp.trackingCode)}</strong>
                            <div className="tsukuru-muted">
                              {String(shp.carrier)} ({String(shp.mode)})
                            </div>
                          </td>
                          <td>
                            {String(shp.originPort)} → {String(shp.destinationPort)}
                            <div className="tsukuru-muted">
                              {String(shp.incoterm)} · HS {String(shp.hsCode)}
                            </div>
                          </td>
                          <td>
                            <span className={statusBadgeClass(String(shp.status))}>
                              {String(shp.status)}
                            </span>
                            <div className="tsukuru-muted">
                              通関: {String(shp.customsClearanceStatus)}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {primaryOrder && (
                  <TsukuruActionConfirmDialog
                    title={`新規船積登録 (${String(primaryOrder.orderId)})`}
                    triggerLabel="物流トラッキング登録 (OSDK)"
                    textLabel="追跡コード"
                    initialText="ONE-OSA-TYO-202612-099"
                    getCurrentRoute={() => bundle.getRouteState().route}
                    runWithBoundRoute={bundle.runWithBoundRoute}
                    buildParameters={(trackingText) => ({
                      shipmentId: `shp:${Date.now()}`,
                      orderId: String(primaryOrder.orderId),
                      incoterm: String(primaryOrder.incoterm),
                      carrier: "ONE Ocean Freight",
                      mode: "sea-fcl",
                      originPort: "JP-OSA (Osaka)",
                      destinationPort: "US-LAX (Los Angeles)",
                      hsCode: "847330",
                      customsClearanceStatus: "export-cleared",
                      trackingCode: trackingText,
                      estimatedArrival: "2026-12-24T09:00:00.000Z",
                      status: "booked",
                      updatedAt: new Date().toISOString(),
                    })}
                    validateDryRun={async (params) => {
                      const res = await upsertShipmentAct.validateAction(params as never);
                      return extractValidationPreview(res, [
                        `PO: ${String(primaryOrder.orderId)}`,
                        `追跡: ${String(params.trackingCode)} (${String(params.incoterm)})`,
                      ]);
                    }}
                    applyAction={async (params) => {
                      await upsertShipmentAct.applyAction(params as never);
                    }}
                    onCommitted={() => void refreshAll()}
                  />
                )}
              </section>

              <section className="tsukuru-card">
                <h2>遅延支払意図・紛争記録（非預託・支払保証なし / Fail-Closed）</h2>
                <p className="tsukuru-muted">
                  平文鍵やウォレット秘密情報の入力は禁止され、<code>kagitaba://&lt;vault&gt;/&lt;key&gt;</code> 参照（利用者自身の保管庫に限定）のみ許可されます。当社は資金・USDC・秘密鍵を預からず支払を保証しません（運営者は払い出し権限を持たず、USDC の売買の案内・媒介も行いません）。登録されるのは非預託の遅延支払意図（<code>deferred-usdc-escrow-intent</code>）の記録のみであり、USDC の移動・預託は発生しません（取消は意図の取消として扱われ、返金済み・預託済み残高にはなりません）。自動送金 wire は常に閉鎖されています。
                </p>
                <div className="tsukuru-table-wrap">
                  <table className="tsukuru-table">
                    <thead>
                      <tr>
                        <th>Assurance ID / PO</th>
                        <th>金額 / レール</th>
                        <th>Kagitaba 参照</th>
                        <th>ポリシー / 紛争状態</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.assurances.map((ta) => (
                        <tr key={String(ta.assuranceId)}>
                          <td className="tsukuru-mono">
                            {String(ta.assuranceId)}
                            <div className="tsukuru-muted">{String(ta.orderId)}</div>
                          </td>
                          <td>
                            {formatMicrosCurrency(Number(ta.amountMicros), String(ta.currency))}
                            <div className="tsukuru-muted">{String(ta.settlementRail)}</div>
                          </td>
                          <td className="tsukuru-mono">{String(ta.escrowWalletRef)}</td>
                          <td>
                            <span className={statusBadgeClass(String(ta.wirePolicy))}>
                              {String(ta.wirePolicy)}
                            </span>
                            <div className="tsukuru-muted">紛争: {String(ta.disputeState)}</div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {primaryOrder && (
                  <TsukuruActionConfirmDialog
                    title={`遅延支払意図の検証・記録 (${String(primaryOrder.orderId)})`}
                    triggerLabel="遅延支払意図を検証・記録 (OSDK)"
                    textLabel="Kagitaba 鍵参照 (kagitaba://<vault>/<key>)"
                    initialText="kagitaba://buyer-self-vault/payment-intent-02"
                    getCurrentRoute={() => bundle.getRouteState().route}
                    runWithBoundRoute={bundle.runWithBoundRoute}
                    buildParameters={(refText) => ({
                      assuranceId: `ta:${Date.now()}`,
                      orderId: String(primaryOrder.orderId),
                      buyerId: String(primaryOrder.buyerId),
                      supplierId: String(primaryOrder.supplierId),
                      amountMicros: Number(primaryOrder.totalMicros),
                      currency: String(primaryOrder.currency),
                      settlementRail: "deferred-usdc-escrow-intent",
                      escrowWalletRef: refText,
                      milestoneCondition: "最終検品 pass 及び B/L 照合後の手動決済意図",
                      disputeState: "none",
                      disputeReason: "",
                      wirePolicy: "fail-closed-manual-consent",
                      updatedAt: new Date().toISOString(),
                    })}
                    validateDryRun={async (params) => {
                      const res = await manageAssuranceAct.validateAction(params as never);
                      return extractValidationPreview(res, [
                        `PO: ${String(primaryOrder.orderId)}`,
                        `参照 URI: ${String(params.escrowWalletRef)}`,
                        "ポリシー: deferred-usdc-escrow-intent + fail-closed-manual-consent（非預託・意図記録のみ・資金移動なし・自動送金なし・支払保証なし）",
                        "取消の意味: 取消は支払意図記録の取消のみであり、当社による返金・資金移動・払い出しは一切行いません。",
                      ]);
                    }}
                    applyAction={async (params) => {
                      await manageAssuranceAct.applyAction(params as never);
                    }}
                    onCommitted={() => void refreshAll()}
                  />
                )}
              </section>
            </>
          ),
      )}

      {renderTabPanel(
        "governance-boundary",
        "ISIC 4610 統制・利用境界・利用規約",
        () => (
          <>
            <section className="tsukuru-card">
                <h2>B2B 調達機能比較（8 領域）</h2>
                <div className="tsukuru-table-wrap">
                  <table className="tsukuru-table">
                    <thead>
                      <tr>
                        <th>比較軸</th>
                        <th>一般的な中央集権型 B2B プラットフォーム</th>
                        <th>Tsukuru (Itonami App + Yataverse + Palantir OSDK)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {B2B_GOVERNANCE_COMPARISON_MATRIX.map((row) => (
                        <tr key={row.dimension}>
                          <td>
                            <strong>{row.dimension}</strong>
                          </td>
                          <td>{row.typicalMarketplace}</td>
                          <td>{row.tsukuruApp}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="tsukuru-card">
                <h2>利用規約・仲介者境界（ISIC 4610）・資金決済・制裁/輸出管理・運営主体</h2>
                <ul>
                  <li>
                    <strong>仲介者境界（ISIC 4610）</strong>: 運営者は売買の当事者ではなく、商品・代金・引渡し・品質を保証しません。サプライヤー情報は本人の自己申告、シードデータは架空のデモ、Bot の出力は下書き（<code>draft-only</code>）です。
                  </li>
                  <li>
                    <strong>非預託・資金決済境界</strong>: 当社は資金・USDC・秘密鍵を預からず支払を保証しません。<code>kagitaba://</code> の参照先は利用者自身の保管庫に限り、運営者は払い出し権限を持たず、USDC の売買の案内・媒介を行いません（現行実装は支払意図レコードのみ・<code>LIVE_PAYMENT_WIRE_CLOSED</code>）。実決済接続には日本・米国の弁護士確認が必須です。
                  </li>
                  <li>
                    <strong>制裁・輸出管理境界</strong>: 実スクリーニング接続前は「未審査／自己申告」「自己申告・未検証」として表示します（<code>blocked</code> のみ fail-closed 遮断）。輸出管理と制裁の確認は利用者の責任であり、本画面の表示は法的判断ではありません。設計図面は SHA-256 ハッシュのみを扱い、図面本体の外国送付は外為法 25 条・OFAC 確認後まで提供しません。
                  </li>
                  <li>
                    <strong>運営主体・特商法</strong>: 法人 B2B 向けかつ無料ツールの範囲では特商法 26 条 1 項 1 号により通信販売表示は非適用です（有料化・手数料導入時は全項目を表示）。運営主体は Awai Network LLC（米国デラウェア州法人、日本語国内問い合わせ窓口は公開前に掲載予定）です。
                  </li>
                </ul>
              </section>

              <section className="tsukuru-card">
                <h2>ISIC 4610 Commission-Broker-Governor & 退役ポリシー</h2>
                <ul>
                  <li>
                    <strong>Profile</strong>: <code>bot-profile:cloud-itonami-isic-4610</code>（Wholesale on a fee or contract basis）
                  </li>
                  <li>
                    <strong>Bot 許可タスク</strong>: <code>find-suppliers</code>, <code>draft-rfq</code>,{" "}
                    <code>compare-quotes</code>, <code>summarize-quote</code>（Draft-Only・RFQ 状態変更不可）
                  </li>
                  <li>
                    <strong>人間専用・都度承認アクション</strong>: <code>publish-rfq-inquiry</code>,{" "}
                    <code>award-supplier-quote</code>, <code>place-purchase-order</code>,{" "}
                    <code>manage-trade-assurance</code>
                  </li>
                  <li>
                    <strong>旧 Hermes プロファイル</strong>: 退役済み・再有効化禁止（murakumo rail 混在禁止）
                  </li>
                </ul>
              </section>
            </>
          ),
      )}

      {renderTabPanel(
        "ontology-audit",
        "OSDK オントロジー・監査",
        () => (
          <>
            <section className="tsukuru-card">
                <h2>Palantir OSDK スキーマ構成 (13 Objects / 15 Links / 19 Actions)</h2>
                <p className="tsukuru-muted">
                  Ontology RID: <span className="tsukuru-mono">ri.ontology.yataverse.ontology.tsukuru</span>
                </p>
                <div className="tsukuru-action-row">
                  <div className="tsukuru-field">
                    <label htmlFor="tsukuru-audit-filter">アクション別監査フィルタ</label>
                    <select
                      id="tsukuru-audit-filter"
                      className="tsukuru-input"
                      value={auditActionFilter}
                      onChange={(e) => setAuditActionFilter(e.target.value)}
                    >
                      <option value="all">すべて</option>
                      <option value="create-rfq-inquiry">create-rfq-inquiry</option>
                      <option value="attach-design-artifact">attach-design-artifact</option>
                      <option value="publish-rfq-inquiry">publish-rfq-inquiry</option>
                      <option value="award-supplier-quote">award-supplier-quote</option>
                      <option value="place-purchase-order">place-purchase-order</option>
                      <option value="manage-trade-assurance">manage-trade-assurance (遅延支払意図記録)</option>
                      <option value="create-bot-draft">create-bot-draft</option>
                    </select>
                  </div>
                </div>
                <div className="tsukuru-table-wrap" style={{ marginTop: "0.75rem" }}>
                  <table className="tsukuru-table">
                    <thead>
                      <tr>
                        <th>記録時刻 / Action</th>
                        <th>Actor / Route</th>
                        <th>対象 / 要約</th>
                        <th>SHA-256 Receipt Digest</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAudits.map((a) => (
                        <tr key={String(a.auditId)}>
                          <td>
                            <div className="tsukuru-mono">{String(a.actionApiName)}</div>
                            <div className="tsukuru-muted">{String(a.recordedAt)}</div>
                          </td>
                          <td>
                            {String(a.actorKind)} ({String(a.actorId)})
                            <div className="tsukuru-muted">
                              {String(a.route)} · {String(a.verdict)}
                            </div>
                          </td>
                          <td>
                            <span className="tsukuru-mono">
                              {String(a.targetObjectType)} / {String(a.targetId)}
                            </span>
                            <div>{String(a.summary)}</div>
                          </td>
                          <td className="tsukuru-mono">{String(a.receiptDigestSha256)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ),
      )}
    </div>
  );
}
