// ジャンルのラベル（要件定義書 F-09・7.2）。裏側（Rails）の Recipe::GENRES と同じ
// データベースには英字の記号で入れて、画面では日本語で出す
export const GENRES = {
  wa: "和風",
  yo: "洋風",
  chu: "中華",
} as const;

export type Genre = keyof typeof GENRES;

// 空の文字は「なし」
export type GenreOrNone = Genre | "";

export function isGenre(value: string): value is Genre {
  return value in GENRES;
}
