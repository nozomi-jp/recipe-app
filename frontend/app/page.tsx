import Board from "./components/Board";
import styles from "./page.module.css";

// レシピ帳のボード（7.1）
export default function Home() {
  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>レシピ帳</h1>
      </header>
      <Board />
    </>
  );
}
