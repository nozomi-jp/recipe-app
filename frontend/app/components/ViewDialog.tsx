"use client";

import { useEffect, useRef, useState } from "react";
import { deleteRecipe, fetchRecipe, type Recipe } from "../lib/api";
import { amountText } from "../lib/amount";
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

  useEffect(() => {
    // 開発中は React が2回呼ぶことがあるので、もう開いていたら何もしない
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    fetchRecipe(recipeId)
      .then(setRecipe)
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
          <h2 className={styles.title}>{recipe.name}</h2>
          {(recipe.cooking_minutes || recipe.servings) && (
            <div className={styles.meta}>
              {recipe.cooking_minutes && <span>⏱ {recipe.cooking_minutes}分</span>}
              {recipe.servings && <span>{recipe.servings}人分</span>}
            </div>
          )}
          {recipe.ingredients.length > 0 && (
            <section className={styles.section}>
              <h3>材料</h3>
              <table className={styles.ingredientsTable}>
                <tbody>
                  {recipe.ingredients.map((item, index) => (
                    <tr key={item.id ?? index}>
                      <td>{item.name}</td>
                      <td>{amountText(item.amount, item.unit)}</td>
                    </tr>
                  ))}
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
