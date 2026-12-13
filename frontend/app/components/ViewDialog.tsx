"use client";

import { useEffect, useRef, useState } from "react";
import { deleteRecipe, fetchRecipe, type Recipe } from "../lib/api";
import { scaleAmount } from "../lib/amount";
import { emojiOrDefault, isSafeLink } from "../lib/emojis";
import GenreLabel from "./GenreLabel";
import styles from "./Dialog.module.css";

type Props = {
  recipeId: number;
  onClose: () => void;
  onEdit: (recipe: Recipe) => void;
  onDeleted: () => void;
};

// 見る画面：読むだけ。まわりの灰色の部分をクリックしても閉じる（7.3）
export default function ViewDialog({ recipeId, onClose, onEdit, onDeleted }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [failed, setFailed] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  // 見ている人数。はじめは「何人分」と同じ（6.2）
  const [viewing, setViewing] = useState<number | null>(null);

  useEffect(() => {
    // 開発中は React が2回呼ぶことがあるので、もう開いていたら何もしない
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    fetchRecipe(recipeId)
      .then((data) => {
        setRecipe(data);
        setViewing(data.servings);
      })
      .catch(() => setFailed(true));
  }, [recipeId]);

  // 削除：確かめてから消す（F-07・NFR-14）
  async function handleDelete() {
    if (!recipe || !window.confirm(`「${recipe.name}」を削除しますか？`)) return;
    try {
      await deleteRecipe(recipe.id);
      onDeleted();
    } catch {
      setDeleteFailed(true);
    }
  }

  // まわり（dialog の外側の灰色の部分）をクリックしたときだけ閉じる
  function handleClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === e.currentTarget) onClose();
  }

  return (
    <dialog ref={dialogRef} className={styles.dialog} onClick={handleClick} onClose={onClose}>
      {failed && <p className={styles.error}>レシピを読みこめませんでした。</p>}
      {!failed && !recipe && <p>読みこんでいます…</p>}
      {recipe && (
        <>
          {/* 目印の絵文字を、料理名の左に出す（F-13） */}
          <div className={styles.titleRow}>
            <span className={styles.viewEmoji} aria-hidden>
              {emojiOrDefault(recipe.emoji)}
            </span>
            <h2 className={styles.title}>{recipe.name}</h2>
          </div>
          {(recipe.genre || recipe.cooking_minutes || recipe.servings) && (
            <div className={styles.meta}>
              <GenreLabel genre={recipe.genre} />
              {recipe.cooking_minutes && <span>⏱ {recipe.cooking_minutes}分</span>}
              {recipe.servings && <span>{recipe.servings}人分</span>}
            </div>
          )}
          {recipe.ingredients.length > 0 && (
            <section className={styles.section}>
              <div className={styles.sectionHead}>
                <h3>材料</h3>
                {recipe.servings && viewing && (
                  <div className={styles.servings}>
                    <button
                      type="button"
                      aria-label="1人へらす"
                      disabled={viewing <= 1}
                      onClick={() => setViewing(viewing - 1)}
                    >
                      −
                    </button>
                    <span aria-live="polite">{viewing} 人分</span>
                    <button
                      type="button"
                      aria-label="1人ふやす"
                      disabled={viewing >= 99}
                      onClick={() => setViewing(viewing + 1)}
                    >
                      ＋
                    </button>
                  </div>
                )}
              </div>
              {!recipe.servings && (
                <p className={styles.hint}>「何人分」を入れると、人数に合わせて分量を計算できます</p>
              )}
              <table className={styles.ingredientsTable}>
                <tbody>
                  {recipe.ingredients.map((item, index) => {
                    // 「何人分」がないときは計算しない（書いたとおりに出す）
                    const base = recipe.servings ?? 1;
                    const amount = scaleAmount(item.amount, item.unit, base, viewing ?? base);
                    return (
                      <tr key={item.id ?? index}>
                        <td>{item.name}</td>
                        <td className={amount.changed ? styles.changed : undefined}>{amount.text}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          )}
          {recipe.steps && (
            <section className={styles.section}>
              <h3>作り方</h3>
              <p className={styles.pre}>{recipe.steps}</p>
            </section>
          )}
          {recipe.memo && (
            <section className={styles.section}>
              <h3>メモ</h3>
              <p className={styles.pre}>{recipe.memo}</p>
            </section>
          )}
          {/* 参考リンク：新しいタブで開き、開いた先からレシピ帳を操作できないようにする（F-12・NFR-09） */}
          {isSafeLink(recipe.link) && (
            <section className={styles.section}>
              <h3>参考リンク</h3>
              <a className={styles.linkOpen} href={recipe.link} target="_blank" rel="noopener noreferrer">
                {recipe.link} ↗
              </a>
            </section>
          )}
        </>
      )}
      {deleteFailed && (
        <div className={styles.errorBox} role="alert">
          <p>削除できませんでした。裏側（Rails）が起動しているか確かめてください。</p>
        </div>
      )}
      <div className={styles.buttons}>
        {recipe && (
          <button type="button" className={`${styles.button} ${styles.danger}`} onClick={handleDelete}>
            削除
          </button>
        )}
        <span className={styles.spacer} />
        <button type="button" className={styles.button} onClick={onClose}>
          閉じる
        </button>
        {recipe && (
          <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => onEdit(recipe)}>
            編集する
          </button>
        )}
      </div>
    </dialog>
  );
}
