import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Space_Grotesk, VT323 } from "next/font/google";
import { Shell } from "@/components/Shell";
import "./globals.css";

const body = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600", "700"], variable: "--font-body" });
const numbers = Space_Grotesk({ subsets: ["latin", "vietnamese"], variable: "--font-number" });
const pixel = VT323({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--font-pixel" });

export const metadata: Metadata = {
  title: "Exam Practice: GMAT and IELTS",
  description: "Daily GMAT and IELTS Academic practice",
  appleWebApp: { capable: true, title: "Mochi Exam", statusBarStyle: "default" },
};
export const viewport: Viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f4efe1" }, { media: "(prefers-color-scheme: dark)", color: "#161616" }],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${numbers.variable} ${pixel.variable}`} suppressHydrationWarning>
      <head>
        {/* apply a saved theme before the first paint */}
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme");if(t&&t!=="system")document.documentElement.dataset.theme=t}catch(e){}` }} />
      </head>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
