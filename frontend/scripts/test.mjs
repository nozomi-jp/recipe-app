// 自動テスト（npm test）を動かす入口（イシュー #56）
//
// Windows では、同じフォルダを「c:\...」（小文字）とも「C:\...」（大文字）とも書ける。
// Cursor のターミナルなどで小文字の c:\ から npm test を動かすと、
// テストの道具（Vitest）が自分自身を2つ読みこんでしまい、すべてのテストが
// 「Cannot read properties of undefined (reading 'config')」で失敗する。
// そこで、フォルダの本当の書き方（大文字の C:\）に直してから Vitest を動かす。
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

// realpathSync.native は、ディスクに記録されている本当の書き方（C:\...）を返す
const root = realpathSync.native(fileURLToPath(new URL("..", import.meta.url)));
const vitest = realpathSync.native(fileURLToPath(new URL("../node_modules/vitest/vitest.mjs", import.meta.url)));

// npm test のあとにつけた引数（例：npm test -- --reporter=verbose）は、そのまま渡す
const result = spawnSync(process.execPath, [vitest, "run", ...process.argv.slice(2)], {
  cwd: root,
  stdio: "inherit",
});
process.exit(result.status ?? 1);
