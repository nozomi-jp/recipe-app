// 分量の計算の自動テスト（NFR-20）。npm test で動かす
import { describe, expect, it } from "vitest";
import { amountText, formatAmount, parseAmount, scaleAmount, toHalfWidthAmount } from "./amount";

describe("toHalfWidthAmount：全角を半角にする（6.1）", () => {
  it("数字・／・．を半角にする", () => {
    expect(toHalfWidthAmount("１／２")).toBe("1/2");
    expect(toHalfWidthAmount("１．５")).toBe("1.5");
    expect(toHalfWidthAmount("１と１／２")).toBe("1と1/2");
  });
  it("数でない文字はそのまま（AT-39）", () => {
    expect(toHalfWidthAmount("少々")).toBe("少々");
  });
});

describe("parseAmount：分量を数にする", () => {
  it("整数・小数・分数・帯分数を読める", () => {
    expect(parseAmount("3")).toBe(3);
    expect(parseAmount("1.5")).toBe(1.5);
    expect(parseAmount("1/2")).toBe(0.5);
    expect(parseAmount("1と1/2")).toBe(1.5);
  });
  it("数でないもの・空・0 で割る分数は null", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("少々")).toBeNull();
    expect(parseAmount("適量")).toBeNull();
    expect(parseAmount("1/0")).toBeNull();
  });
});

describe("formatAmount：計算した数を読みやすくする（6.2）", () => {
  it("1/4・1/2・3/4 は分数にする", () => {
    expect(formatAmount(0.25)).toBe("1/4");
    expect(formatAmount(0.5)).toBe("1/2");
    expect(formatAmount(1.5)).toBe("1と1/2");
    expect(formatAmount(2.75)).toBe("2と3/4");
  });
  it("それ以外は小数第1位まで。整数はそのまま", () => {
    expect(formatAmount(0.6666)).toBe("0.7");
    expect(formatAmount(1.3333)).toBe("1.3");
    expect(formatAmount(3)).toBe("3");
  });
});

describe("amountText：単位の位置（AT-21）", () => {
  it("大さじ・小さじ・カップは数の前", () => {
    expect(amountText("2", "大さじ")).toBe("大さじ 2");
    expect(amountText("1/2", "カップ")).toBe("カップ 1/2");
  });
  it("ほかは数の後ろ", () => {
    expect(amountText("3", "個")).toBe("3個");
  });
  it("分量が空なら単位だけ（例：適量）", () => {
    expect(amountText("", "適量")).toBe("適量");
  });
});

describe("scaleAmount：人数に合わせる（F-15）", () => {
  it("AT-20：4人分のじゃがいも 3個を2人分にすると 1と1/2個（色つき）", () => {
    expect(scaleAmount("3", "個", 4, 2)).toEqual({ text: "1と1/2個", changed: true });
  });
  it("AT-22：数でない分量は、人数を変えてもそのまま", () => {
    expect(scaleAmount("", "適量", 4, 2)).toEqual({ text: "適量", changed: false });
    expect(scaleAmount("少々", "", 4, 8)).toEqual({ text: "少々", changed: false });
  });
  it("AT-34：2人分で「1と1/2」を4人分にすると 3", () => {
    expect(scaleAmount("1と1/2", "個", 2, 4)).toEqual({ text: "3個", changed: true });
  });
  it("人数が同じなら、書いたとおりで色はつけない", () => {
    expect(scaleAmount("3", "個", 4, 4)).toEqual({ text: "3個", changed: false });
  });
  it("大さじは数の前のまま計算する", () => {
    expect(scaleAmount("2", "大さじ", 2, 3)).toEqual({ text: "大さじ 3", changed: true });
  });
});
