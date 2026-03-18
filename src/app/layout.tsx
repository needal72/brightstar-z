import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AppProviders } from "@/components/providers/AppProviders";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BrightStar Technologies - Marine Engineering Sales Agent",
  description: "Marine Engineering Sales Agent Dashboard for BrightStar Technologies - Leader in jetty systems and marine solutions based in Askar, Bahrain.",
  keywords: ["BrightStar Technologies", "Marine Engineering", "Jetty Systems", "Marina Solutions", "Bahrain", "GCC", "Marine Construction"],
  authors: [{ name: "BrightStar Technologies" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "BrightStar Technologies - Marine Engineering Sales Agent",
    description: "Marine Engineering Sales Agent Dashboard for BrightStar Technologies",
    url: "https://brightstar.bh",
    siteName: "BrightStar Technologies",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BrightStar Technologies - Marine Engineering Sales Agent",
    description: "Marine Engineering Sales Agent Dashboard for BrightStar Technologies",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <AppProviders>
          {children}
        </AppProviders>
        <Toaster />
      </body>
    </html>
  );
}
