import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Pixelify_Sans, Silkscreen } from "next/font/google";
import "./globals.css";

const pixel = Pixelify_Sans({ variable: "--f-pixel", subsets: ["latin"], weight: ["500", "700"] });
const silk = Silkscreen({ variable: "--f-silk", subsets: ["latin"], weight: ["400", "700"] });
const sans = Geist({ variable: "--f-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--f-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Henrique Arcangelo — developer portfolio",
  description: "Henrique Arcangelo builds web apps, mobile apps and AI agents, and tests them like an attacker would.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const boot = `try{var t=localStorage.getItem("arc-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${pixel.variable} ${silk.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>{children}</body>
    </html>
  );
}
