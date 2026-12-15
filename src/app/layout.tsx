import type { Metadata, Viewport } from "next";
import { Geist, Inter, JetBrains_Mono, Michroma, Pixelify_Sans, Silkscreen, Space_Mono } from "next/font/google";
import "./globals.css";

const sans = Geist({ variable: "--f-sans", subsets: ["latin"] });
const mono = Space_Mono({ variable: "--f-mono", subsets: ["latin"], weight: ["400", "700"] });
const pixel = Pixelify_Sans({ variable: "--f-pixel", subsets: ["latin"], weight: ["500", "700"] });
const gr = Inter({ variable: "--f-gr", subsets: ["greek"], preload: false });
const grm = JetBrains_Mono({ variable: "--f-grm", subsets: ["greek"], preload: false });
const logo = Michroma({ variable: "--f-logo", subsets: ["latin"], weight: "400" });
const silk = Silkscreen({ variable: "--f-silk", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "Henrique Arcangelo, web developer in Porto",
  description: "Henrique Arcangelo is a freelance developer building business websites, management systems, databases, dashboards, mobile apps and AI automations, with a security check before every launch.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const boot = `try{var t=localStorage.getItem("arc-theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${sans.variable} ${mono.variable} ${pixel.variable} ${silk.variable} ${logo.variable} ${gr.variable} ${grm.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>{children}</body>
    </html>
  );
}
