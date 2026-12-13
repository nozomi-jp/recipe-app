// 分量のあつかい（要件定義書 6.1・6.2）

// 全角の数字・「／」・「．」を半角に変える。「少々」などの文字はそのまま
export function toHalfWidthAmount(text: string): string {
  return text
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/／/g, "/")
    .replace(/．/g, ".");
}

// 分量の文字を数にする。数として読めないとき（空・少々・適量など）は null
// 読める形：3、1.5、1/2、1と1/2
export function parseAmount(text: string): number | null {
  const t = toHalfWidthAmount(text).trim();
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
  const fraction = t.match(/^(\d+)\/(\d+)$/);
  if (fraction) return divide(Number(fraction[1]), Number(fraction[2]));
  const mixed = t.match(/^(\d+)と(\d+)\/(\d+)$/);
  if (mixed) {
    const rest = divide(Number(mixed[2]), Number(mixed[3]));
    return rest === null ? null : Number(mixed[1]) + rest;
  }
  return null;
}

function divide(a: number, b: number): number | null {
  return b === 0 ? null : a / b;
}

// 計算した数を読みやすくする（6.2）
// ちょうど 1/4・1/2・3/4 になるときは分数（1と1/2）、それ以外は小数第1位まで（0.7）
export function formatAmount(value: number): string {
  const whole = Math.floor(value + 1e-9);
  const rest = value - whole;
  const fractions: [number, string][] = [
    [0.25, "1/4"],
    [0.5, "1/2"],
    [0.75, "3/4"],
  ];
  for (const [num, text] of fractions) {
    if (Math.abs(rest - num) < 1e-9) return whole === 0 ? text : `${whole}と${text}`;
  }
  return String(Math.round(value * 10) / 10);
}

// この単位は、数の前に書く（例：大さじ 2）。ほかは数の後ろ（例：3個）
const UNITS_BEFORE_NUMBER = ["大さじ", "小さじ", "カップ"];

// 単位をつけた分量の文字
export function amountText(amount: string, unit: string): string {
  if (!amount) return unit; // 例：適量
  if (UNITS_BEFORE_NUMBER.includes(unit)) return `${unit} ${amount}`;
  return `${amount}${unit}`;
}

// 人数に合わせた分量（6.2）
// 計算した分量 ＝ 書いた分量 × 見ている人数 ÷ 何人分。数でない分量は、そのまま
export function scaleAmount(
  amount: string,
  unit: string,
  servings: number,
  viewing: number,
): { text: string; changed: boolean } {
  const n = parseAmount(amount);
  if (n === null || viewing === servings) {
    return { text: amountText(amount, unit), changed: false };
  }
  return { text: amountText(formatAmount((n * viewing) / servings), unit), changed: true };
}

// 単位の候補（6.1）
export const UNIT_CHOICES = [
  "個", "本", "枚", "g", "ml", "大さじ", "小さじ", "カップ", "束", "丁", "片", "少々", "適量",
];
