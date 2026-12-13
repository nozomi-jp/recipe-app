// 選べる目印の絵文字（要件定義書 F-13・6.1）。裏側（Rails）の RecipeEmojis と同じ
// なかまごとに並べる。空の文字は「選ばない」で、🍽️ を出す
export const EMOJI_GROUPS: [string, string[]][] = [
  ["ごはん・パン・めん", [..."🍚🍙🍛🍜🍝🍞🥐🥪🍕🍔🌮🍣🍱🥟"]],
  ["肉・魚・卵", [..."🍖🍗🥩🥓🐟🐠🍤🦐🦀🦑🥚🍳🍢"]],
  ["野菜・きのこ・豆", [..."🥗🥦🥕🥔🍅🥒🌽🍆🫑🥬🧅🍄🫘🥜"]],
  ["汁物・なべ", [..."🥣🍲🥘🍵"]],
  ["おやつ・くだもの", [..."🍰🍮🍩🍪🍨🍡🍓🍎🍌🍑🍇🍋"]],
];

// 選ばなかったときに出す絵文字
export const DEFAULT_EMOJI = "🍽️";

export function emojiOrDefault(emoji: string | null | undefined): string {
  return emoji || DEFAULT_EMOJI;
}

// 参考リンクとして開いてよい URL か（NFR-09）。http:// か https:// で始まるものだけ
export function isSafeLink(url: string): boolean {
  return /^https?:\/\/\S+$/.test(url.trim());
}
