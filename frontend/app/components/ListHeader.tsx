"use client";

import { useEffect, useRef, useState } from "react";
import type { DraggableProvidedDragHandleProps } from "@hello-pangea/dnd";
import type { List } from "../lib/api";
import { LIST_COLORS, type ListColor } from "../lib/listColors";
import styles from "./Board.module.css";

type Props = {
  list: List;
  onRename: (name: string) => void;
  onRecolor: (color: ListColor) => void;
  onDelete: () => void;
  // リストを動かすつまみに渡す、ドラッグの道具の設定（F-17）
  dragHandleProps: DraggableProvidedDragHandleProps | null;
};

// リストのいちばん上：つまみ（⠿、動かす）・名前（クリックで書き換え）・🎨（色）・✕（削除）（7.1）
export default function ListHeader({ list, onRename, onRecolor, onDelete, dragHandleProps }: Props) {
  const [editing, setEditing] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <div className={styles.listHeader}>
      {/* <button> の上ではドラッグを始められない道具なので、<span> にする */}
      <span
        {...dragHandleProps}
        className={styles.listGrip}
        title="ドラッグしてリストを動かす"
        aria-label={`リスト「${list.name}」を動かす`}
      >
        ⠿
      </span>
      {editing ? (
        <NameInput
          initial={list.name}
          onDone={(name) => {
            setEditing(false);
            if (name !== null && name !== list.name) onRename(name);
          }}
        />
      ) : (
        <h2 className={styles.listTitle}>
          <button
            type="button"
            className={styles.listName}
            title="クリックして名前を変える"
            onClick={() => setEditing(true)}
          >
            {list.name}
          </button>
          <span className={styles.count}>{list.recipes.length}</span>
        </h2>
      )}
      <div className={styles.listTools}>
        <div className={styles.paletteWrap}>
          <button
            type="button"
            className={styles.paletteButton}
            title="リストの色を変える"
            aria-label="リストの色を変える"
            aria-expanded={paletteOpen}
            onClick={() => setPaletteOpen((open) => !open)}
          >
            🎨
          </button>
          {paletteOpen && (
            <Palette
              current={list.color}
              onPick={(color) => {
                setPaletteOpen(false);
                if (color !== list.color) onRecolor(color);
              }}
              onClose={() => setPaletteOpen(false)}
            />
          )}
        </div>
        <button
          type="button"
          className={styles.iconButton}
          title="リストを削除"
          aria-label="リストを削除"
          onClick={onDelete}
        >
          ✕
        </button>
      </div>
    </div>
  );
}

// 名前の入力欄。Enter・欄の外をクリックで確定、Esc で取り消し（NFR-12）
// 確定のときは新しい名前、取り消し・空のときは null を返す
function NameInput({ initial, onDone }: { initial: string; onDone: (name: string | null) => void }) {
  const [value, setValue] = useState(initial);
  const done = useRef(false);

  function finish(save: boolean) {
    if (done.current) return;
    done.current = true;
    const name = value.trim();
    onDone(save && name ? name : null);
  }

  return (
    <input
      className={styles.listNameInput}
      value={value}
      maxLength={20}
      aria-label="リストの名前"
      autoFocus
      onFocus={(e) => e.target.select()}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        // 日本語の変換を確定する Enter では、まだ確定しない
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Enter") finish(true);
        if (e.key === "Escape") finish(false);
      }}
      onBlur={() => finish(true)}
    />
  );
}

// 色の一覧（F-03）。外をクリックするか Esc で、何も変えずに閉じる
function Palette({
  current,
  onPick,
  onClose,
}: {
  current: string;
  onPick: (color: ListColor) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handlePointerDown(e: PointerEvent) {
      // 🎨 のボタンを押したときは、ボタンの側で閉じる
      const wrap = ref.current?.parentElement;
      if (wrap && !wrap.contains(e.target as Node)) onClose();
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div ref={ref} className={styles.palettePop}>
      <p className={styles.paletteTitle}>リストの色を選ぶ</p>
      <div className={styles.paletteGrid}>
        {(Object.entries(LIST_COLORS) as [ListColor, (typeof LIST_COLORS)[ListColor]][]).map(([key, color]) => (
          <button
            key={key}
            type="button"
            className={`${styles.paletteChoice} ${key === current ? styles.selected : ""}`}
            onClick={() => onPick(key)}
          >
            <span className={styles.paletteDot} style={{ background: color.value }} />
            {color.name}
          </button>
        ))}
      </div>
    </div>
  );
}
