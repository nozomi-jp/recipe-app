// リストを動かしたあとのボードを作る（F-17）。もとの lists は変えずに、新しい lists を返す
import type { List } from "./api";

// いまリストが左から何番目（0から数える）にあるかを返す。見つからなければ -1
export function findListIndex(lists: List[], listId: number): number {
  return lists.findIndex((l) => l.id === listId);
}

// listId のリストを、左から toIndex 番目に入れる
export function moveList(lists: List[], listId: number, toIndex: number): List[] {
  const from = findListIndex(lists, listId);
  if (from === -1) return lists;
  const rest = lists.filter((l) => l.id !== listId);
  rest.splice(Math.min(Math.max(toIndex, 0), rest.length), 0, lists[from]);
  return rest;
}
