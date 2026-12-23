// リストの並び替えの自動テスト（NFR-20）
import { describe, expect, it } from "vitest";
import type { List } from "./api";
import { findListIndex, moveList } from "./moveList";

const list = (id: number, name: string): List => ({ id, name, color: "silver", position: 0, recipes: [] });
const board = (): List[] => [list(1, "主食"), list(2, "主菜"), list(3, "副菜"), list(4, "汁物")];
const names = (lists: List[]) => lists.map((l) => l.name);

describe("moveList：リストを動かす（F-17）", () => {
  it("AT-43：主菜を右端に動かす", () => {
    expect(names(moveList(board(), 2, 3))).toEqual(["主食", "副菜", "汁物", "主菜"]);
  });
  it("左端に動かす", () => {
    expect(names(moveList(board(), 4, 0))).toEqual(["汁物", "主食", "主菜", "副菜"]);
  });
  it("AT-44：動かす前の場所に戻すと、元どおりになる（Ctrl＋Z）", () => {
    const before = board();
    const from = findListIndex(before, 2);
    const moved = moveList(before, 2, 3);
    expect(names(moveList(moved, 2, from))).toEqual(names(before));
  });
  it("リストの数より大きい場所は、いちばん右", () => {
    expect(names(moveList(board(), 1, 99))).toEqual(["主菜", "副菜", "汁物", "主食"]);
  });
  it("もとのボードは変えない", () => {
    const before = board();
    moveList(before, 1, 3);
    expect(names(before)).toEqual(["主食", "主菜", "副菜", "汁物"]);
  });
  it("ないリストのときは、そのまま", () => {
    const before = board();
    expect(moveList(before, 99, 0)).toBe(before);
    expect(findListIndex(before, 99)).toBe(-1);
  });
});
