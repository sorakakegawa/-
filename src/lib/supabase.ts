import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase クライアントの単一定義（重複宣言防止）
 * - `.env` の `VITE_SUPABASE_URL` と `VITE_SUPABASE_ANON_KEY` を読み取り
 * - URL は http/https のみ許可し、空・不正値時は null を返す
 * - フロントエンドからは `import { supabase } from "../lib/supabase"` で使用
 * - `supabase` が null の場合、呼び出し側でガードしてフォールバックしてください
 */
const rawUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
const rawKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

const url = typeof rawUrl === "string" ? rawUrl.trim().replace(/^['"]|['"]$/g, "") : "";
const key = typeof rawKey === "string" ? rawKey.trim().replace(/^['"]|['"]$/g, "") : "";

function isValidHttpUrl(s: string) {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export const supabase: SupabaseClient | null = url && key && isValidHttpUrl(url)
  ? createClient(url, key)
  : (console.warn("[Supabase] 未初期化: URL/Key を確認してください。URL=", url), null);