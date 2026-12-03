# Tsukuru (`cloud-itonami/app-itonami-tsukuru`) — Alibaba 相当 B2B 調達・OEM/ODM Itonami App

**Tsukuru** は、Itonami / Awai 経済圏における **Alibaba.com 相当の B2B サプライヤー探索・卸売カタログ・引き合い (RFQ)・見積比較・サンプル評価・製造進捗・AQL QC 検品・越境物流・Trade Assurance（非預託・遅延 USDC `escrow_intent`）** を、**Yataverse + Palantir OSDK (`osdk-ts` v2.96.0) + React 18 + Tauri v3 (`3.0.0-alpha.6`)** で統合した Itonami App です。

## アーキテクチャ要点

- **Palantir OSDK (`ontology/ontology.mts`)**:
  - Ontology RID: `ri.ontology.yataverse.ontology.tsukuru`
  - **13 Object Types**: `TsukuruSupplier`, `TsukuruFactoryFacility`, `TsukuruCatalogListing`, `TsukuruRfqInquiry`, `TsukuruDesignArtifact`, `TsukuruSupplierQuote`, `TsukuruSampleRequest`, `TsukuruPurchaseOrder`, `TsukuruQualityInspection`, `TsukuruShipment`, `TsukuruTradeAssurance`, `TsukuruBotDraft`, `TsukuruAuditRecord`
  - **15 Link Types** / **19 Typed Actions**（`ontology/sdk/dist/` へ `@itonami/tsukuru-sdk/1` 生成）
- **ISIC 4610 統制と `.cljc` ドメイン連続性**:
  - `src/tsukuru/rfq.cljc` (`AWAI-3244`)・`src/tsukuru/profile.cljc` (`AWAI-3246`)・`profiles/business-bot-profile.json`（`bot-profile:cloud-itonami-isic-4610` / `commission-broker-governor`）を正本として維持。
  - AI Agent (`ai-agent`) の実行 Action は許可リスト（`create-bot-draft` のみ、かつ `find-suppliers`, `draft-rfq`, `compare-quotes`, `summarize-quote` による `draft-only` 下書き生成に限定）で制御し、入口での認証済み主体・正本 `botProfileId`（`bot-profile:cloud-itonami-isic-4610`）の束縛を必須化しています（主体未指定・`register-supplier` 等の許可外 Action・不一致 profile ID はすべて拒否、`blueprint-only` 維持）。`publish` / `award` / `place-order` / `manage-trade-assurance` は買い手人間の確認＋束縛 SHA-256 承認（`approvalDigestSha256`）が必須。
  - 自動決済は未接続（`LIVE_PAYMENT_WIRE_CLOSED` / `LIVE_TRADE_WIRE_CLOSED` fail-closed）、鍵参照は `kagitaba://<vault>/<key>` のみ許可。
- **Tauri v3 (`src-tauri/`) & 配布・公開経路**:
  - `app-descriptor.json` (`kotoba.app.client-runtime.v1`, `restricted-wasm-v1`)
  - 厳格 CSP・最小権限（`allow-tsukuru-osdk-request`, `allow-tsukuru-host-status` のみ、filesystem / shell / installer 無効）
  - 公開 Web 配信面: `https://tsukuru.itonami.app/`（Yataverse Name Plane、`site-pack` + `car-put` + オーナーによる `_dnslink.tsukuru.itonami.app` 更新）

## 開発・検証コマンド (`pnpm@10.17.1`)

```sh
pnpm install
pnpm run osdk:all
pnpm run check
pnpm test
pnpm run test:cljc
pnpm run build
pnpm run tauri:test
```
