// 分量のあつかい（要件定義書 6.1・6.2）

// 全角の数字・「／」・「．」を半角に変える。「少々」などの文字はそのまま
export function toHalfWidthAmount(text: string): string {
  return text
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/／/g, "/")
    .replace(/．/g, ".");
}

// この単位は、数の前に書く（例：大さじ 2）。ほかは数の後ろ（例：3個）
const UNITS_BEFORE_NUMBER = ["大さじ", "小さじ", "カップ"];

// 見る画面に出す分量の文字（人数の計算はステップ5で足す）
export function amountText(amount: string, unit: string): string {
  if (!amount) return unit; // 例：適量
  if (UNITS_BEFORE_NUMBER.includes(unit)) return `${unit} ${amount}`;
  return `${amount}${unit}`;
}

// 単位の候補（6.1）
export const UNIT_CHOICES = [
  "個", "本", "枚", "g", "ml", "大さじ", "小さじ", "カップ", "束", "丁", "片", "少々", "適量",
];
