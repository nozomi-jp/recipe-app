// 裏側（Rails）を呼ぶ処理をまとめるところ（NFR-19）
// /api/... は next.config.ts の設定で Rails に転送される

export type List = {
  id: number;
  name: string;
  color: string;
  position: number;
};

// リストを左から順にもらう
export async function fetchLists(): Promise<List[]> {
  const res = await fetch("/api/lists");
  if (!res.ok) {
    throw new Error(`リストを読みこめませんでした（${res.status}）`);
  }
  return (await res.json()) as List[];
}
