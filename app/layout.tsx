import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { LenisScroll } from "@/components/lenis-scroll";
import { Providers } from "@/lib/store";
import "./globals.css";
import "./brand.css";
import "./marketing.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "Soko · KNCCI",
  description: "A KNCCI marketplace. Members publish. Buyers ask for an introduction. The chamber hears what members say.",
};

export const viewport: Viewport = { themeColor: "#0E1F1A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">
        <LenisScroll />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
