# Tsukuru (`cloud-itonami/app-itonami-tsukuru`) — B2B 調達・OEM/ODM 下書き・比較 Itonami App

**Tsukuru** は、Itonami / Awai 経済圏における **B2B サプライヤー情報閲覧（初期シードは架空デモ・自己申告）・卸売カタログ・引き合い (RFQ) 下書き・見積比較・サンプル/進捗・AQL QC 検品証跡・越境物流記録・遅延支払意図記録（非預託・支払保証なし・`escrow_intent`）** を、**Yataverse + Palantir OSDK (`osdk-ts` v2.96.0) + React 18 + Tauri v3 (`3.0.0-alpha.6`)** で統合した Itonami App です。

## アーキテクチャ要点

- **Palantir OSDK (`ontology/ontology.mts`)**:
  - Ontology RID: `ri.ontology.yataverse.ontology.tsukuru`
  - **13 Object Types**: `TsukuruSupplier`, `TsukuruFactoryFacility`, `TsukuruCatalogListing`, `TsukuruRfqInquiry`, `TsukuruDesignArtifact`, `TsukuruSupplierQuote`, `TsukuruSampleRequest`, `TsukuruPurchaseOrder`, `TsukuruQualityInspection`, `TsukuruShipment`, `TsukuruTradeAssurance`, `TsukuruBotDraft`, `TsukuruAuditRecord`
  - **15 Link Types** / **19 Typed Actions**（`ontology/sdk/dist/` へ `@itonami/tsukuru-sdk/1` 生成）
- **ISIC 4610 統制と `.cljc` ドメイン連続性**:
  - `src/tsukuru/rfq.cljc` (`AWAI-3244`)・`src/tsukuru/profile.cljc` (`AWAI-3246`)・`profiles/business-bot-profile.json`（`bot-profile:cloud-itonami-isic-4610` / `commission-broker-governor`）を正本として維持。
  - AI Agent (`ai-agent`) の実行 Action は許可リスト（`create-bot-draft` のみ、かつ `find-suppliers`, `draft-rfq`, `compare-quotes`, `summarize-quote` による `draft-only` 下書き生成に限定）で制御し、入口での認証済み主体・正本 `botProfileId`（`bot-profile:cloud-itonami-isic-4610`）の束縛を必須化しています（主体未指定・`register-supplier` 等の許可外 Action・不一致 profile ID はすべて拒否、`blueprint-only` 維持）。`publish` / `award` / `place-order` / `manage-trade-assurance` は買い手人間の確認＋束縛 SHA-256 承認（`approvalDigestSha256`）が必須。
  - 自動決済は未接続（`LIVE_PAYMENT_WIRE_CLOSED` / `LIVE_TRADE_WIRE_CLOSED` fail-closed）、鍵参照は利用者自身の保管庫を指す `kagitaba://<vault>/<key>` のみ許可（当社は資金・USDC・鍵を預からず支払を保証しません）。
- **公開境界（下書き・比較デモ / ISIC 4610 / 資金決済法 / 外為法・OFAC）**:
  - **仲介者境界**: 運営者は売買の当事者ではなく、商品・代金・引渡し・品質を保証しません。サプライヤー情報は本人の自己申告（初期シードは架空のデモ）、Bot 出力は下書き（`draft-only`）です。
  - **資金決済・非預託**: 現行実装は AT レコードの支払意図記録のみを行い、運営者は払い出し権限を持たず USDC の売買の案内・媒介も行いません。実決済接続には日本・米国の弁護士確認が必須です。
  - **制裁・輸出管理**: 実スクリーニング接続前は「未審査／自己申告」「自己申告・未検証」と表示します（`blocked` のみ fail-closed 遮断）。輸出管理と制裁の確認は利用者の責任であり表示は法的判断ではありません。図面は SHA-256 ハッシュのみを扱い、図面本体の外国送付機能は外為法 25 条・OFAC 確認後まで提供しません。
  - **運営主体**: 無料 B2B ツールとして提供（有料・手数料導入時は特商法全項目を表示）。運営主体表示は Legal `#480` の確定方針に従い反映します。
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
