"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchLists, type List, type Recipe } from "../lib/api";
import { listColorValue } from "../lib/listColors";
import EditDialog from "./EditDialog";
import GenreLabel from "./GenreLabel";
import ViewDialog from "./ViewDialog";
import styles from "./Board.module.css";

type State =
  | { kind: "loading" }
  | { kind: "ok"; lists: List[] }
  | { kind: "error" };

// いま開いている画面（なし・見る画面・編集画面）
type Opened =
  | { kind: "none" }
  | { kind: "view"; recipeId: number }
  | { kind: "add"; listId: number }
  | { kind: "edit"; recipe: Recipe };

// ボード：リスト（列）を横に並べ、中にレシピのカードを並べる（7.1）
export default function Board() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [opened, setOpened] = useState<Opened>({ kind: "none" });

  const reload = useCallback(() => {
    return fetchLists()
      .then((lists) => setState({ kind: "ok", lists }))
      .catch(() => setState({ kind: "error" }));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // 保存したら、ボードを読みこみ直して、そのレシピの見る画面を開く（F-05）
  function handleSaved(recipe: Recipe) {
    setOpened({ kind: "view", recipeId: recipe.id });
    reload();
  }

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
    <>
      <main className={styles.board}>
        {state.lists.map((list) => (
          <section
            key={list.id}
            className={styles.list}
            style={{ background: listColorValue(list.color) }}
          >
            <h2 className={styles.listTitle}>
              {list.name}
              <span className={styles.count}>{list.recipes.length}</span>
            </h2>
            <div className={styles.cards}>
              {list.recipes.map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  className={styles.card}
                  onClick={() => setOpened({ kind: "view", recipeId: recipe.id })}
                >
                  <span className={styles.cardName}>{recipe.name}</span>
                  <span className={styles.cardMeta}>
                    <GenreLabel genre={recipe.genre} />
                    {recipe.cooking_minutes != null && <span>⏱ {recipe.cooking_minutes}分</span>}
                    {recipe.servings != null && <span>{recipe.servings}人分</span>}
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              className={styles.addButton}
              onClick={() => setOpened({ kind: "add", listId: list.id })}
            >
              ＋ レシピを追加
            </button>
          </section>
        ))}
      </main>

      {opened.kind === "view" && (
        <ViewDialog
          key={opened.recipeId}
          recipeId={opened.recipeId}
          onClose={() => setOpened({ kind: "none" })}
          onEdit={(recipe) => setOpened({ kind: "edit", recipe })}
          onDeleted={() => {
            setOpened({ kind: "none" });
            reload();
          }}
        />
      )}
      {opened.kind === "add" && (
        <EditDialog
          mode={{ kind: "add", listId: opened.listId }}
          onClose={() => setOpened({ kind: "none" })}
          onSaved={handleSaved}
        />
      )}
      {opened.kind === "edit" && (
        <EditDialog
          mode={{ kind: "edit", recipe: opened.recipe }}
          // 編集をやめたら、見る画面に戻る（F-06）
          onClose={() => setOpened({ kind: "view", recipeId: opened.recipe.id })}
          onSaved={handleSaved}
        />
      )}
    </>
  );
}
