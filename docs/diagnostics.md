# Diagnostics and Fixes Report

## #problems_and_diagnostics
- 現在のプロジェクト状態を反映し、Supabase統合・画像生成・今後の課題を整理。

### 現在の状況
- プロジェクトは正常にビルド・実行可能（`vite build` 成功、`npm run dev` 実行確認）。
- ESLintエラーは解消済み（`MODULE_TYPELESS_PACKAGE_JSON`の原因を特定し`package.json`に`"type": "module"`追加）。
- Supabase連携のための準備中（画像生成プロンプト作成済み）。
- モックアップ画像表示機能の実装待ち（`mockup_categories` → `mockups` の取得・表示）。

### Supabase統合の問題と解決状況
- フロントエンド:
  - `src/lib/supabase.ts` に単一のクライアント定義を集約。
  - `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` を検証し、未初期化時は警告を出して`null`返却。
  - `AddPartModal.tsx` / `AddMockupModal.tsx` はクライアント存在チェックでガードし、型整合性を修正済み。
- Edge Functions:
  - Deno環境で `SUPABASE_URL` / `SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` が必須。
  - `supabase/functions` 配下で `jobs` テーブルや各APIのレート制限・ジョブ管理に依存。
- データベース:
  - 参照されるテーブル（例: `jobs`, `mockup_categories`, `mockups`）のマイグレーションファイルが未整備（`supabase/migrations` 未確認）。
  - 解決策: スキーマSQLを作成し、RLS（Row Level Security）とストレージバケット（例: `art-uploads`, モックアップ画像用）を設定する。

### 画像生成プロンプト作成に関する情報
- 画像処理は Supabase Edge Functions 経由で実行。
- `images-remove-bg` は Nanobanana API（`NANOBANANA_API_KEY` / `NANOBANANA_BASE_URL`）を使用して背景除去を行う設計。
- 画像生成・合成は `previews-render` でモックアップテンプレートにレイヤー合成（base→texture→parts→art→text→effects）。
- プロンプトは作成済み。今後、プロンプト詳細とパラメータのドキュメント化（強度、マッティング、出力フォーマットなど）を追加予定。

### 追加すべき項目
- Supabaseデータベーススキーマ作成状況: 初期テーブル（`jobs`, `mockup_categories`, `mockups`）の作成とRLS、インデックス。
- 画像生成プロンプト: 作成完了、機能別にパラメータ整理（remove_bg / previews / optimize）。
- 環境変数設定の必要性:
  - フロント: `.env` に `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`。
  - Edge Functions: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NANOBANANA_API_KEY`, `NANOBANANA_BASE_URL`。
- 今後の実装ステップ:
  - `supabase/migrations` にスキーマSQLを追加し、リモートへ適用。
  - ストレージバケットの作成とCORS設定、アクセスポリシーの確認。
  - `mockup_categories` → `mockups` 取得のUI実装（プレビュー表示、選択状態管理）。
  - Edge Functionsのデプロイとエンドツーエンドテスト（レート制限・ジョブ管理確認）。
  - `README.md` の環境設定・起動手順を追記し、CIで `npm run lint` / `npm run build` を常時検証。


## Summary
- No lint errors or warnings after configuration fix.
- Production build succeeds (`vite build`).
- Dev server UI shows no console errors or warnings.

## Collection & Classification
- Sources checked: ESLint output, build logs, browser console.
- Error found: Node warning during ESLint run — `MODULE_TYPELESS_PACKAGE_JSON`.
- Type: Configuration issue (environment/setup), not a code syntax/runtime error.
- Impact: Minor performance overhead during parsing; no functional impact on app features.

## Root Cause Analysis
- ESLint config (`eslint.config.js`) uses ESM syntax (`export default [...]`).
- `package.json` lacked `"type": "module"`, making Node treat files as CommonJS by default, triggering the warning.

## Fix Implementation
- Added `"type": "module"` to `package.json`.
- Re-ran `npm run lint` → clean (exit code 0), no warning.
- Verified `npm run build` → success.
- Verified dev server console → no errors/warnings.

## Regression Checks
- Build artifacts generated correctly under `build/`.
- No UI changes; application loads without runtime errors.
- Supabase edge functions TypeScript files lint correctly under Deno context (`files: supabase/functions/**/*.ts`).

## Verification Criteria
- Lint exit code `0` with no warnings.
- Successful build with no errors.
- Browser console logs clean (error/warn/info none unexpected).

## Notes on Supabase Functions
- Deno import style `import ... from "npm:@supabase/supabase-js@2.39.7"` is correct for edge functions.
- ESLint config sets `sourceType: 'module'` and Deno globals (`Deno`, `crypto`).

## Prevention Measures
- Keep `"type": "module"` in `package.json` when using ESM across tooling.
- Ensure ESLint targets only directories intended for Deno (e.g., `supabase/functions`) and use appropriate parser options.
- Add CI steps: run `npm run lint` and `npm run build` to catch config regressions early.

## Commands Used
- `npm run lint`
- `npm run build`
- `git init && git add package.json && git commit -m "chore: add type module to fix eslint MODULE_TYPELESS_PACKAGE_JSON warning"`
- `git add docs/diagnostics.md && git commit -m "docs: add diagnostics report and prevention measures"`