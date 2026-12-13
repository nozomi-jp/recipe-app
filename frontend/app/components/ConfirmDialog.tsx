"use client";

import { useEffect, useRef } from "react";
import styles from "./Dialog.module.css";

type Props = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// 確かめる画面（F-04・NFR-14）。Esc キーや「消さない」では何もしない
export default function ConfirmDialog({ title, message, confirmLabel, cancelLabel, onConfirm, onCancel }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog ref={dialogRef} className={`${styles.dialog} ${styles.confirm}`} onClose={onCancel}>
      <h2 className={styles.title}>{title}</h2>
      <p>{message}</p>
      <div className={styles.buttons}>
        <span className={styles.spacer} />
        {/* うっかり消さないように、はじめは「消さない」を選んでおく */}
        <button type="button" className={styles.button} onClick={onCancel} autoFocus>
          {cancelLabel}
        </button>
        <button type="button" className={`${styles.button} ${styles.dangerFilled}`} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
