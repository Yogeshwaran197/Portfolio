import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { identity } from "@/data";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  weight: "variable",
  axes: ["wdth"], // width axis → font-stretch 75% for condensed year stamps
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: "variable",
});

export const metadata: Metadata = {
  title: `${identity.name} — ${identity.headline}`,
  description: identity.introLine,
  keywords: [
    "GenAI",
    "LLM Engineer",
    "RAG",
    "Agentic AI",
    "MCP",
    "LangGraph",
    "AI & Data Science",
  ],
  authors: [{ name: identity.name }],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: {
    title: `${identity.name} — ${identity.headline}`,
    description: identity.introLine,
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: `${identity.name} — ${identity.headline}`,
    description: identity.introLine,
  },
};

export const viewport: Viewport = {
  themeColor: "#040510",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${jetbrains.variable}`}>
      <body>{children}</body>
    </html>
  );
}
