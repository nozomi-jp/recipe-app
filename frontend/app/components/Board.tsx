"use client";

import { useEffect, useState } from "react";
import { fetchLists, type List } from "../lib/api";
import { listColorValue } from "../lib/listColors";
import styles from "./Board.module.css";

type State =
  | { kind: "loading" }
  | { kind: "ok"; lists: List[] }
  | { kind: "error" };

// ボード：リスト（列）を横に並べる（F-01）
export default function Board() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    fetchLists()
      .then((lists) => setState({ kind: "ok", lists }))
      .catch(() => setState({ kind: "error" }));
  }, []);

  if (state.kind === "loading") {
    return <p className={styles.message}>読みこんでいます…</p>;
  }

  if (state.kind === "error") {
    return (
      <p className={styles.error}>
        リストを読みこめませんでした。裏側（Rails）が起動しているか確かめてください。
      </p>
    );
  }

  return (
    <main className={styles.board}>
      {state.lists.map((list) => (
        <section
          key={list.id}
          className={styles.list}
          style={{ background: listColorValue(list.color) }}
        >
          <h2 className={styles.listTitle}>{list.name}</h2>
        </section>
      ))}
    </main>
  );
}
