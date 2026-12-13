"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import {
  createList,
  deleteList,
  fetchLists,
  moveRecipe,
  updateList,
  ValidationError,
  type List,
  type ListInput,
  type Recipe,
} from "../lib/api";
import { listColorValue } from "../lib/listColors";
import { emojiOrDefault } from "../lib/emojis";
import { GENRES, type Genre } from "../lib/genres";
import { findCard, moveCard, realIndex, type CardPlace } from "../lib/moveCard";
import { matchesRecipe } from "../lib/search";
import AddList from "./AddList";
import ConfirmDialog from "./ConfirmDialog";
import EditDialog from "./EditDialog";
import GenreLabel from "./GenreLabel";
import ListHeader from "./ListHeader";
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

// 元に戻すための記録（F-16）
// move：どのカードが、動かす前にどこにいたか／ list：リストの、変える前の名前と色
type Undo =
  | { kind: "move"; recipeId: number; from: CardPlace }
  | { kind: "list"; listId: number; before: ListInput };
const MAX_UNDO = 10;

// 文字を入力しているところでは、Ctrl＋Z をふつうの文字の取り消しにする
function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

// ボード：リスト（列）を横に並べ、中にレシピのカードを並べる（7.1）
export default function Board({ title }: { title: ReactNode }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  // 検索の言葉と、絞り込み中のジャンル（"" は絞り込みなし）（F-10・F-11）
  const [word, setWord] = useState("");
  const [genre, setGenre] = useState<Genre | "">("");
  const [opened, setOpened] = useState<Opened>({ kind: "none" });
  // 削除を確かめているリスト（F-04）
  const [deleting, setDeleting] = useState<List | null>(null);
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

  // リストの名前・色を変える（F-03）：先に画面を変えて、裏側に保存する
  const changeList = useCallback(
    (listId: number, changes: Partial<ListInput>, message?: string) => {
      setState((s) =>
        s.kind === "ok"
          ? { kind: "ok", lists: s.lists.map((l) => (l.id === listId ? { ...l, ...changes } : l)) }
          : s,
      );
      saving.current = saving.current
        .then(() => updateList(listId, changes))
        .then(() => {
          if (message) setToast({ text: message, error: false });
        })
        .catch((error: unknown) => {
          undoStack.current = [];
          const text =
            error instanceof ValidationError
              ? error.reasons.join("。")
              : "リストを変更できませんでした。裏側（Rails）が起動しているか確かめてください。";
          setToast({ text, error: true });
          return reload();
        });
    },
    [reload],
  );

  // Ctrl＋Z：1つ前の操作（カードの移動・リストの名前と色の変更）を元に戻す（F-16）
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "z") return;
      // 文字の入力中や、画面（ダイアログ）を開いているときは、ボードを変えない
      if (isTyping(e.target) || opened.kind !== "none" || deleting) return;
      e.preventDefault();
      const last = undoStack.current.pop();
      if (!last) return;
      if (last.kind === "move") move(last.recipeId, last.from, "元に戻しました");
      else changeList(last.listId, last.before, "元に戻しました");
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [opened, deleting, move, changeList]);

  function remember(entry: Undo) {
    undoStack.current = [...undoStack.current, entry].slice(-MAX_UNDO);
  }

  // リストの名前・色を変えて、元に戻せるように記録する
  function handleListChange(list: List, changes: Partial<ListInput>) {
    remember({ kind: "list", listId: list.id, before: { name: list.name, color: list.color } });
    changeList(list.id, changes);
  }

  // リストを足す（F-02）。元に戻す記録には入れない
  function handleAddList(name: string, color: string) {
    saving.current = saving.current
      .then(() => createList({ name, color }))
      .then(() => reload())
      .catch((error: unknown) => {
        const text =
          error instanceof ValidationError
            ? error.reasons.join("。")
            : "リストを追加できませんでした。裏側（Rails）が起動しているか確かめてください。";
        setToast({ text, error: true });
      });
  }

  // リストを消す（F-04）。消したリストと、その中のカードについての記録は、もう戻せないので消す
  function handleDeleteList(list: List) {
    setDeleting(null);
    const recipeIds = new Set(list.recipes.map((r) => r.id));
    undoStack.current = undoStack.current.filter((u) =>
      u.kind === "list" ? u.listId !== list.id : u.from.listId !== list.id && !recipeIds.has(u.recipeId),
    );
    saving.current = saving.current
      .then(() => deleteList(list.id))
      .then(() => reload())
      .catch(() => {
        setToast({ text: "リストを削除できませんでした。裏側（Rails）が起動しているか確かめてください。", error: true });
        return reload();
      });
  }

  // ドラッグを終えたとき（F-08）
  function handleDragEnd(result: DropResult) {
    const { draggableId, source, destination } = result;
    if (!destination || state.kind !== "ok") return; // リストの外に落としたときは何もしない
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;
    const recipeId = Number(draggableId);
    const from = findCard(state.lists, recipeId);
    const toList = state.lists.find((l) => l.id === Number(destination.droppableId));
    if (!from || !toList) return;
    // 検索・絞り込み中は、見えているカードの中での場所を、本当の並びの場所に直す
    const index = realIndex(toList, recipeId, destination.index, isShown);
    remember({ kind: "move", recipeId, from });
    move(recipeId, { listId: toList.id, index });
  }

  // 保存したら、ボードを読みこみ直して、そのレシピの見る画面を開く（F-05）
  function handleSaved(recipe: Recipe) {
    setOpened({ kind: "view", recipeId: recipe.id });
    reload();
  }

  // 検索・絞り込みに当てはまるカードだけを見せる
  function isShown(recipe: List["recipes"][number]): boolean {
    return matchesRecipe(recipe, word, genre);
  }
  const filtering = word.trim() !== "" || genre !== "";

  const header = (
    <header className={styles.header}>
      {title}
      <input
        type="search"
        className={styles.search}
        value={word}
        placeholder="料理名・材料で検索"
        aria-label="料理名・材料で検索"
        onChange={(e) => setWord(e.target.value)}
      />
      <div className={styles.filters} role="group" aria-label="ジャンルで絞り込む">
        {(Object.entries(GENRES) as [Genre, string][]).map(([key, text]) => (
          <button
            key={key}
            type="button"
            aria-pressed={genre === key}
            className={`${styles.filter} ${styles[key]} ${genre === key ? styles.filterOn : ""}`}
            // もう一度押すと、絞り込みをやめる
            onClick={() => setGenre(genre === key ? "" : key)}
          >
            {text}
          </button>
        ))}
      </div>
    </header>
  );

  if (state.kind === "loading") {
    return (
      <>
        {header}
        <p className={styles.message}>読みこんでいます…</p>
      </>
    );
  }

  if (state.kind === "error") {
    return (
      <>
        {header}
        <p className={styles.error}>
          リストを読みこめませんでした。裏側（Rails）が起動しているか確かめてください。
        </p>
      </>
    );
  }

  const noMatch = filtering && state.lists.every((l) => !l.recipes.some(isShown));

  return (
    <>
      {header}
      {noMatch && <p className={styles.message}>当てはまるレシピは見つかりませんでした。</p>}
      <DragDropContext onDragEnd={handleDragEnd}>
        <main className={styles.board}>
          {state.lists.map((list) => (
            <section
              key={list.id}
              className={styles.list}
              style={{ background: listColorValue(list.color) }}
            >
              <ListHeader
                list={list}
                onRename={(name) => handleListChange(list, { name })}
                onRecolor={(color) => handleListChange(list, { color })}
                onDelete={() => setDeleting(list)}
              />
              <Droppable droppableId={String(list.id)}>
                {(drop, dropState) => (
                  <div
                    ref={drop.innerRef}
                    {...drop.droppableProps}
                    className={`${styles.cards} ${dropState.isDraggingOver ? styles.dropping : ""}`}
                  >
                    {list.recipes.filter(isShown).map((recipe, index) => (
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
                            {/* 目印の絵文字を、料理名の左に出す（F-13） */}
                            <span className={styles.cardEmoji} aria-hidden>
                              {emojiOrDefault(recipe.emoji)}
                            </span>
                            <span className={styles.cardBody}>
                              <span className={styles.cardName}>{recipe.name}</span>
                              <span className={styles.cardMeta}>
                                <GenreLabel genre={recipe.genre} />
                                {recipe.cooking_minutes != null && <span>⏱ {recipe.cooking_minutes}分</span>}
                                {recipe.servings != null && <span>{recipe.servings}人分</span>}
                              </span>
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
          <AddList onAdd={handleAddList} />
        </main>
      </DragDropContext>

      {deleting && (
        <ConfirmDialog
          title={`リスト「${deleting.name}」を削除`}
          message={
            deleting.recipes.length > 0
              ? `レシピが${deleting.recipes.length}件入っています。すべて消しますか？`
              : `リスト「${deleting.name}」を削除しますか？`
          }
          confirmLabel="消す"
          cancelLabel="消さない"
          onConfirm={() => handleDeleteList(deleting)}
          onCancel={() => setDeleting(null)}
        />
      )}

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
