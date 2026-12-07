import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { LenisScroll } from "@/components/lenis-scroll";
import { Providers } from "@/lib/store";
import "./globals.css";
import "./brand.css";
import "./marketing.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-jakarta", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-grotesk", display: "swap" });
const plex = IBM_Plex_Mono({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-plex", display: "swap" });

export const metadata: Metadata = {
  title: "Soko · KNCCI",
  description: "A KNCCI marketplace. Members publish. Buyers ask for an introduction. The chamber hears what members say.",
};

export const viewport: Viewport = { themeColor: "#0E1F1A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${grotesk.variable} ${plex.variable}`}>
      <body className="font-sans antialiased">
        <LenisScroll />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
