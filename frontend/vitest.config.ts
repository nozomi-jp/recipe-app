import { defineConfig } from "vitest/config";

// 自動テスト（npm test）の設定
export default defineConfig({
  test: {
    // 一度読んだファイルを保存しておくしくみ（キャッシュ）をオフにする（イシュー #53）
    // オンのとき、ファイルを書きかえた直後の1回目だけ「テストがない」と出て失敗することがあった。
    // テストは少ないので、オフにしても速さはほとんど変わらない
    fsModuleCache: false,
  },
});
