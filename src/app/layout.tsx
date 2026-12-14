import type { Metadata, Viewport } from "next";
import { Geist, Inter, JetBrains_Mono, Pixelify_Sans, Silkscreen, Space_Mono } from "next/font/google";
import "./globals.css";

const sans = Geist({ variable: "--f-sans", subsets: ["latin"] });
const mono = Space_Mono({ variable: "--f-mono", subsets: ["latin"], weight: ["400", "700"] });
const pixel = Pixelify_Sans({ variable: "--f-pixel", subsets: ["latin"], weight: ["500", "700"] });
const gr = Inter({ variable: "--f-gr", subsets: ["greek"], preload: false });
const grm = JetBrains_Mono({ variable: "--f-grm", subsets: ["greek"], preload: false });
const silk = Silkscreen({ variable: "--f-silk", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Henrique Arcangelo, web developer in Porto",
  description: "Henrique Arcangelo builds websites, web and mobile apps and APIs for companies, and tests them for security issues before launch.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const boot = `try{var t=localStorage.getItem("arc-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${sans.variable} ${mono.variable} ${pixel.variable} ${silk.variable} ${gr.variable} ${grm.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>{children}</body>
    </html>
  );
}
