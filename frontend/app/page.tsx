import Board from "./components/Board";
import styles from "./page.module.css";

// レシピ帳のボード（7.1）
export default function Home() {
  return (
    <>
      {/* 画面の上の帯は Board の中で作る（検索欄と絞り込みのボタンを並べるため） */}
      <Board title={<h1 className={styles.title}>レシピ帳</h1>} />
    </>
  );
}
