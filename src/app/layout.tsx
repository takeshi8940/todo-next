import type { Metadata } from "next";
import "./globals.css";

// ページのタイトルや説明など、HTMLの<head>に入るメタ情報を定義
export const metadata: Metadata = {
  title: "Todo App",
  description: "A clean and modern todo list application",
};

// アプリ全体を包むルートレイアウトコンポーネント
// Next.jsのApp Routerでは、このファイルがすべてのページの共通ラッパーになる
export default function RootLayout({
  children, // 各ページのコンテンツがここに入る
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
