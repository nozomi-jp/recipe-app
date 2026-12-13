"use client";

import { useEffect, useRef, useState } from "react";
import { createRecipe, ValidationError, type Recipe } from "../lib/api";
import { toHalfWidthAmount, UNIT_CHOICES } from "../lib/amount";
import styles from "./Dialog.module.css";

const MAX_INGREDIENTS = 50;

type Row = { key: number; name: string; amount: string; unit: string };

type Form = {
  name: string;
  servings: string;
  cookingMinutes: string;
  ingredients: Row[];
  steps: string;
  memo: string;
};

type Props = {
  listId: number;
  onClose: () => void;
  onSaved: (recipe: Recipe) => void;
};

let nextKey = 1;
const emptyRow = (): Row => ({ key: nextKey++, name: "", amount: "", unit: "" });

// 新しく追加するときは、材料の空の行が3つある（7.4）
function emptyForm(): Form {
  return {
    name: "",
    servings: "",
    cookingMinutes: "",
    ingredients: [emptyRow(), emptyRow(), emptyRow()],
    steps: "",
    memo: "",
  };
}

// 変更があるかを比べるための文字（行の key は比べない）
function snapshot(form: Form): string {
  return JSON.stringify({
    ...form,
    ingredients: form.ingredients.map(({ name, amount, unit }) => [name, amount, unit]),
  });
}

// 「1〜max の整数」か、空なら null。それ以外は undefined（まちがい）
function parseCount(text: string, max: number): number | null | undefined {
  const t = text.trim();
  if (t === "") return null;
  if (!/^\d+$/.test(t)) return undefined;
  const n = Number(t);
  return n >= 1 && n <= max ? n : undefined;
}

// 編集画面：レシピを書く。まわりをクリックしても閉じない（7.4）
export default function EditDialog({ listId, onClose, onSaved }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [initial] = useState(() => snapshot(form));
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // 開発中は React が2回呼ぶことがあるので、もう開いていたら何もしない
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const update = (patch: Partial<Form>) => setForm((f) => ({ ...f, ...patch }));
  const updateRow = (key: number, patch: Partial<Row>) =>
    setForm((f) => ({
      ...f,
      ingredients: f.ingredients.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    }));

  // 「閉じる」と Esc：保存していない変更があれば確かめる
  function tryClose() {
    if (snapshot(form) !== initial && !window.confirm("保存せずに閉じますか？\n入力した内容は消えます。")) {
      return;
    }
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const reasons: string[] = [];
    const name = form.name.trim();
    const servings = parseCount(form.servings, 99);
    const cookingMinutes = parseCount(form.cookingMinutes, 999);
    if (!name) reasons.push("料理名を入れてください");
    if (servings === undefined) reasons.push("何人分は1〜99の数で入れてください");
    if (cookingMinutes === undefined) reasons.push("調理時間は1〜999の数で入れてください");
    if (reasons.length > 0) {
      setErrors(reasons);
      return;
    }

    setSaving(true);
    setErrors([]);
    try {
      const saved = await createRecipe({
        list_id: listId,
        name,
        servings: servings ?? null,
        cooking_minutes: cookingMinutes ?? null,
        steps: form.steps,
        memo: form.memo,
        // 食材が空の行は保存しない（6.1）
        ingredients: form.ingredients
          .filter((row) => row.name.trim() !== "")
          .map(({ name, amount, unit }) => ({ name: name.trim(), amount: amount.trim(), unit: unit.trim() })),
      });
      onSaved(saved);
    } catch (err) {
      // 失敗しても、入力中の内容は消さない（NFR-15）
      setErrors(
        err instanceof ValidationError
          ? err.reasons
          : ["保存できませんでした。裏側（Rails）が起動しているか確かめてください。入力した内容は残っています。"],
      );
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onCancel={(e) => {
        // Esc キーでも、すぐには閉じずに確かめる
        e.preventDefault();
        tryClose();
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <h2 className={styles.title}>レシピを追加</h2>

        {errors.map((reason) => (
          <p key={reason} className={styles.error}>
            {reason}
          </p>
        ))}

        <label className={styles.field}>
          <span className={styles.label}>
            料理名 <span className={styles.required}>必須</span>
          </span>
          <input
            value={form.name}
            maxLength={50}
            placeholder="例：肉じゃが"
            onChange={(e) => update({ name: e.target.value })}
            autoFocus
          />
        </label>

        <div className={styles.fieldRow}>
          <label className={styles.field}>
            <span className={styles.label}>何人分</span>
            <span className={styles.withUnit}>
              <input
                type="number"
                min={1}
                max={99}
                value={form.servings}
                onChange={(e) => update({ servings: e.target.value })}
              />
              人分
            </span>
          </label>
          <label className={styles.field}>
            <span className={styles.label}>調理時間</span>
            <span className={styles.withUnit}>
              <input
                type="number"
                min={1}
                max={999}
                value={form.cookingMinutes}
                onChange={(e) => update({ cookingMinutes: e.target.value })}
              />
              分
            </span>
          </label>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>材料</span>
          <div className={styles.ingredientHead}>
            <span>食材</span>
            <span>分量</span>
            <span>単位</span>
            <span />
          </div>
          {form.ingredients.map((row) => (
            <div key={row.key} className={styles.ingredientRow}>
              <input
                value={row.name}
                maxLength={30}
                placeholder="例：じゃがいも"
                aria-label="食材"
                onChange={(e) => updateRow(row.key, { name: e.target.value })}
              />
              <input
                value={row.amount}
                maxLength={10}
                placeholder="3"
                aria-label="分量"
                onChange={(e) => updateRow(row.key, { amount: e.target.value })}
                // 次の欄に移ったら、全角の数字などを半角にする（6.1）
                onBlur={(e) => updateRow(row.key, { amount: toHalfWidthAmount(e.target.value) })}
              />
              <input
                value={row.unit}
                maxLength={10}
                placeholder="個"
                aria-label="単位"
                list="unit-choices"
                onChange={(e) => updateRow(row.key, { unit: e.target.value })}
              />
              <button
                type="button"
                className={styles.iconButton}
                title="この行を消す"
                onClick={() =>
                  setForm((f) => ({ ...f, ingredients: f.ingredients.filter((r) => r.key !== row.key) }))
                }
              >
                ✕
              </button>
            </div>
          ))}
          <datalist id="unit-choices">
            {UNIT_CHOICES.map((unit) => (
              <option key={unit} value={unit} />
            ))}
          </datalist>
          {form.ingredients.length < MAX_INGREDIENTS && (
            <button
              type="button"
              className={styles.linkButton}
              onClick={() => setForm((f) => ({ ...f, ingredients: [...f.ingredients, emptyRow()] }))}
            >
              ＋ 材料を追加
            </button>
          )}
        </div>

        <label className={styles.field}>
          <span className={styles.label}>作り方</span>
          <textarea
            rows={5}
            maxLength={4000}
            value={form.steps}
            onChange={(e) => update({ steps: e.target.value })}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>メモ</span>
          <textarea
            rows={3}
            maxLength={1000}
            placeholder="コツ、アレンジしたいことなど"
            value={form.memo}
            onChange={(e) => update({ memo: e.target.value })}
          />
        </label>

        <div className={styles.buttons}>
          <span className={styles.spacer} />
          <button type="button" className={styles.button} onClick={tryClose}>
            閉じる
          </button>
          <button type="submit" className={`${styles.button} ${styles.primary}`} disabled={saving}>
            {saving ? "保存しています…" : "保存"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
