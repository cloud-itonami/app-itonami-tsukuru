# Tsukuru B2B Procurement Draft & Comparison Architecture (Yataverse × Palantir OSDK × Tauri v3)

## 1. B2B 調達機能マップ

| 一般的な中央集権型 B2B プラットフォーム機能領域 | Tsukuru OSDK 実装 | 安全・ガバナンス境界 |
|---|---|---|
| サプライヤー情報・審査表示 | `TsukuruSupplier`, `TsukuruFactoryFacility` | 初期シードは架空デモ・本人の自己申告（未審査／未検証）。`sanctionsStatus === "blocked"` のみ fail-closed 遮断・Yataverse CID 監査証跡 |
| 卸売カタログ・階層価格・MOQ | `TsukuruCatalogListing` | `moq <= tier1MaxQty < tier2MaxQty`、単調非増加ティア単価、設計テンプレート参照 |
| 引き合い (RFQ) / 応札比較 | `TsukuruRfqInquiry`, `TsukuruDesignArtifact`, `TsukuruSupplierQuote` | `bto|mto|cto` 公開時 SHA-256 ハッシュ参照必須（図面本体非送信）、自己応札・通貨/Incoterm 不一致・期限切れ遮断 |
| Sample / Production / AQL QC | `TsukuruSampleRequest`, `TsukuruPurchaseOrder`, `TsukuruQualityInspection` | 束縛 SHA-256 ダイジェスト (`approvalDigestSha256`) 一致必須、AQL 検品証跡記録専任（品質保証なし） |
| 越境物流・貿易条件 | `TsukuruShipment` | 11 種 Incoterms + 6〜10 桁 HS コード・通関ステータス自己申告記録 |
| 遅延支払意図（非預託・保証なし） | `TsukuruTradeAssurance` | 非預託・遅延 USDC `escrow_intent` 記録のみ、`kagitaba://` 利用者保管庫限定、自動決済 fail-closed |
| AI ソーシング補助 | `TsukuruBotDraft` | `bot-profile:cloud-itonami-isic-4610` 許可リスト (`create-bot-draft` のみ、`Draft-Only`、`BOT_MUTATION_FORBIDDEN`) |

## 2. 公開・本番切替ゲート

1. **Yataverse Ontology SQL 読取面 & OSDK ループバック構成**: 公開レジストリ候補照会（読み取り専用 `SELECT`/`WITH`）は `https://yataverse.com`（`src/lib/yataverse-sql-adapter.ts`）を使用し、ループバック OSDK 接続先既定値は `null`（fail-closed、明示指定必須）としています。予約非干渉ポート `8788`（旧既定 `127.0.0.1:8788`）は退職済みかつ fail-closed 拒否（`YATAVERSE_PORT_8788_FORBIDDEN`、ADR-0038）です。
2. **ビルド・ネイティブ検証 (`AWAI-3247`)**: `pnpm run build` (`vite build`)、`cargo test --manifest-path src-tauri/Cargo.toml`、Android `x86_64`/`arm64` デバッグ APK ビルド・SHA-256 記録。
3. **隔離・実機 QA & Store 登録 (`AWAI-3248`)**: Web/Tauri WebView・Android 実機確認及び Itonami Store カタログ登録。
4. **法務・意思決定レビュー**: ISIC 4610 仲介境界・非預託遅延支払意図境界・未審査/自己申告表示・運営法人表示（`Legal #480` / `#674`）確認後、PR マージ及び `yataverse site-pack` + `car-put` + オーナーによる `_dnslink.tsukuru.itonami.app` 切替・bot 起動判断。

## 3. 遅延決済（nexus-x402）接続要件と現行閉鎖境界

Legal / Decision の明示承認まで、自動送金および預託 wire はアプリ全体・Tauri ブリッジ・`kotoba/` の全層で fail-closed（閉鎖）を維持します。

1. **OSDK・実行側二重ガード**:
   - `manage-trade-assurance` は `settlementRail === "deferred-usdc-escrow-intent"` かつ `wirePolicy === "fail-closed-manual-consent"` の**完全一致**のみ許可し、`auto-pay` および未知レールを `LIVE_PAYMENT_WIRE_CLOSED` で拒否します。
   - `LIVE_TRADE_WIRE_CLOSED` はクライアント側（`tsukuru-osdk-client.ts`）に加え、Tauri 実行側（`src-tauri/src/gate.rs` + `osdk_bridge.rs`、および `LocalFoundryV2Engine` 接続モード）でも承認状態を検証し、未承認のまま `publish-rfq-inquiry` / `award-supplier-quote` / `place-purchase-order` / `manage-trade-assurance` を通しません。
2. **AT レコード記録専用境界（`kotoba/src/`）**:
   - `kotoba/src/escrow.ts`（`openIntent` / `refundIntent`）は AT レコード（`escrowOpened` / `escrowRefunded`）のみを記録し、USDC を移動しません。取消は「支払意図の取消（`intent-cancelled-no-funds-moved`）」として扱い、預託済み残高や返金済み残高として表示しません。
   - `kotoba/src/settle.ts`（`@etzhayyim/sdk pay()` 生秘密鍵・Base mainnet 直接送金）および `kotoba/src/qualityInspection.ts` からの検品連動送金呼び出しは無効化済み（`LIVE_PAYMENT_WIRE_CLOSED`）であり、検品モジュールは AQL/QC 証跡の記録のみに留めます。
3. **承認後の本番接続契約（`nexus-x402`・`AWAI-3903` / `AWAI-3244` / `AWAI-3246`）**:
   - **単一経路・個別同意束縛**: PO ID・意図 ID・買い手・受取先（`payTo`）・ネットワーク・トークン・**USDC 最小単位の整数額**・期限を買い手の個別同意へ束縛します。注文の USD 表示額から USDC 支払額を暗黙流用せず、見積条件を確定したうえで、承認後も従来の `sdk pay()` と `nexus-x402` を並走させず単一の意図に `nexus-x402` 経路のみを選択します。
   - **実行側前提条件**: 検品（QC pass）と B/L 照合の完了、および紛争なし（`disputeState === "none"`）を実行側で確認し、`kagitaba://<vault>/<key>` は権限付き署名境界の参照に留め、鍵非保有の Base receipt 照合を行います。
   - **署名・送信・照合の分離と冪等性**: 署名・送信・照合を分離し、再試行時は同一意図の冪等キーと既存 tx 照合により二重払いを防止します。
   - **Base Sepolia 受入基準**: 未同意・期限切れ・取消・紛争・金額不一致・宛先不一致・チェーン不一致・重複実行のすべてが拒否されることを確認します。

## 4. プロトコル適合ステータス（未計上・共通仕様ゲート待ち）

本 PR（`cloud-itonami/app-itonami-tsukuru#14`）はローカル Semantic UI および Palantir OSDK Action 実装に留まるため、以下の 4 規格については適合件数を **未計上（0 件）** として扱います。各規格の実装・証跡連携は `itonami-specs-conformance-ontology` の共通仕様ゲート通過後に別スライスで実施します。

- **MCP Apps (`SEP-1865`)**: host 交渉・`ui://` UI resource 実装・実測証跡は未実施。
- **Agent Plugins v1.0.0 (`AGP-01..03`)**: `itonami-specs-conformance-ontology` 共通仕様ゲート **T4** 待ち（本 PR では未検証）。
- **AG-UI**: 標準プロトコルイベント統合は共通仕様ゲート **T9** 待ち（本 PR では未検証）。
- **A2UI**: 宣言カタログ・実行コード禁止 (`allowsExecutableCode=false`) 統合は共通仕様ゲート **T9** 待ち（本 PR では未検証）。
- **ISIC 4610 Bot Profile**: `profiles/business-bot-profile.json` は `blueprint-only` 状態を維持し、オーナー承認・推論レール健全性確認まで `POST /v1/grok-bots` によるプロビジョニングは実行しません（`AWAI-3246` / `AWAI-3248`）。

## 5. 法務・表示境界（ISIC 4610 / 資金決済法 / 外為法・OFAC / 特商法）

公開前法務チェック（`Legal #674` / `Legal #480`）に基づき、下書き・比較デモとして公開する範囲では以下の境界を維持します（実決済・エスクロー・RFQ 実送信・実制裁スクリーニング結果表示は日米弁護士確認後）。

1. **仲介者境界（ISIC 4610）**: 運営者は売買の当事者ではなく、商品・代金・引渡し・品質を保証しません。サプライヤー情報は本人の自己申告、初期シードデータは架空のデモ、Bot 出力は下書き（`draft-only`）であり、公開 UI・README・設計書から第三者商標比較・保証バッジ表現を除去しています。
2. **資金決済（資金決済法・非預託）**: 当社は資金・USDC・秘密鍵を受け取らず預からず支払を保証しません。`kagitaba://` 参照先は利用者自身の保管庫に限定し、運営者は払い出し権限を持たず USDC の売買の案内・媒介を行いません（現行実装は支払意図レコードのみ・取消は意図の取消）。
3. **制裁・輸出管理（外為法 25 条・OFAC）**: 実スクリーニング（出典・照合日つき）接続前までは「未審査／自己申告」「自己申告・未検証」として表示します（`blocked` のみ fail-closed 遮断）。輸出管理・制裁確認は利用者の責任であり表示は法的判断ではありません。設計図面は SHA-256 ハッシュのみを扱い、図面本体の外国送付機能は提供しません。
4. **運営主体・特商法**: B2B 取引かつ無料ツールの範囲では特商法 26 条 1 項 1 号により通信販売表示は不要ですが、運営主体表示は `Legal #480`（オーナー回答待ち）の確定方針に従って反映します。有料化・成約手数料導入時は特商法の全項目を表示します。
