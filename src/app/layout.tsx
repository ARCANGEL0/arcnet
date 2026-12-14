import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Pixelify_Sans, Shippori_Mincho, Silkscreen } from "next/font/google";
import "./globals.css";

const serif = Shippori_Mincho({ variable: "--f-serif", subsets: ["latin"], weight: ["400", "500", "600"], preload: false });
const sans = Geist({ variable: "--f-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--f-mono", subsets: ["latin"] });
const pixel = Pixelify_Sans({ variable: "--f-pixel", subsets: ["latin"], weight: ["500", "700"] });
const silk = Silkscreen({ variable: "--f-silk", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Henrique Arcangelo, software developer in Porto",
  description: "Henrique Arcangelo builds web and mobile applications, APIs and AI agents, and tests them for security issues before release.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const boot = `try{var t=localStorage.getItem("arc-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${serif.variable} ${sans.variable} ${mono.variable} ${pixel.variable} ${silk.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>{children}</body>
    </html>
  );
}
