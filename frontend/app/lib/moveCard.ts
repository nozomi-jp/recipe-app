// カードを動かしたあとのボードを作る（F-08）。もとの lists は変えずに、新しい lists を返す
import type { List } from "./api";

// カードのいる場所：どのリストの、上から何番目（0から数える）か
export type CardPlace = { listId: number; index: number };

// いまカードがどこにいるかを探す。見つからなければ null
export function findCard(lists: List[], recipeId: number): CardPlace | null {
  for (const list of lists) {
    const index = list.recipes.findIndex((r) => r.id === recipeId);
    if (index !== -1) return { listId: list.id, index };
  }
  return null;
}

// recipeId のカードを、to のリストの to.index 番目に入れる
export function moveCard(lists: List[], recipeId: number, to: CardPlace): List[] {
  const from = findCard(lists, recipeId);
  if (!from || !lists.some((l) => l.id === to.listId)) return lists;
  const card = lists.find((l) => l.id === from.listId)!.recipes[from.index];

  // まず元のリストから取りのぞいて、次に行き先に入れる
  const removed = lists.map((l) =>
    l.id === from.listId ? { ...l, recipes: l.recipes.filter((r) => r.id !== recipeId) } : l,
  );
  return removed.map((l) => {
    if (l.id !== to.listId) return l;
    const recipes = [...l.recipes];
    recipes.splice(Math.min(Math.max(to.index, 0), recipes.length), 0, card);
    return { ...l, recipes };
  });
}
