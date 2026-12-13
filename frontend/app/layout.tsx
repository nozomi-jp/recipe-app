import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "レシピ管理アプリ",
  description: "料理のレシピを登録・管理するアプリ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
