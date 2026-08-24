import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DJABAL | Portfolio",
  description: "BAKORA ABDUL DJABAL — Web developer and designer",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
