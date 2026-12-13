// カードの移動の自動テスト（NFR-20）
import { describe, expect, it } from "vitest";
import type { List, RecipeSummary } from "./api";
import { findCard, moveCard, realIndex } from "./moveCard";

const card = (id: number): RecipeSummary => ({
  id, name: `レシピ${id}`, genre: "", emoji: "", servings: null, cooking_minutes: null, position: 0, ingredients: [],
});
const board = (): List[] => [
  { id: 1, name: "主食", color: "yellow", position: 0, recipes: [card(11), card(12), card(13)] },
  { id: 2, name: "主菜", color: "red", position: 1, recipes: [card(21)] },
  { id: 3, name: "副菜", color: "green", position: 2, recipes: [] },
];
const ids = (lists: List[]) => lists.map((l) => l.recipes.map((r) => r.id));

describe("moveCard：カードを動かす（F-08）", () => {
  it("AT-11：同じリストの中で順番を入れ替える", () => {
    expect(ids(moveCard(board(), 13, { listId: 1, index: 0 }))).toEqual([[13, 11, 12], [21], []]);
    expect(ids(moveCard(board(), 11, { listId: 1, index: 2 }))).toEqual([[12, 13, 11], [21], []]);
  });
  it("AT-10：別のリストに移す（空のリストにも入れられる）", () => {
    expect(ids(moveCard(board(), 12, { listId: 2, index: 0 }))).toEqual([[11, 13], [12, 21], []]);
    expect(ids(moveCard(board(), 21, { listId: 3, index: 0 }))).toEqual([[11, 12, 13], [], [21]]);
  });
  it("AT-40：動かす前の場所に戻すと、元どおりになる（Ctrl＋Z）", () => {
    const before = board();
    const from = findCard(before, 12)!;
    const moved = moveCard(before, 12, { listId: 2, index: 1 });
    expect(ids(moveCard(moved, 12, from))).toEqual(ids(before));
  });
  it("もとのボードは変えない", () => {
    const before = board();
    moveCard(before, 11, { listId: 2, index: 0 });
    expect(ids(before)).toEqual([[11, 12, 13], [21], []]);
  });
  it("ないカード・ないリストのときは、そのまま", () => {
    const before = board();
    expect(moveCard(before, 99, { listId: 1, index: 0 })).toBe(before);
    expect(moveCard(before, 11, { listId: 99, index: 0 })).toBe(before);
  });
});

describe("realIndex：検索・絞り込み中に落とした場所を、本当の並びの場所に直す", () => {
  const list = board()[0]; // 11, 12, 13
  const all = () => true;
  const hide12 = (r: RecipeSummary) => r.id !== 12; // 見えているのは 11, 13

  it("絞っていなければ、見えている場所がそのまま本当の場所", () => {
    expect(realIndex(list, 99, 1, all)).toBe(1);
  });
  it("見えているカードの前に落とすと、そのカードの本当の場所に入る", () => {
    // 見えている 11, 13 の「13 の前」（見えている2番目）＝ 本当は 12 のあと、13 の前
    expect(realIndex(list, 99, 1, hide12)).toBe(2);
  });
  it("見えているカードのいちばん下に落とすと、最後に見えているカードのすぐ後ろ", () => {
    expect(realIndex(list, 99, 2, hide12)).toBe(3);
  });
  it("同じリストの中で動かすときは、動かすカードをのぞいて数える", () => {
    // 11 を、見えている 13 のあと（見えている1番目の後ろ）へ：のぞいたあとの並びは 12, 13
    expect(realIndex(list, 11, 1, hide12)).toBe(2);
  });
  it("見えているカードがないリストに落とすと、いちばん下", () => {
    expect(realIndex(list, 99, 0, () => false)).toBe(3);
  });
});
