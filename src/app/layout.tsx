import type { Metadata, Viewport } from "next";
import { Chakra_Petch, Pixelify_Sans, Silkscreen } from "next/font/google";
import "./globals.css";

const pixel = Pixelify_Sans({ variable: "--f-pixel", subsets: ["latin"], weight: ["500", "700"] });
const silk = Silkscreen({ variable: "--f-silk", subsets: ["latin"], weight: ["400", "700"] });
const body = Chakra_Petch({ variable: "--f-body", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Henrique Arcangelo — developer portfolio",
  description: "Henrique Arcangelo builds web apps, mobile apps and AI agents, and tests them like an attacker would.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const themeInit = `try{var t=localStorage.getItem("arc-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={`${pixel.variable} ${silk.variable} ${body.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeInit }} /></head>
      <body>{children}</body>
    </html>
  );
}
