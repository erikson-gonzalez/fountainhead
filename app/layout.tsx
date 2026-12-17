import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cinzel, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Providers } from "@/components/providers";
import { getSiteUrl } from "@/lib/site-url";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-cinzel",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: "Fountainhead — Tom Geldschläger", template: "%s — Fountainhead" },
  description:
    "Berlin-based guitarist, producer, and mixing engineer. Production, lessons, and studio sessions.",
  openGraph: {
    type: "website",
    siteName: "Fountainhead",
    locale: "en_US",
    images: [{ url: "/opengraph.jpg", width: 1280, height: 720, alt: "Fountainhead — Tom Geldschläger" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${cinzel.variable} ${inter.variable}`}>
      <body suppressHydrationWarning>
        {/*
          next-themes wired for the first time (§1). Single hardcoded dark theme
          today, so defaultTheme="dark" + enableSystem={false} preserves the look
          exactly; attribute="class" only stamps class="dark" on <html> while the
          design tokens live on :root, so nothing changes visually.
        */}
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
