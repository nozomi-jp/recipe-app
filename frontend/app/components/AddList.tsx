"use client";

import { useRef, useState } from "react";
import { LIST_COLORS, listColorValue, type ListColor } from "../lib/listColors";
import styles from "./Board.module.css";

// ボードの右端の「＋ リストを追加」（F-02）
// 名前を入れて、色を選んで、Enter で追加。Esc で取り消し。色を選ばなければ白鼠
export default function AddList({ onAdd }: { onAdd: (name: string, color: ListColor) => void }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <div className={styles.addListBox}>
        <button type="button" className={styles.addButton} onClick={() => setOpen(true)}>
          ＋ リストを追加
        </button>
      </div>
    );
  }
  return (
    <AddListForm
      onDone={(name, color) => {
        setOpen(false);
        if (name) onAdd(name, color);
      }}
    />
  );
}

function AddListForm({ onDone }: { onDone: (name: string | null, color: ListColor) => void }) {
  const [name, setName] = useState("");
  const [color, setColor] = useState<ListColor>("silver");
  const done = useRef(false);

  function finish(save: boolean) {
    if (done.current) return;
    done.current = true;
    const trimmed = name.trim();
    onDone(save && trimmed ? trimmed : null, color);
  }

  return (
    <div className={styles.addListBox} style={{ background: listColorValue(color) }}>
      <input
        className={styles.addListInput}
        value={name}
        maxLength={20}
        placeholder="リストの名前（例：デザート）"
        aria-label="新しいリストの名前"
        autoFocus
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "Enter") finish(true);
          if (e.key === "Escape") finish(false);
        }}
        onBlur={() => finish(true)}
      />
      <div className={styles.swatches} role="radiogroup" aria-label="リストの色">
        {(Object.entries(LIST_COLORS) as [ListColor, (typeof LIST_COLORS)[ListColor]][]).map(([key, c]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={key === color}
            title={c.name}
            aria-label={c.name}
            className={`${styles.colorDot} ${key === color ? styles.selected : ""}`}
            style={{ background: c.value }}
            // 丸を押しても入力欄から外れない（外れると追加されてしまう）ようにする
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setColor(key)}
          />
        ))}
      </div>
      <p className={styles.addListHint}>色を選んで、Enter キーで追加（Esc でやめる）</p>
    </div>
  );
}
