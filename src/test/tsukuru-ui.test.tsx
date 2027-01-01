import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ItonamiOsdkRoot } from "../components/ItonamiOsdkRoot";
import { TsukuruActionConfirmDialog } from "../components/TsukuruActionConfirmDialog";
import { TsukuruApp } from "../components/TsukuruApp";
import { DEFAULT_HUMAN_PRINCIPAL, createTsukuruOsdkClient } from "../lib/tsukuru-osdk-client";
import {
  type YataverseSqlAdapter,
  createYataverseSqlAdapter,
} from "../lib/yataverse-sql-adapter";

function renderTsukuru(yataverseSqlAdapter?: YataverseSqlAdapter) {
  const bundle = createTsukuruOsdkClient({
    preferTauriBridge: false,
    principal: DEFAULT_HUMAN_PRINCIPAL,
  });
  render(
    <ItonamiOsdkRoot client={bundle.client} defaultTheme="light">
      <TsukuruApp bundle={bundle} yataverseSqlAdapter={yataverseSqlAdapter} />
    </ItonamiOsdkRoot>,
  );
  return bundle;
}

describe("Tsukuru B2B Procurement Draft & Comparison UI + OSDK Action Confirmation Workflows", () => {
  // The demo requests have fixed deadlines, so the clock stands before them.
  beforeEach(() => void vi.useFakeTimers({ toFake: ["Date"], now: Date.parse("2026-12-03T05:00:00.000Z") }));
  afterEach(() => void vi.useRealTimers());

  it("renders catalog & unverified demo suppliers, legal disclosures, theme toggle, and switches across all 6 tabs", async () => {
    renderTsukuru();

    await waitFor(() => {
      expect(
        screen.getByText(/叢雲 MK-1 アルミ削り出しサンドイッチ筐体/),
      ).toBeInTheDocument();
    });

    const disclosureBanner = screen.getByRole("region", {
      name: "仲介者境界・非預託・未審査デモ注記",
    });
    expect(disclosureBanner).toHaveTextContent(/運営者は売買の当事者ではなく/);
    expect(disclosureBanner).toHaveTextContent(/架空のデモ/);
    const internalLegalTicket = new RegExp(["Legal", "#480"].join(" "), "i");
    const internalLinearTickets = new RegExp(
      [["AWAI", "3246"].join("-"), ["AWAI", "3315"].join("-")].join("|"),
      "i",
    );
    expect(disclosureBanner).toHaveTextContent(
      /当社は資金・USDC・秘密鍵を預からず支払を保証しません/,
    );
    expect(disclosureBanner).toHaveTextContent(
      /運営主体: Awai Network LLC（米国デラウェア州法人、日本語国内問い合わせ窓口は公開前に掲載予定）。/,
    );
    expect(disclosureBanner).not.toHaveTextContent(internalLegalTicket);
    expect(screen.getAllByText(/未審査／自己申告/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/自己申告・未検証/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/参考値・自己申告/).length).toBeGreaterThan(0);
    expect(screen.getByText(/法的判断ではありません/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "ダークテーマへ切替" }));
    expect(screen.getByRole("button", { name: "ライトテーマへ切替" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "RFQ・見積比較" }));
    expect(screen.getByText(/公開中 RFQ・応札見積ランキング比較/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "サンプル・発注・QC 検品" }));
    expect(screen.getByText(/製造発注 \(PO\)・工程進捗モニタリング/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "越境物流・遅延支払意図（非預託）" }));
    expect(
      screen.getByText(/遅延支払意図・紛争記録（非預託・支払保証なし/),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "ISIC 4610 統制・利用境界・利用規約" }));
    expect(screen.getByText(/B2B 調達機能比較（8 領域）/)).toBeInTheDocument();
    expect(
      screen.getByText(/利用規約・仲介者境界（ISIC 4610）・資金決済・制裁\/輸出管理・運営主体/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /運営主体は Awai Network LLC（米国デラウェア州法人、日本語国内問い合わせ窓口は公開前に掲載予定）です。/,
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "OSDK オントロジー・監査" }));
    expect(screen.getByText(/13 Objects \/ 15 Links \/ 19 Actions/)).toBeInTheDocument();

    const bodyText = document.body.textContent ?? "";
    expect(bodyText).not.toMatch(
      /Alibaba|Trade Assurance|Verified Supplier|Gold Supplier|ear-low-risk/i,
    );
    expect(bodyText).not.toMatch(internalLegalTicket);
    expect(bodyText).not.toMatch(internalLinearTickets);
  });

  it("filters wholesale catalog listings interactively by search text and fulfillment mode", async () => {
    renderTsukuru();

    await waitFor(() => {
      expect(screen.getByText(/エッジ推論向け 8層 HDI 制御基板 PCBA/)).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText("製品名・カテゴリ・HS コード検索");
    fireEvent.change(searchInput, { target: { value: "PCBA" } });

    expect(screen.getByText(/エッジ推論向け 8層 HDI 制御基板 PCBA/)).toBeInTheDocument();
    expect(
      screen.queryByText(/叢雲 MK-1 アルミ削り出しサンドイッチ筐体/),
    ).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "" } });
    fireEvent.change(screen.getByLabelText("製造形態 (Fulfillment)"), {
      target: { value: "stock" },
    });
    expect(screen.getByText(/Murakumo AI Edge 2609/)).toBeInTheDocument();
    expect(
      screen.queryByText(/叢雲 MK-1 アルミ削り出しサンドイッチ筐体/),
    ).not.toBeInTheDocument();
  });

  it("opens VALIDATE_ONLY dialog, cancels cleanly on Escape, and commits on confirmation", async () => {
    const bundle = renderTsukuru();

    await waitFor(() => {
      expect(screen.getByText(/叢雲 MK-1/)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("tab", { name: "サンプル・発注・QC 検品" }));
    await waitFor(() => {
      expect(screen.getByText(/po:edge-2609-batch01/)).toBeInTheDocument();
    });

    const initialAuditCount = bundle.engine.getSnapshot().TsukuruAuditRecord.length;

    fireEvent.click(screen.getByRole("button", { name: "工程進捗を 95% (出荷準備) へ更新" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();

    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(bundle.engine.getSnapshot().TsukuruAuditRecord.length).toBe(initialAuditCount);

    fireEvent.click(screen.getByRole("button", { name: "工程進捗を 95% (出荷準備) へ更新" }));
    await screen.findByRole("dialog");
    fireEvent.click(screen.getByRole("button", { name: "実行を確定" }));

    await waitFor(() => {
      expect(screen.getByText(/ready-to-ship \(95%\)/)).toBeInTheDocument();
    });
    expect(bundle.engine.getSnapshot().TsukuruAuditRecord.length).toBe(initialAuditCount + 1);
  });

  it("proposes a quote deadline 30 days after today for a new request", async () => {
    vi.setSystemTime(Date.parse("2027-03-01T09:00:00.000Z"));
    const bundle = renderTsukuru();
    fireEvent.click(screen.getByRole("tab", { name: "RFQ・見積比較" }));
    fireEvent.click(await screen.findByRole("button", { name: "RFQ 下書きを作成 (OSDK)" }));
    await screen.findByRole("dialog");
    fireEvent.click(screen.getByRole("button", { name: "実行を確定" }));
    await waitFor(() => {
      expect(bundle.engine.getSnapshot().TsukuruRfqInquiry).toContainEqual(
        expect.objectContaining({ state: "draft", quoteDeadline: "2027-03-31T09:00:00.000Z" }),
      );
    });
  });

  it("surfaces accessible role=alert errors when invalid Kagitaba ref or missing artifacts fail VALIDATE_ONLY", async () => {
    renderTsukuru();

    await waitFor(() => {
      expect(screen.getByText(/叢雲 MK-1/)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("tab", { name: "RFQ・見積比較" }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "この RFQ を公開 (draft → open)" })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: "この RFQ を公開 (draft → open)" }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/MISSING_DESIGN_ARTIFACTS/);
    });

    fireEvent.click(screen.getByRole("tab", { name: "越境物流・遅延支払意図（非預託）" }));
    const kagitabaInput = await screen.findByLabelText("Kagitaba 鍵参照 (kagitaba://<vault>/<key>)");
    fireEvent.change(kagitabaInput, { target: { value: "invalid-plaintext-wallet" } });
    fireEvent.click(screen.getByRole("button", { name: "遅延支払意図を検証・記録 (OSDK)" }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/INVALID_KAGITABA_REF/);
    });

    fireEvent.change(kagitabaInput, {
      target: { value: "kagitaba://buyer-self-vault/payment-intent-02" },
    });
    fireEvent.click(screen.getByRole("button", { name: "遅延支払意図を検証・記録 (OSDK)" }));
    const assuranceDialog = await screen.findByRole("dialog");
    expect(assuranceDialog).toHaveTextContent(/非預託/);
    expect(assuranceDialog).toHaveTextContent(/資金移動なし/);
    expect(assuranceDialog).toHaveTextContent(/自動送金なし/);
    expect(assuranceDialog).toHaveTextContent(/取消は支払意図記録の取消のみ/);
    fireEvent.keyDown(assuranceDialog, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("links ARIA tab/tabpanel IDs and supports ArrowRight, ArrowLeft, Home, End keyboard navigation", async () => {
    renderTsukuru();

    const expectAllTabControlsResolved = (activeKey: string) => {
      const allTabs = screen.getAllByRole("tab");
      expect(allTabs).toHaveLength(6);
      for (const tabEl of allTabs) {
        const controlsId = tabEl.getAttribute("aria-controls");
        expect(controlsId).toBeTruthy();
        const panel = document.getElementById(controlsId!);
        expect(panel).not.toBeNull();
        expect(panel).toHaveAttribute("role", "tabpanel");
        expect(panel).toHaveAttribute("aria-labelledby", tabEl.id);
        if (controlsId === `tsukuru-panel-${activeKey}`) {
          expect(panel).not.toHaveAttribute("hidden");
          expect(panel).toHaveAttribute("tabindex", "0");
          expect(tabEl).toHaveAttribute("aria-selected", "true");
          expect(tabEl).toHaveAttribute("tabindex", "0");
        } else {
          expect(panel).toHaveAttribute("hidden");
          expect(panel).not.toHaveAttribute("tabindex", "0");
          expect(tabEl).toHaveAttribute("aria-selected", "false");
          expect(tabEl).toHaveAttribute("tabindex", "-1");
        }
      }
    };

    const tabCatalog = screen.getByRole("tab", {
      name: "カタログ・サプライヤー検索",
    });
    const tabRfq = screen.getByRole("tab", { name: "RFQ・見積比較" });
    const tabOrders = screen.getByRole("tab", { name: "サンプル・発注・QC 検品" });
    const tabLogistics = screen.getByRole("tab", { name: "越境物流・遅延支払意図（非預託）" });
    const tabGovernance = screen.getByRole("tab", { name: "ISIC 4610 統制・利用境界・利用規約" });
    const tabOntology = screen.getByRole("tab", {
      name: "OSDK オントロジー・監査",
    });

    // While loading: all 6 aria-controls targets remain mounted in DOM with 5 inactive hidden.
    expect(screen.getByRole("status")).toHaveTextContent(/読み込み中/);
    expectAllTabControlsResolved("catalog-suppliers");

    tabCatalog.focus();
    fireEvent.keyDown(tabCatalog, { key: "ArrowRight" });
    expect(document.activeElement).toBe(tabRfq);
    expect(screen.getByRole("status")).toHaveTextContent(/読み込み中/);
    expectAllTabControlsResolved("rfq-quotes");

    fireEvent.keyDown(tabRfq, { key: "Home" });
    expect(document.activeElement).toBe(tabCatalog);
    expectAllTabControlsResolved("catalog-suppliers");

    // After loading completes: all 6 panels stay resolved across keyboard & click transitions.
    await waitFor(() => {
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
      expect(screen.getByText(/叢雲 MK-1/)).toBeInTheDocument();
    });
    expectAllTabControlsResolved("catalog-suppliers");
    expect(screen.getByRole("tabpanel")).toHaveAttribute(
      "id",
      "tsukuru-panel-catalog-suppliers",
    );

    tabCatalog.focus();
    fireEvent.keyDown(tabCatalog, { key: "ArrowRight" });
    expect(document.activeElement).toBe(tabRfq);
    expectAllTabControlsResolved("rfq-quotes");

    fireEvent.keyDown(tabRfq, { key: "End" });
    expect(document.activeElement).toBe(tabOntology);
    expectAllTabControlsResolved("ontology-audit");

    fireEvent.keyDown(tabOntology, { key: "ArrowRight" });
    expect(document.activeElement).toBe(tabCatalog);
    expectAllTabControlsResolved("catalog-suppliers");

    fireEvent.keyDown(tabCatalog, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(tabOntology);
    expectAllTabControlsResolved("ontology-audit");

    fireEvent.keyDown(tabOntology, { key: "Home" });
    expect(document.activeElement).toBe(tabCatalog);
    expectAllTabControlsResolved("catalog-suppliers");

    fireEvent.click(tabOrders);
    expectAllTabControlsResolved("orders-qc");

    fireEvent.click(tabLogistics);
    expectAllTabControlsResolved("logistics-assurance");

    fireEvent.click(tabGovernance);
    expectAllTabControlsResolved("governance-boundary");
  });

  it("keeps confirmation dialog open on Escape while submitting until commit settles", async () => {
    let resolveApply!: () => void;
    let committed = 0;

    render(
      <TsukuruActionConfirmDialog
        title="遅延更新テスト"
        triggerLabel="送信開始"
        showTextInput={false}
        buildParameters={() => ({ id: "1" })}
        validateDryRun={async () => ({ valid: true, previewLines: ["preview-ok"] })}
        applyAction={async () => {
          await new Promise<void>((resolve) => {
            resolveApply = resolve;
          });
        }}
        onCommitted={() => {
          committed += 1;
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "送信開始" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "実行を確定" }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "適用中..." })).toBeDisabled();
      expect(screen.getByRole("button", { name: "キャンセル" })).toBeDisabled();
    });

    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(committed).toBe(0);

    await act(async () => {
      resolveApply();
    });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent(/遅延更新テスト/);
    });
    expect(committed).toBe(1);
  });

  it("separates demo-seed rows from read-only Yataverse Ontology SQL candidates, sanctions hits, and fail-closed errors", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            rows: [
              {
                eid: "cand:osaka-01",
                class: ":tsukuru/CandidateManufacturer",
                domain: "tsukuru-candidates",
                name: "Kansai Precision Candidate",
                country_iso2: "JP",
                rel_path: "isic:2591/jp",
                source_cid: "bafkreicand01",
              },
              {
                eid: "sekai:lei:353800LIVE0000000002",
                class: ":sekai-hojin/SekaiHojinKihon",
                domain: "wave10",
                name: "Nagoya Gear Mfg Corp",
                country_iso2: "JP",
                external_id: "lei:353800LIVE0000000002",
                rel_path: "gleif/isic:2591/jp",
                source_cid: "bafkreigleif02",
              },
              {
                eid: "renkei:unm:03",
                class: ":renkei-er/ResolvedEntityLink",
                domain: "renkei-er",
                name: "Unmeasured Link Candidate",
                country_iso2: "JP",
                rel_path: "renkei-er/isic:2591",
                source_cid: "",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            rows: [
              {
                eid: "sanction:ofac:09",
                class: ":sekai-hojin/SekaiSeisaiShitei",
                domain: "wave10",
                name: "Sanctions Review Sample Entity",
                country_iso2: "XX",
                external_id: "lei:000000TEST0000000009",
                rel_path: "sanctions/ofac/sdn",
                source_cid: "bafkreisanct09",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ errorCode: "NOT_FOUND", message: "offline" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }),
      );

    const adapter = createYataverseSqlAdapter({ fetchImpl: fetchMock });
    renderTsukuru(adapter);

    await waitFor(() => {
      expect(screen.getByText(/叢雲 MK-1/)).toBeInTheDocument();
    });

    const demoSection = screen.getByRole("region", { name: "デモシードサプライヤー一覧" });
    expect(within(demoSection).getAllByText("demo-seed", { selector: ".tsukuru-badge" })).toHaveLength(4);
    expect(fetchMock).toHaveBeenCalledTimes(0);

    const sqlSection = screen.getByRole("region", {
      name: "Yataverse Ontology SQL 候補照会",
    });
    fireEvent.change(within(sqlSection).getByLabelText("国コード (ISO-2)"), {
      target: { value: "JP" },
    });
    fireEvent.click(
      within(sqlSection).getByRole("button", {
        name: "グローバル製造候補を照会 (Yataverse SQL)",
      }),
    );

    await waitFor(() => {
      expect(within(sqlSection).getByText("Kansai Precision Candidate")).toBeInTheDocument();
    });
    expect(within(sqlSection).getByText("candidate-unverified")).toBeInTheDocument();
    expect(within(sqlSection).getByText("observed-public-registry")).toBeInTheDocument();
    expect(within(sqlSection).getByText("unmeasured")).toBeInTheDocument();
    expect(
      within(sqlSection).queryByText("demo-seed", { selector: ".tsukuru-badge" }),
    ).not.toBeInTheDocument();
    expect(within(sqlSection).queryByText(/黒鉄精密工業/)).not.toBeInTheDocument();

    fireEvent.change(within(sqlSection).getByLabelText("企業名 / 検索語 / LEI"), {
      target: { value: "Sanctions Review Sample" },
    });
    fireEvent.click(
      within(sqlSection).getByRole("button", {
        name: "制裁事前シグナル照会 (pre-screening)",
      }),
    );

    await waitFor(() => {
      expect(within(sqlSection).getByText("Sanctions Review Sample Entity")).toBeInTheDocument();
    });
    expect(within(sqlSection).getByText("sanctions-review-hit")).toBeInTheDocument();
    expect(within(sqlSection).getByRole("status")).toHaveTextContent(
      /pre-screening signal, not legal advice/,
    );

    fireEvent.click(
      within(sqlSection).getByRole("button", {
        name: "グローバル製造候補を照会 (Yataverse SQL)",
      }),
    );
    await waitFor(() => {
      expect(within(sqlSection).getByRole("alert")).toHaveTextContent(/YATAVERSE_HTTP_ERROR/);
    });
    expect(within(sqlSection).queryByText(/黒鉄精密工業/)).not.toBeInTheDocument();
  });
});
