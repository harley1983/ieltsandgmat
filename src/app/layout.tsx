import type { Metadata, Viewport } from "next";
import { Baloo_2, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { Shell } from "@/components/Shell";
import "./globals.css";

const sans = Space_Grotesk({ subsets: ["latin", "vietnamese"], variable: "--font-space-grotesk" });
const display = Baloo_2({ subsets: ["latin", "vietnamese"], variable: "--font-baloo" });
const mono = JetBrains_Mono({ subsets: ["latin", "vietnamese"], variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
  title: "Exam Practice: GMAT and IELTS",
  description: "Daily GMAT and IELTS Academic practice",
  appleWebApp: { capable: true, title: "Mochi Exam", statusBarStyle: "default" },
};
export const viewport: Viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f3f0e8" }, { media: "(prefers-color-scheme: dark)", color: "#1e1d1a" }],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* apply a saved theme before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme");if(t&&t!=="system")document.documentElement.dataset.theme=t}catch(e){}` }} />
      </head>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
