import type { Metadata } from "next";
import ReactQueryLayout from "@/components/layouts/react-query-layout";
import "./globals.css";

export const metadata: Metadata = {
  title: "MiniMarket",
  description: "Каталог товаров MiniMarket",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full">
        <ReactQueryLayout>{children}</ReactQueryLayout>
      </body>
    </html>
  );
}
