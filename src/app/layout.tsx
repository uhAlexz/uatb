import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "UATB | Unaffiliate that B*tch",
  description: "A premium digital utility to strip trackers, affiliate links, and referral codes from URLs. Just the clean link.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} antialiased h-full`}>
      <body className="min-h-full flex flex-col bg-canvas text-ink selection:bg-ink selection:text-canvas">
        {children}
      </body>
    </html>
  );
}
