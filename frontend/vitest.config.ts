import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Windows では、ドライブ名が小文字（c:\）のフォルダから動かすとテストが失敗することがある。
// そのため、このファイルの場所（大文字の C:\）をテストの起点にする
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
});
