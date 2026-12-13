// 検索と絞り込みの自動テスト（NFR-20）
import { describe, expect, it } from "vitest";
import type { RecipeSummary } from "./api";
import { matchesRecipe, normalizeForSearch } from "./search";

const recipe = (name: string, genre: string, ingredients: string[]): RecipeSummary => ({
  id: 1,
  name,
  genre,
  emoji: "",
  servings: null,
  cooking_minutes: null,
  position: 0,
  ingredients: ingredients.map((n) => ({ name: n })),
});

const nikujaga = recipe("肉じゃが", "wa", ["じゃがいも", "牛肉", "しょうゆ"]);
const mabo = recipe("麻婆豆腐", "chu", ["豆腐", "ひき肉", "ＭＡＢＯの素"]);

describe("normalizeForSearch：比べる形にそろえる", () => {
  it("カタカナはひらがなにする", () => {
    expect(normalizeForSearch("ジャガイモ")).toBe("じゃがいも");
  });
  it("全角と半角・大文字と小文字をそろえる", () => {
    expect(normalizeForSearch("ＡＢＣ１ｇ")).toBe("abc1g");
    expect(normalizeForSearch("ｶﾞﾑ")).toBe("がむ");
  });
});

describe("matchesRecipe：検索と絞り込み", () => {
  it("料理名に含まれる言葉で見つかる", () => {
    expect(matchesRecipe(nikujaga, "肉じゃが", "")).toBe(true);
  });
  it("AT-13：「ジャガイモ」で、食材が「じゃがいも」のレシピが見つかる", () => {
    expect(matchesRecipe(nikujaga, "ジャガイモ", "")).toBe(true);
    expect(matchesRecipe(mabo, "ジャガイモ", "")).toBe(false);
  });
  it("全角・大文字で入れた食材も、半角・小文字の言葉で見つかる", () => {
    expect(matchesRecipe(mabo, "mabo", "")).toBe(true);
  });
  it("AT-14：「中華」で絞り込むと、中華だけ", () => {
    expect(matchesRecipe(mabo, "", "chu")).toBe(true);
    expect(matchesRecipe(nikujaga, "", "chu")).toBe(false);
  });
  it("AT-33：絞り込みと検索の両方に当てはまるものだけ", () => {
    expect(matchesRecipe(mabo, "豆腐", "chu")).toBe(true);
    expect(matchesRecipe(mabo, "じゃがいも", "chu")).toBe(false);
    expect(matchesRecipe(nikujaga, "じゃがいも", "chu")).toBe(false);
  });
  it("言葉が空白だけなら、絞らない", () => {
    expect(matchesRecipe(nikujaga, "   ", "")).toBe(true);
  });
});
