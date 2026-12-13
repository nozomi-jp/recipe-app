"use client";

import { useEffect, useRef, useState } from "react";
import { fetchRecipe, type Recipe } from "../lib/api";
import { amountText } from "../lib/amount";
import styles from "./Dialog.module.css";

type Props = {
  recipeId: number;
  onClose: () => void;
};

// 見る画面：読むだけ。まわりの灰色の部分をクリックしても閉じる（7.3）
export default function ViewDialog({ recipeId, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [failed, setFailed] = useState(false);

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
      <div className={styles.buttons}>
        <span className={styles.spacer} />
        <button type="button" className={styles.button} onClick={onClose}>
          閉じる
        </button>
      </div>
    </dialog>
  );
}
