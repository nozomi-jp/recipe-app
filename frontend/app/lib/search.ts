// 検索と絞り込み（要件定義書 F-10・F-11）
import type { RecipeSummary } from "./api";

// 比べるための形にそろえる
// ・全角と半角を同じにする（ｇ→g、１→1、ｶﾞ→ガ）
// ・大文字を小文字にする（G→g）
// ・カタカナをひらがなにする（ジャガイモ→じゃがいも）
export function normalizeForSearch(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .trim();
}

// 検索の言葉とジャンルの両方に当てはまるか
// word が空なら言葉では絞らない。genre が空なら、ジャンルでは絞らない
export function matchesRecipe(recipe: RecipeSummary, word: string, genre: string): boolean {
  if (genre && recipe.genre !== genre) return false;
  const target = normalizeForSearch(word);
  if (!target) return true;
  const texts = [recipe.name, ...recipe.ingredients.map((i) => i.name)];
  return texts.some((text) => normalizeForSearch(text).includes(target));
}
