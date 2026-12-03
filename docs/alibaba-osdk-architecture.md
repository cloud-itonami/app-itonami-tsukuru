# Tsukuru Alibaba-Equivalent Architecture (Yataverse × Palantir OSDK × Tauri v3)

## 1. Alibaba.com 機能対応マップ

| Alibaba.com 機能領域 | Tsukuru OSDK 実装 | 安全・ガバナンス境界 |
|---|---|---|
| Verified / Gold Supplier 審査 | `TsukuruSupplier`, `TsukuruFactoryFacility` | DID/LEI/制裁スクリーニング (`sanctionsStatus === "blocked"` 即遮断)・Yataverse CID 監査証跡 |
| 卸売カタログ・階層価格・MOQ | `TsukuruCatalogListing` | `moq <= tier1MaxQty < tier2MaxQty`、単調非増加ティア単価、CAD テンプレート |
| Buying Request (RFQ) / 応札 | `TsukuruRfqInquiry`, `TsukuruDesignArtifact`, `TsukuruSupplierQuote` | `bto|mto|cto` 公開時 CAD/OpenUSD SHA-256 必須、自己応札・通貨/Incoterm 不一致・期限切れ遮断 |
| Sample / Production / AQL QC | `TsukuruSampleRequest`, `TsukuruPurchaseOrder`, `TsukuruQualityInspection` | 束縛 SHA-256 ダイジェスト (`approvalDigestSha256`) 一致必須、AQL 検品証拠 CID |
| Alibaba Logistics | `TsukuruShipment` | 11 種 Incoterms + 6〜10 桁 HS コード・通関ステータス |
| Trade Assurance / Escrow | `TsukuruTradeAssurance` | 非預託・遅延 USDC `escrow_intent`、`kagitaba://` 参照限定、自動決済 fail-closed |
| AI Sourcing Agent | `TsukuruBotDraft` | `bot-profile:cloud-itonami-isic-4610` 準拠（Draft-Only、`BOT_MUTATION_FORBIDDEN`） |

## 2. 公開・本番切替ゲート

1. **Yataverse OSDK Server (`127.0.0.1:8788`)**: `ri.ontology.yataverse.ontology.tsukuru` 登録及びスキーマ整合確認。
2. **ビルド・ネイティブ検証 (`AWAI-3247`)**: `pnpm run build` (`vite build`)、`cargo test --manifest-path src-tauri/Cargo.toml`、Android `x86_64`/`arm64` デバッグ APK ビルド・SHA-256 記録。
3. **隔離・実機 QA & Store 登録 (`AWAI-3248`)**: Web/Tauri WebView・Android 実機確認及び Itonami Store カタログ登録。
4. **法務・意思決定レビュー**: ISIC 4610 仲介境界・非預託 Trade Assurance・運営法人表示確認後、PR マージ及び `yataverse site-pack` + `car-put` + オーナーによる `_dnslink.tsukuru.itonami.app` 切替・bot 起動判断。
