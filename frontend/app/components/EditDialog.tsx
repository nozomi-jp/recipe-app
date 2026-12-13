"use client";

import { useEffect, useRef, useState } from "react";
import { createRecipe, updateRecipe, ValidationError, type Recipe } from "../lib/api";
import { toHalfWidthAmount, UNIT_CHOICES } from "../lib/amount";
import { DEFAULT_EMOJI, EMOJI_GROUPS, isSafeLink } from "../lib/emojis";
import { GENRES, isGenre, type GenreOrNone } from "../lib/genres";
import styles from "./Dialog.module.css";

const MAX_INGREDIENTS = 50;

// ジャンルの選びかた：和風・洋風・中華・なし から1つ（F-09）
const GENRE_CHOICES: [GenreOrNone, string][] = [
  ...(Object.entries(GENRES) as [GenreOrNone, string][]),
  ["", "なし"],
];

type Row = { key: number; name: string; amount: string; unit: string };

type Form = {
  name: string;
  genre: GenreOrNone;
  servings: string;
  cookingMinutes: string;
  ingredients: Row[];
  steps: string;
  memo: string;
  link: string;
  emoji: string;
};

// 欄ごとのまちがいの理由
type FieldErrors = { name?: string; servings?: string; cookingMinutes?: string; link?: string };

type Props = {
  // add：新しく追加する（どのリストに入れるか）／ edit：いまのレシピを直す
  mode: { kind: "add"; listId: number } | { kind: "edit"; recipe: Recipe };
  onClose: () => void;
  onSaved: (recipe: Recipe) => void;
};

let nextKey = 1;
const emptyRow = (): Row => ({ key: nextKey++, name: "", amount: "", unit: "" });

// 新しく追加するときは、材料の空の行が3つある（7.4）
function emptyForm(): Form {
  return {
    name: "",
    genre: "",
    servings: "",
    cookingMinutes: "",
    ingredients: [emptyRow(), emptyRow(), emptyRow()],
    steps: "",
    memo: "",
    link: "",
    emoji: "", // 最初は「選ばない」（🍽️）が選ばれている
  };
}

// 直すときは、いまの中身を入れておく。材料がなければ、空の行を1つ
function formFrom(recipe: Recipe): Form {
  const rows = recipe.ingredients.map((item) => ({
    key: nextKey++,
    name: item.name,
    amount: item.amount,
    unit: item.unit,
  }));
  return {
    name: recipe.name,
    genre: isGenre(recipe.genre) ? recipe.genre : "",
    servings: recipe.servings?.toString() ?? "",
    cookingMinutes: recipe.cooking_minutes?.toString() ?? "",
    ingredients: rows.length > 0 ? rows : [emptyRow()],
    steps: recipe.steps ?? "",
    memo: recipe.memo ?? "",
    link: recipe.link ?? "",
    emoji: recipe.emoji ?? "",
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
export default function EditDialog({ mode, onClose, onSaved }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<Form>(() => (mode.kind === "edit" ? formFrom(mode.recipe) : emptyForm()));
  const [initial] = useState(() => snapshot(form));
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  // 裏側から返ってきた理由や、つながらないときのメッセージ（保存ボタンの上に出す）
  const [errors, setErrors] = useState<string[]>([]);
  const nameRef = useRef<HTMLInputElement>(null);
  const servingsRef = useRef<HTMLInputElement>(null);
  const cookingMinutesRef = useRef<HTMLInputElement>(null);
  const linkRef = useRef<HTMLInputElement>(null);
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
    const found: FieldErrors = {};
    const name = form.name.trim();
    const servings = parseCount(form.servings, 99);
    const cookingMinutes = parseCount(form.cookingMinutes, 999);
    if (!name) found.name = "料理名を入れてください";
    if (servings === undefined) found.servings = "何人分は1〜99の数で入れてください";
    if (cookingMinutes === undefined) found.cookingMinutes = "調理時間は1〜999の数で入れてください";
    const link = form.link.trim();
    if (link && !isSafeLink(link)) found.link = "参考リンクはhttp://かhttps://で始まるURLを入れてください";
    setFieldErrors(found);
    if (Object.keys(found).length > 0) {
      setErrors([]);
      // いちばん上のまちがっている欄まで自動でスクロールして、入力できるようにする
      const first = found.name
        ? nameRef
        : found.servings
          ? servingsRef
          : found.cookingMinutes
            ? cookingMinutesRef
            : linkRef;
      first.current?.focus();
      first.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }

    setSaving(true);
    setErrors([]);
    try {
      const input = {
        list_id: mode.kind === "edit" ? mode.recipe.list_id : mode.listId,
        name,
        genre: form.genre,
        servings: servings ?? null,
        cooking_minutes: cookingMinutes ?? null,
        steps: form.steps,
        memo: form.memo,
        link,
        emoji: form.emoji,
        // 食材が空の行は保存しない（6.1）
        ingredients: form.ingredients
          .filter((row) => row.name.trim() !== "")
          .map(({ name, amount, unit }) => ({ name: name.trim(), amount: amount.trim(), unit: unit.trim() })),
      };
      const saved = mode.kind === "edit" ? await updateRecipe(mode.recipe.id, input) : await createRecipe(input);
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
        <h2 className={styles.title}>{mode.kind === "edit" ? "レシピを編集" : "レシピを追加"}</h2>

        <label className={styles.field}>
          <span className={styles.label}>
            料理名 <span className={styles.required}>必須</span>
          </span>
          <input
            ref={nameRef}
            value={form.name}
            maxLength={50}
            placeholder="例：肉じゃが"
            className={fieldErrors.name ? styles.invalid : undefined}
            aria-invalid={!!fieldErrors.name}
            onChange={(e) => {
              update({ name: e.target.value });
              setFieldErrors((f) => ({ ...f, name: undefined }));
            }}
            autoFocus
          />
          {fieldErrors.name && <span className={styles.error}>{fieldErrors.name}</span>}
        </label>

        <div className={styles.field} role="radiogroup" aria-label="ジャンル">
          <span className={styles.label}>ジャンル</span>
          <div className={styles.genreChoices}>
            {GENRE_CHOICES.map(([value, text]) => (
              <label key={value || "none"}>
                <input
                  type="radio"
                  name="genre"
                  value={value}
                  checked={form.genre === value}
                  onChange={() => update({ genre: value })}
                />
                {text}
              </label>
            ))}
          </div>
        </div>

        <div className={styles.fieldRow}>
          <label className={styles.field}>
            <span className={styles.label}>何人分</span>
            <span className={styles.withUnit}>
              <input
                ref={servingsRef}
                type="number"
                min={1}
                max={99}
                value={form.servings}
                className={fieldErrors.servings ? styles.invalid : undefined}
                aria-invalid={!!fieldErrors.servings}
                onChange={(e) => {
                  update({ servings: e.target.value });
                  setFieldErrors((f) => ({ ...f, servings: undefined }));
                }}
              />
              人分
            </span>
            {fieldErrors.servings && <span className={styles.error}>{fieldErrors.servings}</span>}
          </label>
          <label className={styles.field}>
            <span className={styles.label}>調理時間</span>
            <span className={styles.withUnit}>
              <input
                ref={cookingMinutesRef}
                type="number"
                min={1}
                max={999}
                value={form.cookingMinutes}
                className={fieldErrors.cookingMinutes ? styles.invalid : undefined}
                aria-invalid={!!fieldErrors.cookingMinutes}
                onChange={(e) => {
                  update({ cookingMinutes: e.target.value });
                  setFieldErrors((f) => ({ ...f, cookingMinutes: undefined }));
                }}
              />
              分
            </span>
            {fieldErrors.cookingMinutes && <span className={styles.error}>{fieldErrors.cookingMinutes}</span>}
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

        <div className={styles.field}>
          <span className={styles.label}>
            目印の絵文字 <small className={styles.note}>（ほかのレシピと同じでもよい）</small>
          </span>
          <div className={styles.emojiArea}>
            <div className={styles.emojiCurrent} title="いま選んでいる絵文字" aria-hidden>
              {form.emoji || DEFAULT_EMOJI}
            </div>
            <div className={styles.emojiPicker} role="radiogroup" aria-label="目印の絵文字">
              <EmojiChoice emoji="" label={`とくに決めない（${DEFAULT_EMOJI}）`} form={form} update={update} />
              {EMOJI_GROUPS.map(([group, list]) => (
                <div key={group}>
                  <p className={styles.emojiGroup}>{group}</p>
                  {list.map((emoji) => (
                    <EmojiChoice key={emoji} emoji={emoji} label={emoji} form={form} update={update} />
                  ))}
                </div>
              ))}
            </div>
          </div>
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

        <label className={styles.field}>
          <span className={styles.label}>参考リンク</span>
          <input
            ref={linkRef}
            type="url"
            maxLength={2000}
            placeholder="https://"
            value={form.link}
            className={fieldErrors.link ? styles.invalid : undefined}
            aria-invalid={!!fieldErrors.link}
            onChange={(e) => {
              update({ link: e.target.value });
              setFieldErrors((f) => ({ ...f, link: undefined }));
            }}
          />
          {fieldErrors.link && <span className={styles.error}>{fieldErrors.link}</span>}
          {isSafeLink(form.link) && (
            <a className={styles.linkOpen} href={form.link.trim()} target="_blank" rel="noopener noreferrer">
              リンクを開いて確かめる ↗
            </a>
          )}
        </label>

        {/* 保存ボタンのすぐ上にも出して、押したところで気づけるようにする */}
        {(Object.values(fieldErrors).some(Boolean) || errors.length > 0) && (
          <div className={styles.errorBox} role="alert">
            {Object.values(fieldErrors).some(Boolean) && <p>入力にまちがいがあります。赤いところを直してください。</p>}
            {errors.map((reason) => (
              <p key={reason}>{reason}</p>
            ))}
          </div>
        )}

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

// 絵文字の選択肢1つ分。押すと、その絵文字を選ぶ（F-13）
function EmojiChoice({
  emoji,
  label,
  form,
  update,
}: {
  emoji: string;
  label: string;
  form: Form;
  update: (changes: Partial<Form>) => void;
}) {
  const selected = form.emoji === emoji;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      title={label}
      className={`${styles.emojiChoice} ${selected ? styles.emojiSelected : ""}`}
      onClick={() => update({ emoji })}
    >
      {emoji || DEFAULT_EMOJI}
    </button>
  );
}
