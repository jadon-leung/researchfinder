import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Research Finder | AI-Powered Paper Discovery",
  description:
    "Discover academic papers using semantic search. Find relevant research by meaning, not just keywords.",
  keywords: ["research", "papers", "arxiv", "semantic search", "AI", "machine learning"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
