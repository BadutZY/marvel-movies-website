import type { Metadata } from "next";
import { Bangers, Comic_Neue } from "next/font/google";
import "./globals.css";

const display = Bangers({ weight: "400", subsets: ["latin"], variable: "--display" });
const body = Comic_Neue({ weight: ["400", "700"], subsets: ["latin"], variable: "--body" });
export const metadata: Metadata = { title: "Marvel Komik", description: "Katalog film dan series Marvel" };
const themeScript = `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
