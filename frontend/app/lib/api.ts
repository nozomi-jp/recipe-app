// 裏側（Rails）を呼ぶ処理をまとめるところ（NFR-19）
// /api/... は next.config.ts の設定で Rails に転送される

// カードに出す分だけのレシピ
export type RecipeSummary = {
  id: number;
  name: string;
  genre: string; // wa・yo・chu、なしは空の文字
  servings: number | null;
  cooking_minutes: number | null;
  position: number;
};

export type List = {
  id: number;
  name: string;
  color: string;
  position: number;
  recipes: RecipeSummary[];
};

export type Ingredient = {
  id?: number;
  name: string;
  amount: string;
  unit: string;
};

// 見る画面に出す、レシピのすべて
export type Recipe = {
  id: number;
  list_id: number;
  name: string;
  genre: string; // wa・yo・chu、なしは空の文字
  servings: number | null;
  cooking_minutes: number | null;
  steps: string | null;
  memo: string | null;
  position: number;
  ingredients: Ingredient[];
};

// 追加するときに送る中身
export type RecipeInput = {
  list_id: number;
  name: string;
  genre: string; // wa・yo・chu、なしは空の文字
  servings: number | null;
  cooking_minutes: number | null;
  steps: string;
  memo: string;
  ingredients: { name: string; amount: string; unit: string }[];
};

// 裏側が「決まりに合わない」と返したときのエラー。理由（日本語）を持つ
export class ValidationError extends Error {
  constructor(public reasons: string[]) {
    super(reasons.join("\n"));
  }
}

// リストを左から順に、中のレシピといっしょにもらう
export async function fetchLists(): Promise<List[]> {
  const res = await fetch("/api/lists");
  if (!res.ok) {
    throw new Error(`リストを読みこめませんでした（${res.status}）`);
  }
  return (await res.json()) as List[];
}

// レシピ1つを、材料といっしょにもらう
export async function fetchRecipe(id: number): Promise<Recipe> {
  const res = await fetch(`/api/recipes/${id}`);
  if (!res.ok) {
    throw new Error(`レシピを読みこめませんでした（${res.status}）`);
  }
  return (await res.json()) as Recipe;
}

// レシピを追加する。決まりに合わないときは ValidationError を投げる
export async function createRecipe(input: RecipeInput): Promise<Recipe> {
  return sendRecipe("/api/recipes", "POST", input);
}

// レシピを直す。材料は、送った行で入れかわる
export async function updateRecipe(id: number, input: RecipeInput): Promise<Recipe> {
  return sendRecipe(`/api/recipes/${id}`, "PATCH", input);
}

// レシピを消す（材料もいっしょに消える）
export async function deleteRecipe(id: number): Promise<void> {
  const res = await fetch(`/api/recipes/${id}`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error(`削除できませんでした（${res.status}）`);
  }
}

async function sendRecipe(url: string, method: string, input: RecipeInput): Promise<Recipe> {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipe: input }),
  });
  if (res.status === 422) {
    const body = (await res.json()) as { errors: string[] };
    throw new ValidationError(body.errors);
  }
  if (!res.ok) {
    throw new Error(`保存できませんでした（${res.status}）`);
  }
  return (await res.json()) as Recipe;
}

// カードを動かす（F-08）。listId のリストの、上から index 番目（0から数える）に入れる
export async function moveRecipe(id: number, listId: number, index: number): Promise<void> {
  const res = await fetch(`/api/recipes/${id}/move`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ list_id: listId, position: index }),
  });
  if (!res.ok) {
    throw new Error(`カードを動かせませんでした（${res.status}）`);
  }
}
