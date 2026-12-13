"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import { fetchLists, moveRecipe, type List, type Recipe } from "../lib/api";
import { listColorValue } from "../lib/listColors";
import { findCard, moveCard, type CardPlace } from "../lib/moveCard";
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

// 元に戻すための記録：どのカードが、動かす前にどこにいたか（F-16）
type Undo = { recipeId: number; from: CardPlace };
const MAX_UNDO = 10;

// 文字を入力しているところでは、Ctrl＋Z をふつうの文字の取り消しにする
function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

// ボード：リスト（列）を横に並べ、中にレシピのカードを並べる（7.1）
export default function Board() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [opened, setOpened] = useState<Opened>({ kind: "none" });
  // 画面の下に少しのあいだ出すお知らせ
  const [toast, setToast] = useState<{ text: string; error: boolean } | null>(null);
  // 元に戻す記録。画面を開き直すと消える
  const undoStack = useRef<Undo[]>([]);
  // 保存を1つずつ順番に送るための列
  const saving = useRef<Promise<void>>(Promise.resolve());

  const reload = useCallback(() => {
    return fetchLists()
      .then((lists) => setState({ kind: "ok", lists }))
      .catch(() => setState({ kind: "error" }));
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // お知らせは 2.5 秒で消す
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  // カードを動かす：先に画面を変えて、裏側（Rails）に保存する
  // 保存できなかったときは、ボードを読みこみ直して、本当の並びに戻す
  const move = useCallback(
    (recipeId: number, to: CardPlace, message?: string) => {
      setState((s) => (s.kind === "ok" ? { kind: "ok", lists: moveCard(s.lists, recipeId, to) } : s));
      saving.current = saving.current
        .then(() => moveRecipe(recipeId, to.listId, to.index))
        .then(() => {
          if (message) setToast({ text: message, error: false });
        })
        .catch(() => {
          undoStack.current = [];
          setToast({ text: "カードを動かせませんでした。裏側（Rails）が起動しているか確かめてください。", error: true });
          return reload();
        });
    },
    [reload],
  );

  // Ctrl＋Z：1つ前のカードの移動を元に戻す（F-16）
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "z") return;
      // 文字の入力中や、画面（ダイアログ）を開いているときは、ボードを変えない
      if (isTyping(e.target) || opened.kind !== "none") return;
      e.preventDefault();
      const last = undoStack.current.pop();
      if (last) move(last.recipeId, last.from, "元に戻しました");
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [opened, move]);

  // ドラッグを終えたとき（F-08）
  function handleDragEnd(result: DropResult) {
    const { draggableId, source, destination } = result;
    if (!destination || state.kind !== "ok") return; // リストの外に落としたときは何もしない
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    const recipeId = Number(draggableId);
    const from = findCard(state.lists, recipeId);
    if (!from) return;
    undoStack.current = [...undoStack.current, { recipeId, from }].slice(-MAX_UNDO);
    move(recipeId, { listId: Number(destination.droppableId), index: destination.index });
  }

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
      <DragDropContext onDragEnd={handleDragEnd}>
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
              <Droppable droppableId={String(list.id)}>
                {(drop, dropState) => (
                  <div
                    ref={drop.innerRef}
                    {...drop.droppableProps}
                    className={`${styles.cards} ${dropState.isDraggingOver ? styles.dropping : ""}`}
                  >
                    {list.recipes.map((recipe, index) => (
                      <Draggable key={recipe.id} draggableId={String(recipe.id)} index={index}>
                        {(drag, dragState) => (
                          // <button> の上ではドラッグを始められない道具なので、<div> にする
                          // （dragHandleProps に role="button" と tabIndex が入っている）
                          <div
                            ref={drag.innerRef}
                            {...drag.draggableProps}
                            {...drag.dragHandleProps}
                            className={`${styles.card} ${dragState.isDragging ? styles.dragging : ""}`}
                            onClick={() => setOpened({ kind: "view", recipeId: recipe.id })}
                            onKeyDown={(e) => {
                              // Enter で開く（スペースは、キーボードでカードを持ち上げるのに使う）
                              if (e.key === "Enter") setOpened({ kind: "view", recipeId: recipe.id });
                            }}
                          >
                            <span className={styles.cardName}>{recipe.name}</span>
                            <span className={styles.cardMeta}>
                              <GenreLabel genre={recipe.genre} />
                              {recipe.cooking_minutes != null && <span>⏱ {recipe.cooking_minutes}分</span>}
                              {recipe.servings != null && <span>{recipe.servings}人分</span>}
                            </span>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {drop.placeholder}
                  </div>
                )}
              </Droppable>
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
      </DragDropContext>

      {toast && (
        <div className={`${styles.toast} ${toast.error ? styles.toastError : ""}`} role="status">
          {toast.text}
        </div>
      )}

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
