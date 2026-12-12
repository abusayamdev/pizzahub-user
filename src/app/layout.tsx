import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import Footer from "@/components/layout/footer";
import Navbar from "@/components/layout/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PizzaHub | Fresh Pizza, Delivered",
    template: "%s | PizzaHub",
  },
  description:
    "Discover local pizza restaurants, explore delicious menus, and find your favorite pizza with PizzaHub.",
  applicationName: "PizzaHub",
  keywords: ["PizzaHub", "Pizza", "Pizza restaurants", "Online food ordering"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <Suspense
            fallback={
              <header className="sticky top-0 z-50 w-full border-b border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
                <div className="bg-brand px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">
                  Discover your favorite pizza. Explore local restaurants!
                </div>
                <div className="mx-auto flex h-[76px] max-w-7xl items-center px-4 sm:px-6 lg:px-8">
                  <span className="text-[25px] font-black tracking-tight text-stone-900 dark:text-white">
                    Pizza<span className="text-brand">Hub</span>
                  </span>
                </div>
              </header>
            }
          >
            <Navbar />
          </Suspense>
          {children}
          <Footer />
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
