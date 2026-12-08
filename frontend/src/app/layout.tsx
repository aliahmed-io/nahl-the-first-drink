import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-plex-arabic",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "NAHL (نَهَل) — Red Sea AI Cooling & Desalination Digital Twin",
  description:
    "Interactive digital twin and AI co-pilot for cooling 100 MW AI data centers with Red Sea deep seawater before RO desalination.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${ibmPlexArabic.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] font-sans">
        {children}
      </body>
    </html>
  );
}
