"use client";

import { useEffect, useState } from "react";
import styles from "./page.module.css";

// 裏側（Rails）の /api/health から返ってくる形
type Health = {
  rails: string;
  database: string;
  mysql_version?: string;
};

type Status =
  | { kind: "loading" }
  | { kind: "ok"; health: Health }
  | { kind: "error"; health?: Health };

// 開発ステップ1の確認用の画面：画面・裏側・データベースの3つがつながっているかを表示する
export default function Home() {
  const [status, setStatus] = useState<Status>({ kind: "loading" });

  useEffect(() => {
    // /api/... は next.config.ts の設定で Rails に転送される
    fetch("/api/health")
      .then(async (res) => {
        const health = (await res.json()) as Health;
        setStatus(res.ok ? { kind: "ok", health } : { kind: "error", health });
      })
      .catch(() => setStatus({ kind: "error" }));
  }, []);

  const railsOk = status.kind !== "loading" && status.health?.rails === "ok";
  const databaseOk = status.kind === "ok" && status.health.database === "ok";

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>レシピ管理アプリ</h1>
      <p>開発の準備中です。3つがつながっているかを確かめます。</p>

      {status.kind === "loading" ? (
        <p className={styles.loading}>確かめています…</p>
      ) : (
        <ul className={styles.list}>
          <li>画面（Next.js）：<strong className={styles.ok}>OK</strong></li>
          <li>
            裏側（Rails）：
            {railsOk ? (
              <strong className={styles.ok}>OK</strong>
            ) : (
              <strong className={styles.ng}>つながりません</strong>
            )}
          </li>
          <li>
            データベース（MySQL）：
            {databaseOk ? (
              <strong className={styles.ok}>
                OK（版 {status.health.mysql_version}）
              </strong>
            ) : (
              <strong className={styles.ng}>つながりません</strong>
            )}
          </li>
        </ul>
      )}
    </main>
  );
}
