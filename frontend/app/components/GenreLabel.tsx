import { GENRES, isGenre } from "../lib/genres";
import styles from "./GenreLabel.module.css";

// カードと見る画面に出す、色つきのラベル。なしのときは何も出さない（F-09）
export default function GenreLabel({ genre }: { genre: string }) {
  if (!isGenre(genre)) return null;
  return <span className={`${styles.label} ${styles[genre]}`}>{GENRES[genre]}</span>;
}
