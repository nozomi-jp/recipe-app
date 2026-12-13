// 目印の絵文字と参考リンクの自動テスト（NFR-20）
import { describe, expect, it } from "vitest";
import { EMOJI_GROUPS, emojiOrDefault, isSafeLink } from "./emojis";

describe("目印の絵文字（F-13）", () => {
  it("1つの絵文字が1つの選択肢になっている（分かれていない）", () => {
    for (const [, list] of EMOJI_GROUPS) {
      for (const emoji of list) expect(Array.from(new Intl.Segmenter().segment(emoji))).toHaveLength(1);
    }
  });
  it("選ばなかったときは 🍽️", () => {
    expect(emojiOrDefault("")).toBe("🍽️");
    expect(emojiOrDefault("🍛")).toBe("🍛");
  });
});

describe("参考リンク（F-12・NFR-09）", () => {
  it("http:// と https:// で始まるものは開ける", () => {
    expect(isSafeLink("https://example.com/recipe")).toBe(true);
    expect(isSafeLink("http://example.com")).toBe(true);
  });
  it("AT-28：javascript: などは開かない", () => {
    expect(isSafeLink("javascript:alert(1)")).toBe(false);
    expect(isSafeLink("example.com")).toBe(false);
    expect(isSafeLink("")).toBe(false);
  });
});
