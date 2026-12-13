// リストの色（要件定義書 7.2）。裏側（Rails）の List::COLORS と同じ7色
export const LIST_COLORS = {
  yellow: { name: "蒸栗色", value: "#ebe1a9" },
  red: { name: "珊瑚色", value: "#f5b1aa" },
  green: { name: "裏葉柳", value: "#c1d8ac" },
  blue: { name: "うすい秘色色", value: "#bcd8e0" },
  purple: { name: "うすい藤色", value: "#cfd0e8" },
  linen: { name: "亜麻色", value: "#d6c6af" },
  silver: { name: "白鼠", value: "#dcdddd" },
} as const;

export type ListColor = keyof typeof LIST_COLORS;

// 知らない色が来たときは、色を選ばなかったときの白鼠にする
export function listColorValue(color: string): string {
  return color in LIST_COLORS
    ? LIST_COLORS[color as ListColor].value
    : LIST_COLORS.silver.value;
}
