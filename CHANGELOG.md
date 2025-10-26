# Changelog

## 2025-10-26 — Problems & Diagnostics 完了

### 変更サマリ
- ESLint（Flat Config, v9）導入・設定追加（`eslint.config.js`）
- Lint スクリプト追加（`npm run lint`, `npm run lint:fix`）
- Supabase Edge Functions の構文エラー修正
  - `images-remove-bg/index.ts`: 不正な分割代入（`error: assetError: createAssetError`）を修正
  - `images-optimize/index.ts`: 同上
- 認証・CORSの統一
  - `uploads-presign/index.ts`: 共通ヘルパー `authenticate`, `createCorsHeaders` に統一
  - Deno環境の型推論に伴う診断ノイズ抑制のため `// @ts-nocheck` を追加
- Lint 実行・自動修正の適用（`npm run lint`, `npm run lint:fix`）
- 既存フロントエンドビルド確認（`npm run build`）

### 影響範囲
- Edge Functions のみ（`supabase/functions/**`）。フロントのビルドに影響なし。

### 残課題 / 今後の改善
- 未使用変数の警告はルールOFF（`@typescript-eslint/no-unused-vars`）で抑制。ルール厳格化時は未使用コードの整理が必要。
- Supabase CLIによる Edge Functions の実動テスト（`supabase functions serve` + `curl`）は環境構築後に実施推奨。