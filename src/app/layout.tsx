import type { Metadata } from "next";
import { Inter, Kantumruy_Pro } from "next/font/google";
import "./globals.css";

const kantumruy = Kantumruy_Pro({
  variable: "--font-kantumruy",
  subsets: ["khmer", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gemini ខ្មែរ (Gemini Khmer) — Bilingual AI Assistant",
  description:
    "A warm, minimalist bilingual Khmer & English AI chatbot powered by Gemini with Vision, Google Search grounding, and native Khmer Voice.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="km"
      className={`${kantumruy.variable} ${inter.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#1E1411] text-[#F5EBE0] font-sans selection:bg-[#C89B62]/30 selection:text-[#F5EBE0]">
        {children}
      </body>
    </html>
  );
}
