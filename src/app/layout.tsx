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
  metadataBase: new URL("https://arcangelo.net"),
  title: {
    default: "Arcangelo | Freelance Full-Stack Developer & IT Solutions in Porto",
    template: "%s | Arcangelo",
  },
  description:
    "Freelance full-stack development and IT solutions in Porto, Portugal. Custom websites, web applications, business software, databases, AI automation, server infrastructure, and cybersecurity services for businesses and startups.",
  applicationName: "Arcangelo",
  keywords: [
    "freelance full-stack developer",
    "full-stack developer Porto",
    "web developer Portugal",
    "IT solutions Porto",
    "custom website development",
    "web application development",
    "business software development",
    "database development",
    "AI automation services",
    "cybersecurity services",
    "server setup and maintenance",
    "Next.js developer",
    "freelance software developer Portugal",
  ],
  authors: [{ name: "Arcangelo", url: "https://arcangelo.net" }],
  creator: "Arcangelo",
  publisher: "Arcangelo",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://arcangelo.net",
    siteName: "Arcangelo",
    title: "Arcangelo | Freelance Full-Stack Developer & IT Solutions in Porto",
    description:
      "Freelance full-stack development and IT solutions in Porto, Portugal. Custom websites, web applications, business software, databases, AI automation, server infrastructure, and cybersecurity services for businesses and startups.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Arcangelo | Freelance Full-Stack Developer & IT Solutions in Porto",
    description:
      "Freelance full-stack development and IT solutions in Porto, Portugal. Custom websites, web applications, business software, databases, AI automation, server infrastructure, and cybersecurity services for businesses and startups.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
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
