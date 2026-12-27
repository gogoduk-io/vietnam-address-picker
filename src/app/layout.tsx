import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: "Vietnam Address Picker — GoGoDuk Map API Starter",
  description:
    "Open-source Next.js + MapLibre GL JS starter featuring Vietnam address autocomplete (34 merged provinces & legacy addresses), draggable pin picker, and reverse geocoding powered by GoGoDuk.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
