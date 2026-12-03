import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ItonamiOsdkRoot } from "../components/ItonamiOsdkRoot";
import { TsukuruApp } from "../components/TsukuruApp";
import { DEFAULT_HUMAN_PRINCIPAL, createTsukuruOsdkClient } from "../lib/tsukuru-osdk-client";

function renderTsukuru() {
  const bundle = createTsukuruOsdkClient({
    preferTauriBridge: false,
    principal: DEFAULT_HUMAN_PRINCIPAL,
  });
  render(
    <ItonamiOsdkRoot client={bundle.client} defaultTheme="light">
      <TsukuruApp bundle={bundle} />
    </ItonamiOsdkRoot>,
  );
  return bundle;
}

describe("Tsukuru Alibaba-Equivalent UI + OSDK Action Confirmation Workflows", () => {
  it("renders Alibaba catalog & suppliers, supports theme toggle, and switches across all 6 tabs", async () => {
    renderTsukuru();

    await waitFor(() => {
      expect(
        screen.getByText(/叢雲 MK-1 アルミ削り出しサンドイッチ筐体/),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "ダークテーマへ切替" }));
    expect(screen.getByRole("button", { name: "ライトテーマへ切替" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "RFQ・見積比較" }));
    expect(screen.getByText(/公開中 RFQ・応札見積ランキング比較/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "サンプル・発注・QC 検品" }));
    expect(screen.getByText(/製造発注 \(PO\)・工程進捗モニタリング/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "越境物流・Trade Assurance" }));
    expect(screen.getByText(/Trade Assurance・遅延エスクロー意図/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Alibaba 比較・ISIC 4610 統制" }));
    expect(screen.getByText(/Alibaba.com との 8 領域機能比較/)).toBeInTheDocument();
    expect(screen.getByText(/Verified Supplier \/ Gold Supplier/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "OSDK オントロジー・監査" }));
    expect(screen.getByText(/13 Objects \/ 15 Links \/ 19 Actions/)).toBeInTheDocument();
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

    fireEvent.click(screen.getByRole("tab", { name: "越境物流・Trade Assurance" }));
    const kagitabaInput = await screen.findByLabelText("Kagitaba 鍵参照 (kagitaba://<vault>/<key>)");
    fireEvent.change(kagitabaInput, { target: { value: "invalid-plaintext-wallet" } });
    fireEvent.click(screen.getByRole("button", { name: "エスクロー意図を検証・登録 (OSDK)" }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/INVALID_KAGITABA_REF/);
    });
  });

  it("links ARIA tab/tabpanel IDs and supports ArrowRight, ArrowLeft, Home, End keyboard navigation", async () => {
    renderTsukuru();

    await waitFor(() => {
      expect(
        screen.getByRole("tab", { name: "カタログ・サプライヤー検索" }),
      ).toHaveAttribute("aria-selected", "true");
    });

    const tabCatalog = screen.getByRole("tab", {
      name: "カタログ・サプライヤー検索",
    });
    const tabRfq = screen.getByRole("tab", { name: "RFQ・見積比較" });
    const tabOntology = screen.getByRole("tab", {
      name: "OSDK オントロジー・監査",
    });

    expect(tabCatalog).toHaveAttribute("id", "tsukuru-tab-catalog-suppliers");
    expect(tabCatalog).toHaveAttribute(
      "aria-controls",
      "tsukuru-panel-catalog-suppliers",
    );
    expect(tabCatalog).toHaveAttribute("tabindex", "0");
    expect(tabRfq).toHaveAttribute("tabindex", "-1");

    const initialPanel = screen.getByRole("tabpanel");
    expect(initialPanel).toHaveAttribute(
      "id",
      "tsukuru-panel-catalog-suppliers",
    );
    expect(initialPanel).toHaveAttribute(
      "aria-labelledby",
      "tsukuru-tab-catalog-suppliers",
    );
    expect(initialPanel).toHaveAttribute("tabindex", "0");

    tabCatalog.focus();
    fireEvent.keyDown(tabCatalog, { key: "ArrowRight" });
    expect(tabRfq).toHaveAttribute("aria-selected", "true");
    expect(tabRfq).toHaveAttribute("tabindex", "0");
    expect(tabCatalog).toHaveAttribute("tabindex", "-1");
    expect(document.activeElement).toBe(tabRfq);
    expect(screen.getByRole("tabpanel")).toHaveAttribute(
      "id",
      "tsukuru-panel-rfq-quotes",
    );
    expect(screen.getByRole("tabpanel")).toHaveAttribute(
      "aria-labelledby",
      "tsukuru-tab-rfq-quotes",
    );

    fireEvent.keyDown(tabRfq, { key: "End" });
    expect(tabOntology).toHaveAttribute("aria-selected", "true");
    expect(document.activeElement).toBe(tabOntology);
    expect(screen.getByRole("tabpanel")).toHaveAttribute(
      "id",
      "tsukuru-panel-ontology-audit",
    );

    fireEvent.keyDown(tabOntology, { key: "ArrowRight" });
    expect(tabCatalog).toHaveAttribute("aria-selected", "true");
    expect(document.activeElement).toBe(tabCatalog);

    fireEvent.keyDown(tabCatalog, { key: "ArrowLeft" });
    expect(tabOntology).toHaveAttribute("aria-selected", "true");
    expect(document.activeElement).toBe(tabOntology);

    fireEvent.keyDown(tabOntology, { key: "Home" });
    expect(tabCatalog).toHaveAttribute("aria-selected", "true");
    expect(document.activeElement).toBe(tabCatalog);
    expect(screen.getByRole("tabpanel")).toHaveAttribute(
      "id",
      "tsukuru-panel-catalog-suppliers",
    );
  });
});
